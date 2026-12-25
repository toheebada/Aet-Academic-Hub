/* AET Learning Hub: fundraising bar + support sheet (separate file, index.html untouched, no Supabase needed)
   Shows a small bar at the bottom of every page. Tap "Support" and a sheet opens with the account details.
   Also opens from the link  #/support
   Edit the CONFIG lines below. To remove it: delete the one script line, or set ACTIVE to false. */
(function () {
  'use strict';
  if (window.__aetFund) return; window.__aetFund = true;

  /* ---------- CONFIG: change only this block ---------- */
  var ACTIVE   = true;
  var GOAL     = 45000;            // naira
  var RAISED   = 17500;                // naira, update by hand as money comes in
  var ENDS     = '2027-01-06';     // bar hides itself after this date
  var BANK     = 'OPay';
  var ACCOUNT  = '8050804036';
  var NAME     = 'Toheeb Bada';
  var WHATSAPP = '2348050804036';
  /* ---------------------------------------------------- */

  if (!ACTIVE || new Date() > new Date(ENDS + 'T23:59:59')) return;
  var naira = function (n) { return '\u20A6' + Number(n).toLocaleString('en-NG'); };
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k]; if (v == null || v === false) return;
      if (k === 'class') el.className = v; else if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    (function put(list) {
      list.forEach(function (c) {
        if (c == null || c === false) return;
        if (Array.isArray(c)) return put(c);
        el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      });
    })(Array.prototype.slice.call(arguments, 2));
    return el;
  }

  var css = [
    '#af-bar,#af-sheet{display:none}',
    'html body > #af-bar#af-bar#af-bar#af-bar:not([hidden]){display:flex!important;position:fixed;left:12px;right:12px;bottom:12px;z-index:9400;max-width:560px;margin:0 auto;align-items:center;gap:10px;background:#080b63;color:#fff;border-radius:16px;padding:10px 10px 10px 14px;box-shadow:0 10px 30px rgba(5,7,71,.35);font-family:inherit}',
    '#af-bar .af-t{flex:1;font-size:13.5px;font-weight:700;line-height:1.3}',
    '#af-bar .af-go{border:0;background:#ffd21c;color:#050747;border-radius:11px;padding:11px 16px;font:inherit;font-size:14px;font-weight:800;cursor:pointer;flex:none;min-height:44px}',
    '#af-bar .af-x{border:0;background:transparent;color:#c9cdf5;font-size:22px;line-height:1;cursor:pointer;width:36px;height:44px;flex:none}',
    'html body > #af-sheet#af-sheet#af-sheet#af-sheet:not([hidden]){display:flex!important;position:fixed;inset:0;z-index:9600;background:rgba(8,11,40,.6);align-items:flex-end;justify-content:center;font-family:inherit}',
    '@media(min-width:700px){html body > #af-sheet#af-sheet#af-sheet#af-sheet:not([hidden]){align-items:center;padding:20px}}',
    '#af-bar[hidden],#af-sheet[hidden]{display:none!important}',
    '#af-sheet .af-box{background:#fff;color:#11152b;width:100%;max-width:520px;max-height:94vh;overflow:auto;border-radius:22px 22px 0 0;padding:22px 20px 20px}',
    '@media(min-width:700px){#af-sheet .af-box{border-radius:22px}}',
    '#af-sheet h2{margin:0 0 8px;font-size:23px;line-height:1.2;color:#080b63}',
    '#af-sheet p{margin:0 0 12px;font-size:15px;line-height:1.5;color:#3b4058}',
    '#af-sheet .af-prog{margin:14px 0 16px}',
    '#af-sheet .af-line{display:flex;justify-content:space-between;font-size:14px;font-weight:800;margin-bottom:6px;color:#080b63}',
    '#af-sheet .af-track{height:12px;border-radius:99px;background:#e8eaf4;overflow:hidden}',
    '#af-sheet .af-track i{display:block;height:100%;background:linear-gradient(90deg,#ffd21c,#ffb300);border-radius:99px}',
    '#af-sheet .af-card{background:#f4f5fb;border:1.5px solid #dfe3f3;border-radius:16px;padding:14px 16px;margin:0 0 12px}',
    '#af-sheet .af-card small{display:block;font-size:12.5px;font-weight:700;color:#6d7185;margin-bottom:2px;text-transform:uppercase;letter-spacing:.5px}',
    '#af-sheet .af-acct{font-size:30px;font-weight:800;letter-spacing:1.5px;color:#080b63;margin:2px 0}',
    '#af-sheet .af-who{font-size:16px;font-weight:700}',
    '#af-sheet .af-copy{margin-top:10px;width:100%;border:0;border-radius:12px;background:#080b63;color:#fff;padding:13px;font:inherit;font-size:15px;font-weight:800;cursor:pointer;min-height:46px}',
    '#af-sheet .af-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}',
    '#af-sheet .af-chips span{background:#fff3c4;color:#5c4500;border-radius:99px;padding:7px 14px;font-size:14px;font-weight:800}',
    '#af-sheet .af-wa{display:block;text-align:center;text-decoration:none;border-radius:12px;background:#e8f8ee;color:#0b5a2b;padding:13px;font-size:15px;font-weight:800;min-height:46px;box-sizing:border-box;border:1.5px solid #b9e6c9}',
    '#af-sheet .af-close{display:block;margin:10px auto 0;border:0;background:none;color:#6d7185;font:inherit;font-size:14px;font-weight:700;cursor:pointer;padding:10px}',
    '#af-sheet .af-fine{font-size:12.5px;color:#6d7185;margin:12px 0 0;text-align:center}'
  ].join('\n');
  document.head.appendChild(h('style', { text: css }));

  var pct = Math.max(0, Math.min(100, Math.round(RAISED / GOAL * 100)));
  var copyBtn = h('button', { type: 'button', class: 'af-copy', text: 'Copy account number' });
  var msg = 'Hello, I have sent ' + naira(1000) + ' to support the AET Learning Hub. Name: ';
  var sheet = h('div', { id: 'af-sheet', hidden: true, role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Support the Hub' },
    h('div', { class: 'af-box' },
      h('h2', { text: 'Help us bring the Hub back' }),
      h('p', { text: 'In about 16 days, students used the Hub for 20,000 views and 17 GB of downloads. That used up our free server limit, and the server is switched off until January 6.' }),
      h('p', { text: 'To bring it back now, we need to pay for one month of the server plan: about ' + naira(GOAL) + '. Any amount helps.' }),
      h('div', { class: 'af-prog' },
        h('div', { class: 'af-line' }, h('span', { text: naira(RAISED) + ' raised' }), h('span', { text: 'Goal ' + naira(GOAL) })),
        h('div', { class: 'af-track' }, h('i', { style: 'width:' + pct + '%' }))),
      h('div', { class: 'af-card' },
        h('small', { text: BANK + ' account' }),
        h('div', { class: 'af-acct', text: ACCOUNT }),
        h('div', { class: 'af-who', text: NAME }),
        copyBtn),
      h('div', { class: 'af-chips' }, [500, 1000, 2000, 5000].map(function (n) { return h('span', { text: naira(n) }); })),
      h('a', { class: 'af-wa', href: 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg), target: '_blank', rel: 'noopener', text: 'I have sent it (tell us on WhatsApp)' }),
      h('p', { class: 'af-fine', text: 'We will post the receipt and the contributions in the group once the plan is paid.' }),
      h('button', { type: 'button', class: 'af-close', text: 'Close' })));

  var bar = h('div', { id: 'af-bar', hidden: true, role: 'region', 'aria-label': 'Support the Hub' },
    h('div', { class: 'af-t', text: 'The Hub needs your help to come back online.' }),
    h('button', { type: 'button', class: 'af-go', text: 'Support' }),
    h('button', { type: 'button', class: 'af-x', 'aria-label': 'Hide this bar', text: '\u00D7' }));

  function openSheet() { sheet.hidden = false; }
  function closeSheet() { sheet.hidden = true; if (location.hash === '#/support') { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} } }
  function dismissed() { try { return sessionStorage.getItem('aetFundHide') === '1'; } catch (e) { return false; } }
  function hideBar() { bar.hidden = true; try { sessionStorage.setItem('aetFundHide', '1'); } catch (e) {} }

  bar.querySelector('.af-go').addEventListener('click', openSheet);
  bar.querySelector('.af-x').addEventListener('click', hideBar);
  sheet.querySelector('.af-close').addEventListener('click', closeSheet);
  sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) closeSheet(); });
  copyBtn.addEventListener('click', function () {
    function done() { copyBtn.textContent = 'Copied'; setTimeout(function () { copyBtn.textContent = 'Copy account number'; }, 2000); }
    try { navigator.clipboard.writeText(ACCOUNT).then(done, fallback); } catch (e) { fallback(); }
    function fallback() {
      var t = h('textarea', { style: 'position:fixed;opacity:0' }); t.value = ACCOUNT; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); done(); } catch (e) { copyBtn.textContent = ACCOUNT; } t.remove();
    }
  });

  function boot() {
    document.body.appendChild(bar); document.body.appendChild(sheet);
    bar.hidden = dismissed();
    if (location.hash === '#/support') openSheet();
    window.addEventListener('hashchange', function () { if (location.hash === '#/support') openSheet(); });
  }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
