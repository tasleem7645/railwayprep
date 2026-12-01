// Supabase Edge Function (pinned via x-region: ap-south-1 Mumbai):
// Strictly allowlisted official RRB portal & FreeJobAlert proxy for 24x7 CI notice radar.

const RRB_BASE = 'https://rrb.indianrailways.gov.in';
const ALLOWED_SLUGS = new Set([
  'ahmedabad', 'ajmer', 'prayagraj', 'bengaluru', 'bhopal', 'bhubaneswar',
  'bilaspur', 'chandigarh', 'chennai', 'gorakhpur', 'guwahati', 'jammu',
  'kolkata', 'malda', 'mumbai', 'muzaffarpur', 'patna', 'ranchi',
  'secunderabad', 'siliguri', 'thiruvananthapuram',
]);

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

function extractCookieHeader(resp: Response): string {
  const hdrs = resp.headers as Headers & { getSetCookie?: () => string[] };
  let rawCookies: string[] = [];
  if (typeof hdrs.getSetCookie === 'function') {
    rawCookies = hdrs.getSetCookie();
  } else {
    const combined = resp.headers.get('set-cookie');
    if (combined) {
      rawCookies = combined.split(/,(?=\s*[A-Za-z0-9_.-]+=)/);
    }
  }
  return rawCookies
    .map((c) => String(c || '').split(';')[0].trim())
    .filter((kv) => kv.includes('='))
    .join('; ');
}

function parseDdMmYyyyIstMs(dateStr: string): number | null {
  const m = String(dateStr || '').match(/(\d{2})[-/](\d{2})[-/](20\d{2})/);
  if (!m) return null;
  const [, dd, mm, yyyy] = m;
  return Date.UTC(Number(yyyy), Number(mm) - 1, Number(dd), 18, 29, 0);
}

function unescapeHtmlBasic(s: string): string {
  return String(s || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function jsonResp(payload: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'GET') {
    return jsonResp({ ok: false, error: 'Method not allowed' }, 405);
  }

  const reqUrl = new URL(req.url);
  const mode = reqUrl.searchParams.get('mode') || 'health';
  const region = Deno.env.get('SB_REGION') || 'unknown';

  if (mode === 'health') {
    return jsonResp({ ok: true, service: 'supabase-rrb-proxy', region });
  }

  if (mode === 'freejobalert') {
    try {
      const r = await fetch('https://www.freejobalert.com/railway-jobs/', {
        headers: { 'User-Agent': UA, 'Accept-Language': 'en-IN,en;q=0.9,hi;q=0.8' },
        signal: AbortSignal.timeout(12000),
      });
      const text = await r.text();
      return jsonResp({ ok: r.ok, status: r.status, region, html: text }, r.ok ? 200 : 502);
    } catch (err) {
      return jsonResp({ ok: false, region, error: err instanceof Error ? err.name : 'FetchError' }, 502);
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
        signal: AbortSignal.timeout(10000),
      });
      const homeHtml = await homeResp.text();
      if (!homeResp.ok || !homeHtml.includes('notificationsCollectData')) {
        return jsonResp({ ok: false, slug, region, status: homeResp.status, reason: 'portal_invalid' }, 502);
      }

      const cookieHeader = extractCookieHeader(homeResp);
      const linkRe = /<a[^>]+href="(\/getdata\?[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
      const seenHrefs = new Set<string>();
      let m: RegExpExecArray | null;
      while ((m = linkRe.exec(homeHtml)) !== null) {
        const href = unescapeHtmlBasic(m[1]).replace(/ /g, '%20');
        const dtMs = parseDdMmYyyyIstMs(m[2]);
        if (!dtMs) continue;
        const ageHours = (nowMs - dtMs) / 3600000;
        if (ageHours >= -2 && ageHours <= hours) {
          seenHrefs.add(href);
        }
      }

      const targetHrefs = Array.from(seenHrefs).slice(0, 6);
      const settled = await Promise.allSettled(
        targetHrefs.map(async (relHref) => {
          const tabResp = await fetch(`${RRB_BASE}${relHref}`, {
            headers: {
              'User-Agent': UA,
              'Accept-Language': 'en-IN,en;q=0.9,hi;q=0.8',
              Referer: portalUrl,
              ...(cookieHeader ? { Cookie: cookieHeader } : {}),
            },
            signal: AbortSignal.timeout(9000),
          });
          const tabHtml = await tabResp.text();
          if (tabResp.ok && tabHtml && !tabHtml.includes('Request Rejected')) {
            return { href: relHref, html: tabHtml };
          }
          return null;
        }),
      );
      const tabs = settled
        .filter((s): s is PromiseFulfilledResult<{ href: string; html: string } | null> => s.status === 'fulfilled')
        .map((s) => s.value)
        .filter((v): v is { href: string; html: string } => v !== null);

      return jsonResp({ ok: true, slug, region, portal_url: portalUrl, tabs });
    } catch (err) {
      return jsonResp({ ok: false, slug, region, error: err instanceof Error ? err.name : 'UpstreamTimeout' }, 504);
    }
  }

  if (mode === 'pdf') {
    const rawTarget = (reqUrl.searchParams.get('url') || '').trim();
    let parsedTarget: URL;
    try {
      parsedTarget = new URL(rawTarget);
    } catch {
      return jsonResp({ ok: false, error: 'Malformed target URL' }, 400);
    }
    if (parsedTarget.protocol !== 'https:' || parsedTarget.hostname !== 'rrb.indianrailways.gov.in') {
      return jsonResp({ ok: false, error: 'Target host not allowlisted' }, 403);
    }

    try {
      const warmResp = await fetch(portalUrl, {
        method: 'HEAD',
        headers: { 'User-Agent': UA, 'Accept-Language': 'en-IN,en;q=0.9,hi;q=0.8', Referer: portalUrl },
        signal: AbortSignal.timeout(6000),
      });
      const cookieHeader = extractCookieHeader(warmResp);
      const pdfResp = await fetch(parsedTarget.toString(), {
        headers: {
          'User-Agent': UA,
          'Accept-Language': 'en-IN,en;q=0.9,hi;q=0.8',
          Referer: portalUrl,
          ...(cookieHeader ? { Cookie: cookieHeader } : {}),
        },
        signal: AbortSignal.timeout(25000),
      });
      if (!pdfResp.ok) {
        return jsonResp({ ok: false, status: pdfResp.status, region }, 502);
      }
      const buf = await pdfResp.arrayBuffer();
      if (buf.byteLength > 15 * 1024 * 1024) {
        return jsonResp({ ok: false, error: 'PDF exceeds 15MB cap' }, 413);
      }
      const magic = new Uint8Array(buf.slice(0, 4));
      if (magic[0] !== 0x25 || magic[1] !== 0x50 || magic[2] !== 0x44 || magic[3] !== 0x46) {
        return jsonResp({ ok: false, error: 'Upstream response was not PDF', region }, 502);
      }
      return new Response(buf, {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Cache-Control': 'no-store',
          'X-RRB-Proxy-Region': region,
        },
      });
    } catch (err) {
      return jsonResp({ ok: false, region, error: err instanceof Error ? err.name : 'PdfFetchError' }, 504);
    }
  }

  return jsonResp({ ok: false, error: 'Unsupported mode' }, 400);
});
