// CloudFront Function (viewer-request) for /play/* on the shared intro-page distribution.
// pinefold.humblelogicgames.com/play/... -> paperjigsaw's web build (s3 paperstage-packs-.../web/, same files as
// du3t9tv9mxzbi.cloudfront.net, uploaded by paperjigsaw tools/upload_web.sh). Other hosts: 404.
//   /play/            -> /index.html
//   /play/index.wasm  -> /index.wasm
//   /play/proto/...   -> 404 (genre prototype previews stay on the cloudfront.net address only)
var PLAY_HOSTS = { pinefold: 1 };

function handler(event) {
  var req = event.request;
  var host = (req.headers.host && req.headers.host.value) || '';
  var sub = host.split('.')[0].toLowerCase();
  var uri = req.uri.substring(5); // strip "/play"
  if (!PLAY_HOSTS[sub] || uri.indexOf('/proto/') === 0) {
    return { statusCode: 404, statusDescription: 'Not Found' };
  }
  if (uri === '' || uri.endsWith('/')) {
    uri += 'index.html';
  }
  req.uri = uri.charAt(0) === '/' ? uri : '/' + uri;
  return req;
}
