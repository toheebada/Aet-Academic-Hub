/* AET Learning Hub - Tutorial Announcements, fitted for phones.
   One clean card per session (no box inside a box), a solid Join button, no repeated "online" line,
   and a one-line Join Group strip. Remove the script line to go back. */
(function () {
  var css = '' +
    '#aet-home-extras .axt-wrap{padding:16px 14px 14px;border-radius:18px}' +
    '#aet-home-extras .axt-h{font-size:18px;line-height:1.25}' +
    '#aet-home-extras .axt-wrap .ax-lead{font-size:13px;margin:2px 0 12px}' +
    '#aet-home-extras .axt-list{gap:0}' +
    '#aet-home-extras .axt-card{border:0;border-radius:0;padding:12px 0;gap:12px;background:none;border-top:1px solid #eef0f7}' +
    '#aet-home-extras .axt-card:first-child{border-top:0;padding-top:2px}' +
    '#aet-home-extras .axt-fly{width:88px;border-radius:12px;box-shadow:0 2px 10px rgba(8,11,99,.14)}' +
    '#aet-home-extras .axt-body{padding:0}' +
    '#aet-home-extras .axt-body h3{font-size:16px;margin:5px 0 4px}' +
    '#aet-home-extras .axt-meta{font-size:13px;gap:2px 12px}' +
    '#aet-home-extras .axt-btn{display:block;text-align:center;margin-top:12px;padding:11px 14px;border-radius:12px;background:#1d5a42;color:#fff;border-color:#1d5a42;font-size:14.5px}' +
    '#aet-home-extras .axt-btn:active{opacity:.9}' +
    '#aet-home-extras .axt-past{margin-top:10px;padding-top:0;border-top:0;font-size:12.5px}' +
    '#aet-home-extras .axg{margin-top:6px;border-radius:14px;padding:8px 8px 8px 12px}' +
    '#aet-home-extras .axg-ic svg{width:26px;height:26px}' +
    '#aet-home-extras .axg-t b{font-size:13.5px}' +
    '@media(max-width:480px){#aet-home-extras .axg-t span{display:none}#aet-home-extras .axt-fly{width:84px}}' +
    '#aet-home-extras .ax-redundant{display:none!important}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // The "Online" chip already says it, so the "Held online" line only repeats it.
  function tidy() {
    var spans = document.querySelectorAll('#aet-home-extras .axt-meta span');
    for (var i = 0; i < spans.length; i++) {
      var s = spans[i];
      if (/Held online/.test(s.textContent) && !s.classList.contains('ax-redundant')) s.classList.add('ax-redundant');
    }
  }
  var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(tidy, 30); }).observe(document.body, { childList: true, subtree: true });
  tidy();
})();
