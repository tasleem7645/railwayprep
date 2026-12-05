export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === 'www.railwayprep.com') {
    url.hostname = 'railwayprep.com';
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
