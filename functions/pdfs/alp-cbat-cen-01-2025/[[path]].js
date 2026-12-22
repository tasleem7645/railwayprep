// Serves hosted copies of the official RRB ALP CEN 01/2025 CBAT result
// PDFs at /pdfs/alp-cbat-cen-01-2025/rrb-<zone>-alp-cbat-result-cen-01-2025.pdf
//
// PDFs are stored in the repository as base64 text chunks under
// public/downloads/alp-cbat-pdf-chunks/<zone>/ (the GitHub connector used
// for deployments only pushes UTF-8 files, same pattern as the APK).
// Files are the unaltered official RRB notices dated 16-17 December 2026;
// the official PDF on rrb.indianrailways.gov.in is final.

const ZONES = [
  'ahmedabad', 'prayagraj', 'chennai', 'gorakhpur', 'guwahati',
  'patna', 'secunderabad', 'siliguri', 'thiruvananthapuram', 'bhubaneswar',
  'kolkata', 'malda', 'muzaffarpur', 'ranchi',
  'ajmer', 'bhopal', 'bilaspur', 'mumbai', 'jammu-srinagar', 'chandigarh',
];

export async function onRequest(context) {
  const { request, env, params } = context;
  const file = Array.isArray(params.path) ? params.path.join('/') : params.path || '';
  const match = file.match(/^rrb-([a-z-]+)-alp-cbat-result-cen-01-2025\.pdf$/);
  if (!match || !ZONES.includes(match[1])) {
    return new Response('Not found.', { status: 404 });
  }
  const zone = match[1];
  const origin = new URL(request.url).origin;
  const countRes = await env.ASSETS.fetch(
    new Request(`${origin}/downloads/alp-cbat-pdf-chunks/${zone}/count.json`)
  );
  if (!countRes.ok) {
    return new Response('PDF download is temporarily unavailable.', { status: 503 });
  }
  const { chunks } = await countRes.json();
  let base64 = '';
  for (let i = 0; i < chunks; i += 1) {
    const res = await env.ASSETS.fetch(
      new Request(`${origin}/downloads/alp-cbat-pdf-chunks/${zone}/${i}.txt`)
    );
    if (!res.ok) {
      return new Response('PDF download is temporarily unavailable.', { status: 503 });
    }
    base64 += (await res.text()).trim();
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Response(bytes, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${file}"`,
      'Content-Length': String(bytes.length),
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
