/* AET Learning Hub: send file links through the Cloudflare file cache (separate file, index.html untouched).
   Every file link on the site is built by supabaseClient.storage.from(bucket).getPublicUrl(...).
   This script changes only the address that call returns, so students download from files.aetlearninghub.app.
   To turn it off: delete the one script line, or set FILES_HOST to ''. Uploads and deletes are not touched. */
(function () {
  'use strict';
  var FILES_HOST = 'https://files.aetlearninghub.app';
  var BUCKETS = { 'academic-resources': true };
  if (!FILES_HOST || window.__aetFiles) return; window.__aetFiles = true;
  if (location.hostname !== 'aetlearninghub.app' && location.hostname !== 'www.aetlearninghub.app') return; // test pages keep the normal links

  function patch() {
    var sb = (typeof supabaseClient !== 'undefined') ? supabaseClient : null;
    if (!sb || !sb.storage || typeof sb.storage.from !== 'function' || sb.storage.__aetFiles) return !!(sb && sb.storage && sb.storage.__aetFiles);
    var origFrom = sb.storage.from.bind(sb.storage);
    sb.storage.from = function (bucket) {
      var b = origFrom(bucket);
      if (!BUCKETS[bucket] || !b || typeof b.getPublicUrl !== 'function') return b;
      var orig = b.getPublicUrl.bind(b);
      b.getPublicUrl = function (path, opts) {
        var r = orig(path, opts);
        try {
          var u = r && r.data && r.data.publicUrl;
          var marker = '/storage/v1/object/public/';
          var i = u ? u.indexOf(marker) : -1;
          if (i > -1) r.data.publicUrl = FILES_HOST + '/' + u.slice(i + marker.length);
        } catch (e) { /* keep the normal link */ }
        return r;
      };
      return b;
    };
    sb.storage.__aetFiles = true;
    return true;
  }
  if (!patch()) { var n = 0, t = setInterval(function () { if (patch() || ++n > 40) clearInterval(t); }, 100); }
})();
