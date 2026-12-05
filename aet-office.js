/* AET Learning Hub - Word and PowerPoint files.
   Students: "Open" shows the file in Microsoft's free online viewer, "Download" saves the real file.
   PDFs are left exactly as they are. Remove the script line to undo. */
(function () {
  var EXT = /\.(pptx?|docx?)$/i;
  var VIEW = 'https://view.officeapps.live.com/op/view.aspx?src=';
  var EMBED = 'https://view.officeapps.live.com/op/embed.aspx?src=';

  function extOf(url) {
    try {
      var p = decodeURIComponent(new URL(url, location.href).pathname);
      var m = EXT.exec(p); return m ? m[1].toLowerCase() : '';
    } catch (e) { return ''; }
  }
  function badge(ext) { return /^p/.test(ext) ? 'PPT' : 'DOC'; }

  var st = document.createElement('style');
  st.textContent =
    '.academic-resource-icon.aet-of-ppt{background:#d35400!important;color:#fff!important}' +
    '.academic-resource-icon.aet-of-doc{background:#2b579a!important;color:#fff!important}' +
    '.rp-icon.aet-of-ppt{background:#d35400!important;color:#fff!important}' +
    '.rp-icon.aet-of-doc{background:#2b579a!important;color:#fff!important}';
  document.head.appendChild(st);

  function setText(el, t) { if (el.textContent !== t) el.textContent = t; }
  function setAttr(el, n, v) { if (el.getAttribute(n) !== v) el.setAttribute(n, v); }

  function fixDownload(a, ext) {
    if (!a) return;
    try {
      var u = new URL(a.getAttribute('href'), location.href);
      var d = u.searchParams.get('download');
      if (d && /\.pdf$/i.test(d)) {
        u.searchParams.set('download', d.replace(/\.pdf$/i, '.' + ext));
        setAttr(a, 'href', u.toString());
      }
    } catch (e) {}
  }

  function cards() {
    var list = document.querySelectorAll('.academic-resource-card');
    for (var i = 0; i < list.length; i++) {
      var card = list[i];
      var open = card.querySelector('a[data-track="open-pdf"]'); if (!open) continue;
      var src = open.getAttribute('data-src') || open.getAttribute('href') || '';
      var ext = extOf(src); if (!ext) continue;
      setAttr(open, 'data-src', src);
      setAttr(open, 'href', VIEW + encodeURIComponent(src));
      setText(open, 'Open');
      fixDownload(card.querySelector('a[data-track="download-pdf"]'), ext);
      var ic = card.querySelector('.academic-resource-icon');
      if (ic) {
        setText(ic, badge(ext));
        var c = /^p/.test(ext) ? 'aet-of-ppt' : 'aet-of-doc';
        if (!ic.classList.contains(c)) ic.classList.add(c);
      }
    }
  }

  // The single-file page (preview header + frame)
  function previews() {
    var heads = document.querySelectorAll('.resource-preview-header');
    for (var i = 0; i < heads.length; i++) {
      var head = heads[i];
      var open = head.querySelector('.rp-actions a.rp-btn-primary');
      var dl = head.querySelector('.rp-actions a.rp-btn-secondary');
      if (!open) continue;
      var src = open.getAttribute('data-src') || open.getAttribute('href') || '';
      var ext = extOf(src); if (!ext) continue;
      setAttr(open, 'data-src', src);
      setAttr(open, 'href', VIEW + encodeURIComponent(src));
      setText(open, 'Open ↗');
      if (dl && dl.getAttribute('href') === src) { /* plain link, already the real file */ }
      var ic = head.querySelector('.rp-icon');
      if (ic) { setText(ic, badge(ext)); var c = /^p/.test(ext) ? 'aet-of-ppt' : 'aet-of-doc'; if (!ic.classList.contains(c)) ic.classList.add(c); }
      var frame = document.querySelector('.pdf-preview-container iframe.pdf-iframe');
      if (frame) {
        var want = EMBED + encodeURIComponent(src);
        if (frame.getAttribute('src') !== want) frame.setAttribute('src', want);
      }
      var hint = document.querySelector('.preview-hint');
      if (hint) setText(hint, 'If the preview does not load on your phone, tap "Open" above or use Download.');
    }
  }

  function run() { cards(); previews(); }
  var t;
  function later() { clearTimeout(t); t = setTimeout(run, 30); }
  new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
  run();
})();