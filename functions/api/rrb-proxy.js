/**
 * Cloudflare Pages Function: Strictly allowlisted official RRB portal & Railway notice proxy.
 * Lets remote CI runners fetch live notices/PDFs from https://rrb.indianrailways.gov.in/*
 * when origin blocks certain US cloud runner IPs. Zero open-proxy / SSRF exposure.
 */

const RRB_BASE = 'https://rrb.indianrailways.gov.in';
const ALLOWED_SLUGS = new Set([
  'ahmedabad', 'ajmer', 'prayagraj', 'bengaluru', 'bhopal', 'bhubaneswar',
  'bilaspur', 'chandigarh', 'chennai', 'gorakhpur', 'guwahati', 'jammu',
  'kolkata', 'malda', 'mumbai', 'muzaffarpur', 'patna', 'ranchi',
  'secunderabad', 'siliguri', 'thiruvananthapuram',
]);

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

function extractCookieHeader(resp) {
  let rawCookies = [];
  if (typeof resp.headers.getSetCookie === 'function') {
    rawCookies = resp.headers.getSetCookie();
  } else {
    const combined = resp.headers.get('set-cookie');
    if (combined) {
      rawCookies = combined.split(/,(?=\s*[A-Za-z0-9_.-]+=)/);
    }
  }
  const pairs = rawCookies
    .map((c) => String(c || '').split(';')[0].trim())
    .filter((kv) => kv.includes('='));
  return pairs.join('; ');
}

function parseDdMmYyyyIstMs(dateStr) {
  const m = String(dateStr || '').match(/(\d{2})[-/](\d{2})[-/](20\d{2})/);
  if (!m) return null;
  const [, dd, mm, yyyy] = m;
  // End of IST day converted to UTC epoch ms
  return Date.UTC(Number(yyyy), Number(mm) - 1, Number(dd), 18, 29, 0);
}

function unescapeHtmlBasic(s) {
  return String(s || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function jsonResp(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export async function onRequestGet({ request }) {
  const reqUrl = new URL(request.url);
  const mode = reqUrl.searchParams.get('mode') || 'health';
  const colo = request.cf?.colo || 'unknown';

  if (mode === 'health') {
    return jsonResp({ ok: true, service: 'railwayprep-rrb-proxy', colo });
  }

  if (mode === 'freejobalert') {
    try {
      const r = await fetch('https://www.freejobalert.com/railway-jobs/', {
        headers: { 'User-Agent': UA, 'Accept-Language': 'en-IN,en;q=0.9,hi;q=0.8' },
        signal: AbortSignal.timeout(12000),
      });
      const text = await r.text();
      return jsonResp({ ok: r.ok, status: r.status, colo, html: text }, r.ok ? 200 : 502);
    } catch (err) {
      return jsonResp({ ok: false, colo, error: err?.name || 'FetchError' }, 502);
    }
  }

  const slug = (reqUrl.searchParams.get('slug') || 'chandigarh').toLowerCase().trim();
  if (!ALLOWED_SLUGS.has(slug)) {
    return jsonResp({ ok: false, error: 'Invalid RRB board slug' }, 400);
  }

  const portalUrl = `${RRB_BASE}/${slug}`;

  if (mode === 'board') {
    const hours = Math.min(168, Math.max(12, Number(reqUrl.searchParams.get('hours') || '48')));
    const nowMs = Date.now();

    try {
      const homeResp = await fetch(portalUrl, {
        headers: { 'User-Agent': UA, 'Accept-Language': 'en-IN,en;q=0.9,hi;q=0.8', Referer: portalUrl },
        signal: AbortSignal.timeout(7000),
      });
      const homeHtml = await homeResp.text();
      if (!homeResp.ok || !homeHtml.includes('notificationsCollectData')) {
        return jsonResp({ ok: false, slug, colo, status: homeResp.status, reason: 'portal_invalid' }, 502);
      }

      const cookieHeader = extractCookieHeader(homeResp);
      const linkRe = /<a[^>]+href="(\/getdata\?[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
      const seenHrefs = new Set();
      let m;
      while ((m = linkRe.exec(homeHtml)) !== null) {
        const href = unescapeHtmlBasic(m[1]).replace(/ /g, '%20');
        const dtMs = parseDdMmYyyyIstMs(m[2]);
        if (!dtMs) continue;
        const ageHours = (nowMs - dtMs) / 3600000;
        if (ageHours >= -2 && ageHours <= hours) {
          seenHrefs.add(href);
        }
      }

      const targetHrefs = Array.from(seenHrefs).slice(0, 5);
      const settled = await Promise.allSettled(
        targetHrefs.map(async (relHref) => {
          const tabResp = await fetch(`${RRB_BASE}${relHref}`, {
            headers: {
              'User-Agent': UA,
              'Accept-Language': 'en-IN,en;q=0.9,hi;q=0.8',
              Referer: portalUrl,
              ...(cookieHeader ? { Cookie: cookieHeader } : {}),
            },
            signal: AbortSignal.timeout(6500),
          });
          const tabHtml = await tabResp.text();
          if (tabResp.ok && tabHtml && !tabHtml.includes('Request Rejected')) {
            return { href: relHref, html: tabHtml };
          }
          return null;
        })
      );
      const tabs = settled
        .filter((s) => s.status === 'fulfilled' && s.value)
        .map((s) => s.value);

      return jsonResp({ ok: true, slug, colo, portal_url: portalUrl, tabs });
    } catch (err) {
      return jsonResp({ ok: false, slug, colo, error: err?.name || 'UpstreamTimeout' }, 504);
    }
  }

  if (mode === 'pdf') {
    const rawTarget = (reqUrl.searchParams.get('url') || '').trim();
    if (!rawTarget || rawTarget.length > 512) {
      return jsonResp({ ok: false, error: 'Invalid or oversized target URL' }, 400);
    }
    let parsedTarget;
    try {
      parsedTarget = new URL(rawTarget);
    } catch {
      return jsonResp({ ok: false, error: 'Malformed target URL' }, 400);
    }
    if (
      parsedTarget.protocol !== 'https:' ||
      parsedTarget.username ||
      parsedTarget.password ||
      parsedTarget.hostname !== 'rrb.indianrailways.gov.in'
    ) {
      return jsonResp({ ok: false, error: 'Target host not allowlisted' }, 403);
    }

    try {
      const warmResp = await fetch(portalUrl, {
        method: 'HEAD',
        headers: { 'User-Agent': UA, 'Accept-Language': 'en-IN,en;q=0.9,hi;q=0.8', Referer: portalUrl },
        signal: AbortSignal.timeout(5000),
      });
      const cookieHeader = extractCookieHeader(warmResp);
      const pdfResp = await fetch(parsedTarget.toString(), {
        headers: {
          'User-Agent': UA,
          'Accept-Language': 'en-IN,en;q=0.9,hi;q=0.8',
          Referer: portalUrl,
          ...(cookieHeader ? { Cookie: cookieHeader } : {}),
        },
        signal: AbortSignal.timeout(16000),
      });
      if (!pdfResp.ok) {
        return jsonResp({ ok: false, status: pdfResp.status, colo }, 502);
      }
      const buf = await pdfResp.arrayBuffer();
      if (buf.byteLength > 15 * 1024 * 1024) {
        return jsonResp({ ok: false, error: 'PDF exceeds 15MB cap' }, 413);
      }
      const magic = new Uint8Array(buf.slice(0, 4));
      if (magic[0] !== 0x25 || magic[1] !== 0x50 || magic[2] !== 0x44 || magic[3] !== 0x46) {
        return jsonResp({ ok: false, error: 'Upstream response was not PDF', colo }, 502);
      }
      return new Response(buf, {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Cache-Control': 'no-store',
          'X-RRB-Proxy-Colo': colo,
        },
      });
    } catch (err) {
      return jsonResp({ ok: false, colo, error: err?.name || 'PdfFetchError' }, 504);
    }
  }

  return jsonResp({ ok: false, error: 'Unsupported mode' }, 400);
}
