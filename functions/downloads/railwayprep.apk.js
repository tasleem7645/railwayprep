// Serves the RailwayPrep Android APK at /downloads/railwayprep.apk.
//
// The APK is stored in the repository as base64 text chunks under
// public/downloads/apk-chunks/ (the GitHub connector used for deployments
// only pushes UTF-8 files, so the binary APK cannot be committed directly).
// This function reassembles the chunks and returns the real APK file.

export async function onRequest(context) {
  const { request, env } = context;
  const origin = new URL(request.url).origin;

  const countRes = await env.ASSETS.fetch(
    new Request(`${origin}/downloads/apk-chunks/count.json`)
  );
  if (!countRes.ok) {
    return new Response('App download is temporarily unavailable.', { status: 503 });
  }
  const { chunks } = await countRes.json();

  let base64 = '';
  for (let i = 0; i < chunks; i += 1) {
    const res = await env.ASSETS.fetch(
      new Request(`${origin}/downloads/apk-chunks/${i}.txt`)
    );
    if (!res.ok) {
      return new Response('App download is temporarily unavailable.', { status: 503 });
    }
    base64 += (await res.text()).trim();
  }

  // Name the downloaded file with its version (railwayprep-v1.0.5.apk)
  // so students do not end up with confusing "railwayprep (5).apk"
  // duplicates and can tell which file is the newest.
  let fileName = 'railwayprep.apk';
  try {
    const versionRes = await env.ASSETS.fetch(
      new Request(`${origin}/app-version.json`)
    );
    if (versionRes.ok) {
      const { version } = await versionRes.json();
      if (/^\d+(\.\d+)*$/.test(String(version || ''))) {
        fileName = `railwayprep-v${version}.apk`;
      }
    }
  } catch {}

  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }

  return new Response(bytes, {
    headers: {
      'Content-Type': 'application/vnd.android.package-archive',
      'Content-Disposition': `attachment; filename="${fileName}"`,
      'Content-Length': String(bytes.length),
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
