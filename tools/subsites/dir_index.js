// CloudFront Function (viewer-request): folder URLs -> index.html (per-game bucket-root distributions, /game/ web build)
function handler(event) {
  var req = event.request;
  if (req.uri.endsWith('/')) { req.uri += 'index.html'; }
  return req;
}
