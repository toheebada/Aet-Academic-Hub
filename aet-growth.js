/* AET Learning Hub - Growth tab, second generation (admin only).
   Adds: a touch chart with two switchable lines, tappable metric cards with change vs the earlier period,
   engagement rate, a "from view to action" journey, most opened, and devices and places that load by themselves.
   Goals and achievements stay as they are. Remove the script line to go back to the old Growth tab. */
(function () {
  if (window.__ag2Loaded) return; window.__ag2Loaded = true;
  var NAVY = '#080b63', AMB = '#d99a00', MUTED = '#6d7185';
  var SER = [['visits', 'Page views'], ['open_pdf', 'PDFs opened'], ['download_pdf', 'PDFs downloaded'], ['cbt_start', 'CBT started'], ['cbt_result', 'CBT finished'], ['share', 'Shared on WhatsApp'], ['bookmark', 'Files saved']];
  var NAME = {}; SER.forEach(function (s) { NAME[s[0]] = s[1]; });
  var state = { sel: ['visits', 'open_pdf'], more: null, moreKey: '' };
  var cap = null;      // last captured growth response: { range, data }

  /* ---------- capture the numbers the old tab already fetched (no extra requests) ---------- */
  var realFetch = window.fetch;
  window.fetch = function (u, init) {
    var p = realFetch.apply(this, arguments);
    try {
      if (String(u).indexOf('/functions/v1/hub-extras') > -1 && init && typeof init.body === 'string') {
        var b = JSON.parse(init.body);
        if (b.action === 'growth') {
          cap = null;
          p.then(function (r) { return r.clone().json(); }).then(function (j) {
            if (j && j.configured && j.current) { cap = { range: b.range, data: j }; schedule(); }
          }).catch(function () {});
        }
      }
    } catch (e) {}
    return p;
  };

  function el(tag, attrs) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k]; else if (k === 'class') n.className = attrs[k];
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), attrs[k]); else n.setAttribute(k, attrs[k]);
    });
    function add(c) { if (c == null) return; if (Array.isArray(c)) { c.forEach(add); return; } n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }
    for (var i = 2; i < arguments.length; i++) add(arguments[i]);
    return n;
  }
  function svg(tag, attrs) { var n = document.createElementNS('http://www.w3.org/2000/svg', tag); Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); }); return n; }
  function nf(n) { return Number(n || 0).toLocaleString('en-US'); }
  function nc(n) { n = Number(n || 0); if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M'; if (n >= 1e4) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K'; return nf(n); }
  function delta(cur, prev) {
    if (prev == null) return null;
    if (!prev) return cur ? { t: 'New activity', c: 'up' } : null;
    var d = Math.round((cur - prev) / prev * 100);
    if (d === 0) return { t: 'Same as before', c: 'flat' };
    return { t: (d > 0 ? '▲ ' : '▼ ') + Math.abs(d) + '%', c: d > 0 ? 'up' : 'down' };
  }
  function dayLabel(day, long) {
    var d = new Date(day + 'T00:00:00Z');
    return d.toLocaleDateString('en-GB', long ? { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' } : { day: 'numeric', month: 'short', timeZone: 'UTC' });
  }
  function prettyPath(p, title) {
    var m = String(p).match(/^course\/(\d+)\/([^/]+)(?:\/([^/]+))?/);
    if (m) return decodeURIComponent(m[2]) + ' · ' + ({ materials: 'Study Materials', 'past-questions': 'Past Questions', cbt: 'CBT' }[m[3]] || 'Course page');
    m = String(p).match(/^level\/(\d+)/); if (m) return m[1] + 'L courses';
    return title || p;
  }

  /* ---------- styles ---------- */
  var css = '' +
    '.ag2{margin:4px 0 6px}' +
    '.ag2-hide{display:none!important}' +
    '.ag2-chartcard{background:#fff;border:1px solid #e7e9f1;border-radius:18px;padding:12px 12px 10px;margin-top:6px}' +
    '.ag2-chips{display:flex;flex-wrap:nowrap;gap:6px;margin:0 -12px 8px;padding:0 12px 4px;overflow-x:auto;scrollbar-width:none}.ag2-chips::-webkit-scrollbar{display:none}' +
    '.ag2-chip{border:1px solid #dfe2ee;background:#f6f7fb;color:#2b2e55;border-radius:10px;padding:6px 10px;font:700 12.5px/1.1 inherit;display:inline-flex;align-items:center;gap:6px;cursor:pointer;white-space:nowrap;flex:0 0 auto}' +
    '.ag2-chip i{width:4px;height:14px;border-radius:2px;background:#c9ccdd;display:block}' +
    '.ag2-chip.on.s0{border-color:' + NAVY + ';background:#eef0ff}.ag2-chip.on.s0 i{background:' + NAVY + '}' +
    '.ag2-chip.on.s1{border-color:' + AMB + ';background:#fff6dc}.ag2-chip.on.s1 i{background:' + AMB + '}' +
    '.ag2-plot{position:relative;touch-action:pan-y;-webkit-user-select:none;user-select:none}' +
    '.ag2-plot svg{display:block;width:100%;height:auto}' +
    '.ag2-tip{position:absolute;top:2px;pointer-events:none;background:#fff;border:1px solid #e1e4f0;border-radius:12px;box-shadow:0 6px 22px rgba(8,11,99,.16);padding:8px 11px;font-size:12.5px;min-width:130px;z-index:2}' +
    '.ag2-tip b{display:block;margin-bottom:4px;color:#080b63}.ag2-tip div{display:flex;justify-content:space-between;gap:14px;align-items:center}' +
    '.ag2-tip em{font-style:normal;display:inline-flex;align-items:center;gap:6px;color:#4b4f73}.ag2-tip em::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--c)}' +
    '.ag2-sum{display:flex;gap:16px;flex-wrap:wrap;font-size:12.5px;color:' + MUTED + ';margin-top:6px}.ag2-sum b{color:#080b63}' +
    '.ag2-note{font-size:12.5px;color:' + MUTED + ';padding:10px 2px}' +
    '.ag2-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}' +
    '.ag2-card{position:relative;text-align:left;background:#fff;border:1.5px solid #e7e9f1;border-radius:16px;padding:12px 14px 12px;cursor:pointer;font:inherit;color:inherit;min-height:84px}' +
    '.ag2-card.sel0{border-color:' + NAVY + '}.ag2-card.sel1{border-color:' + AMB + '}' +
    '.ag2-card.static{cursor:default}' +
    '.ag2-card .k{font-size:12.5px;font-weight:700;color:#3d4066;padding-right:16px}.ag2-card .v{font-size:26px;font-weight:800;color:#080b63;margin-top:6px;line-height:1.05}' +
    '.ag2-card .d{font-size:12px;font-weight:700;margin-top:4px;min-height:15px}' +
    '.ag2-card .d.up{color:#1d7a4d}.ag2-card .d.down{color:#b42318}.ag2-card .d.flat{color:' + MUTED + '}' +
    '.ag2-card .go{position:absolute;right:12px;top:12px;color:#a2a6c0;font-size:18px;line-height:1}' +
    '.ag2-h{margin:22px 0 8px;font-size:17px;color:#080b63}' +
    '.ag2-list{background:#fff;border:1px solid #e7e9f1;border-radius:16px;padding:4px 14px}' +
    '.ag2-row{padding:10px 0;border-top:1px solid #eef0f7}.ag2-row:first-child{border-top:0}' +
    '.ag2-row .t{display:flex;justify-content:space-between;gap:10px;font-size:14px}.ag2-row .t span{min-width:0;overflow-wrap:anywhere}.ag2-row .t b{color:#080b63}' +
    '.ag2-row .bar{height:6px;background:#eef0f7;border-radius:6px;margin-top:7px;overflow:hidden}.ag2-row .bar i{display:block;height:100%;background:' + NAVY + ';border-radius:6px}' +
    '.ag2-row .s{font-size:12px;color:' + MUTED + ';margin-top:3px}' +
    '.ag2-eng{font-size:12px;color:' + MUTED + ';margin-top:8px;line-height:1.45}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- data helpers ---------- */
  function seriesFor(d, key) {
    var days = d.current.daily || [];
    if (key === 'visits') return days.map(function (r) { return { day: r.day, count: r.count }; });
    var s = d.current.series && d.current.series[key];
    if (!s) return null;
    var m = {}; s.forEach(function (r) { m[r.day] = r.count; });
    return days.map(function (r) { return { day: r.day, count: m[r.day] || 0 }; });
  }
  function val(stats, key) { if (!stats) return null; return key === 'visits' ? stats.visits : (stats.events || {})[({ open_pdf: 'open_pdf', download_pdf: 'download_pdf', cbt_start: 'cbt_start', cbt_result: 'cbt_result', share: 'share', bookmark: 'bookmark', join_class: 'join_class', join_group: 'join_group', notice_open: 'notice_open', request_sent: 'request_sent' })[key]]; }
  function engagement(stats) {
    if (!stats || !stats.visits) return null;
    var e = stats.events || {};
    return (e.open_pdf + e.download_pdf + e.cbt_start + e.share) / stats.visits * 100;
  }

  /* ---------- chart ---------- */
  function buildChart(d) {
    var card = el('div', { class: 'ag2-chartcard' });
    var haveEvents = !!(d.current.series);
    var chips = el('div', { class: 'ag2-chips' });
    SER.forEach(function (s) {
      if (s[0] !== 'visits' && !haveEvents) return;
      var i = state.sel.indexOf(s[0]);
      chips.appendChild(el('button', { type: 'button', class: 'ag2-chip' + (i > -1 ? ' on s' + i : ''), 'aria-pressed': i > -1 ? 'true' : 'false', onclick: function () { toggle(s[0]); } }, el('i'), s[1]));
    });
    card.appendChild(chips);
    var days = d.current.daily || [];
    if (d.range === 'today' || days.length < 2) {
      card.appendChild(el('div', { class: 'ag2-note', text: d.range === 'today' ? 'Pick 7 days, 30 days or All time to see the trend. The cards below show today.' : 'The trend appears once there are at least two days of numbers.' }));
      return card;
    }
    var keys = state.sel.filter(function (k) { return seriesFor(d, k); });
    if (!keys.length) keys = ['visits'];
    var data = keys.map(function (k) { return seriesFor(d, k); });
    var maxes = data.map(function (a) { return Math.max.apply(null, a.map(function (r) { return r.count; })) || 1; });
    var n = days.length, W = 340, H = 196, L = 30, R = keys.length > 1 ? 36 : 8, T = 10, B = 22, pw = W - L - R, ph = H - T - B;
    function nice(m) { var p = Math.pow(10, Math.floor(Math.log10(m))), f = m / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }
    var tops = maxes.map(nice);
    var wrap = el('div', { class: 'ag2-plot' });
    var s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': keys.map(function (k, i) { return NAME[k] + ', highest ' + nf(maxes[i]); }).join('; ') });
    [0, 0.5, 1].forEach(function (f) {
      var y = T + ph - f * ph;
      s.appendChild(svg('line', { x1: L, x2: W - R, y1: y, y2: y, stroke: '#e6e8f2', 'stroke-width': 1 }));
      var t1 = svg('text', { x: L - 5, y: y + 3.5, 'text-anchor': 'end', 'font-size': 9.5, fill: keys.length > 1 ? NAVY : MUTED }); t1.textContent = nc(Math.round(tops[0] * f)); s.appendChild(t1);
      if (keys.length > 1) { var t2 = svg('text', { x: W - R + 5, y: y + 3.5, 'text-anchor': 'start', 'font-size': 9.5, fill: AMB }); t2.textContent = nc(Math.round(tops[1] * f)); s.appendChild(t2); }
    });
    var bw = Math.max(1.2, pw / n * 0.72);
    function X(i) { return L + (i + 0.5) * (pw / n); }
    data[0].forEach(function (r, i) {
      var h = r.count / tops[0] * ph;
      s.appendChild(svg('rect', { x: X(i) - bw / 2, y: T + ph - h, width: bw, height: Math.max(0, h), rx: Math.min(2, bw / 2), fill: NAVY, opacity: keys.length > 1 ? 0.78 : 1 }));
    });
    if (data[1]) {
      var pts = data[1].map(function (r, i) { return X(i).toFixed(1) + ',' + (T + ph - r.count / tops[1] * ph).toFixed(1); });
      s.appendChild(svg('polyline', { points: pts.join(' '), fill: 'none', stroke: AMB, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
    }
    var ticks = Math.min(5, n);
    for (var t = 0; t < ticks; t++) {
      var idx = ticks === 1 ? 0 : Math.round(t * (n - 1) / (ticks - 1));
      var tx = svg('text', { x: X(idx), y: H - 6, 'text-anchor': t === 0 ? 'start' : t === ticks - 1 ? 'end' : 'middle', 'font-size': 9.5, fill: MUTED });
      tx.setAttribute('x', t === 0 ? L : t === ticks - 1 ? W - R : X(idx));
      tx.textContent = dayLabel(days[idx].day, false); s.appendChild(tx);
    }
    var guide = svg('line', { y1: T, y2: T + ph, stroke: '#8d92b3', 'stroke-width': 1, 'stroke-dasharray': '3 3', visibility: 'hidden' }); s.appendChild(guide);
    var dots = data.map(function (_, i) { var c = svg('circle', { r: 3.6, fill: '#fff', stroke: i ? AMB : NAVY, 'stroke-width': 2, visibility: 'hidden' }); s.appendChild(c); return c; });
    wrap.appendChild(s);
    var tip = el('div', { class: 'ag2-tip', hidden: 'hidden' }); wrap.appendChild(tip);
    function show(ev) {
      var rect = s.getBoundingClientRect(); if (!rect.width) return;
      var x = (ev.clientX - rect.left) / rect.width * W;
      var i = Math.max(0, Math.min(n - 1, Math.floor((x - L) / (pw / n))));
      guide.setAttribute('x1', X(i)); guide.setAttribute('x2', X(i)); guide.setAttribute('visibility', 'visible');
      data.forEach(function (a, j) { dots[j].setAttribute('cx', X(i)); dots[j].setAttribute('cy', T + ph - a[i].count / tops[j] * ph); dots[j].setAttribute('visibility', 'visible'); });
      tip.textContent = '';
      tip.appendChild(el('b', { text: dayLabel(days[i].day, true) }));
      keys.forEach(function (k, j) { var row = el('div', null, el('em', { text: NAME[k] }), el('span', { text: nf(data[j][i].count) })); row.firstChild.style.setProperty('--c', j ? AMB : NAVY); tip.appendChild(row); });
      tip.hidden = false;
      var px = X(i) / W * rect.width, tw = tip.offsetWidth || 140;
      tip.style.left = Math.max(0, Math.min(rect.width - tw, px - tw / 2)) + 'px';
    }
    function hide() { tip.hidden = true; guide.setAttribute('visibility', 'hidden'); dots.forEach(function (c) { c.setAttribute('visibility', 'hidden'); }); }
    wrap.addEventListener('pointerdown', show); wrap.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.buttons || e.pointerType === 'touch') show(e); });
    wrap.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hide(); });
    card.appendChild(wrap);
    // best day and average for the first line
    var a0 = data[0], best = a0.reduce(function (m, r) { return r.count > m.count ? r : m; }, a0[0]);
    var sum = a0.reduce(function (t2, r) { return t2 + r.count; }, 0);
    card.appendChild(el('div', { class: 'ag2-sum' },
      el('span', null, 'Best day: ', el('b', { text: dayLabel(best.day, true) + ' · ' + nf(best.count) })),
      el('span', null, 'Daily average: ', el('b', { text: nf(Math.round(sum / n)) }))));
    return card;
  }

  function toggle(k) {
    var i = state.sel.indexOf(k);
    if (i > -1) { if (state.sel.length > 1) state.sel.splice(i, 1); }
    else { state.sel.push(k); if (state.sel.length > 2) state.sel.shift(); }
    rerender();
  }

  /* ---------- cards ---------- */
  function metricCard(d, key, label, tappable) {
    var cur = val(d.current, key), prev = d.previous ? val(d.previous, key) : null;
    var dl = delta(cur, prev), si = state.sel.indexOf(key);
    var c = el('button', { type: 'button', class: 'ag2-card' + (tappable ? '' : ' static') + (si > -1 ? ' sel' + si : '') },
      el('div', { class: 'k', text: label }), el('div', { class: 'v', text: nc(cur) }),
      el('div', { class: 'd ' + (dl ? dl.c : ''), text: dl ? dl.t + ' vs before' : '' }),
      tappable ? el('span', { class: 'go', 'aria-hidden': 'true', text: '›' }) : null);
    if (tappable && d.current.series && d.range !== 'today') c.addEventListener('click', function () { var i = state.sel.indexOf(key); if (i === -1) { state.sel[0] = key; if (state.sel.length > 1 && state.sel[1] === key) state.sel.pop(); } rerender(true); });
    else if (!tappable) c.disabled = true;
    return c;
  }
  function engagementCard(d) {
    var cur = engagement(d.current), prev = d.previous ? engagement(d.previous) : null;
    var dl = (cur != null && prev != null) ? (function () { var df = Math.round((cur - prev) * 10) / 10; return df === 0 ? { t: 'Same as before', c: 'flat' } : { t: (df > 0 ? '▲ ' : '▼ ') + Math.abs(df) + ' pts', c: df > 0 ? 'up' : 'down' }; })() : null;
    return el('button', { type: 'button', class: 'ag2-card static', disabled: 'disabled', title: 'Opens, downloads, CBT starts and shares, divided by page views' },
      el('div', { class: 'k', text: 'Engagement rate' }), el('div', { class: 'v', text: cur == null ? '–' : (cur < 10 ? cur.toFixed(1) : Math.round(cur)) + '%' }),
      el('div', { class: 'd ' + (dl ? dl.c : ''), text: dl ? dl.t + ' vs before' : '' }));
  }

  /* ---------- sections ---------- */
  function journey(d) {
    var c = d.current, e = c.events, base = c.visits || 0;
    var rows = [['Page views', base, null], ['Opened a file', e.open_pdf, base], ['Downloaded a file', e.download_pdf, e.open_pdf], ['Started a CBT', e.cbt_start, base], ['Finished a CBT', e.cbt_result, e.cbt_start]];
    var mx = Math.max.apply(null, rows.map(function (r) { return r[1] || 0; })) || 1;
    return el('div', { class: 'ag2-list' }, rows.map(function (r) {
      var sub = r[2] == null ? '' : (r[2] ? Math.round(r[1] / r[2] * 100) + '% of ' + (r[0] === 'Downloaded a file' ? 'those who opened' : r[0] === 'Finished a CBT' ? 'those who started' : 'page views') : '');
      return el('div', { class: 'ag2-row' }, el('div', { class: 't' }, el('span', { text: r[0] }), el('b', { text: nf(r[1]) })), el('div', { class: 'bar' }, el('i', { style: 'width:' + Math.max(2, Math.round((r[1] || 0) / mx * 100)) + '%' })), sub ? el('div', { class: 's', text: sub }) : null);
    }));
  }
  function topList(d) {
    var tp = d.current.top || [];
    if (!tp.length) return el('div', { class: 'ag2-note', text: 'Nothing yet for this period.' });
    var mx = tp[0].count || 1;
    return el('div', { class: 'ag2-list' }, tp.map(function (t, i) {
      return el('div', { class: 'ag2-row' }, el('div', { class: 't' }, el('span', { text: (i + 1) + '. ' + prettyPath(t.path, t.title) }), el('b', { text: nf(t.count) })), el('div', { class: 'bar' }, el('i', { style: 'width:' + Math.max(3, Math.round(t.count / mx * 100)) + '%' })));
    }));
  }
  function audience(d, box) {
    var key = d.range + '|' + (d.generatedAt || '');
    function paint(m) {
      box.textContent = '';
      var sizes = m.sizes || [], locs = m.locations || [], tot = sizes.reduce(function (a, x) { return a + x.count; }, 0);
      var phones = sizes.filter(function (x) { return /phone/i.test(x.name); }).reduce(function (a, x) { return a + x.count; }, 0);
      var rows = [];
      if (tot) rows.push(el('div', { class: 'ag2-row' }, el('div', { class: 't' }, el('span', { text: 'Visitors on phones' }), el('b', { text: Math.round(phones / tot * 100) + '%' })), el('div', { class: 'bar' }, el('i', { style: 'width:' + Math.round(phones / tot * 100) + '%' }))));
      var lm = locs.length ? locs[0].count : 1;
      locs.slice(0, 5).forEach(function (l) { rows.push(el('div', { class: 'ag2-row' }, el('div', { class: 't' }, el('span', { text: l.name }), el('b', { text: nf(l.count) })), el('div', { class: 'bar' }, el('i', { style: 'width:' + Math.max(3, Math.round(l.count / lm * 100)) + '%' })))); });
      if (!rows.length) box.appendChild(el('div', { class: 'ag2-note', text: 'Nothing to show for this period yet.' }));
      else box.appendChild(el('div', { class: 'ag2-list' }, rows));
    }
    if (state.more && state.moreKey === d.range) { paint(state.more); return; }
    box.appendChild(el('div', { class: 'ag2-note', text: 'Loading…' }));
    (async function () {
      try {
        var sb = supabaseClient, sess = (await sb.auth.getSession()).data.session; if (!sess) throw new Error('x');
        var res = await realFetch(SUPABASE_URL + '/functions/v1/hub-extras', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + sess.access_token }, body: JSON.stringify({ action: 'growth_more', range: d.range }) });
        var m = await res.json(); if (!res.ok) throw new Error('x');
        state.more = m; state.moreKey = d.range; if (box.isConnected) paint(m);
      } catch (e) { if (box.isConnected) { box.textContent = ''; box.appendChild(el('div', { class: 'ag2-note', text: 'Could not load this section. Press Refresh to try again.' })); } }
    })();
  }

  /* ---------- assemble ---------- */
  var chartHolder = null;
  function rerender(scroll) {
    var root = document.querySelector('[data-view="gr"] .ag2'); if (!root || !cap) return;
    var d = cap.data; d.range = d.range || cap.range;
    var oldChart = root.querySelector('.ag2-chartcard'); var nc2 = buildChart(d);
    oldChart.replaceWith(nc2);
    var g = root.querySelector('.ag2-grid-main'); g.textContent = '';
    fillMain(g, d);
    if (scroll && nc2.scrollIntoView) { try { nc2.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {} }
  }
  function fillMain(g, d) {
    g.appendChild(metricCard(d, 'visits', 'Page views', true));
    g.appendChild(engagementCard(d));
    g.appendChild(metricCard(d, 'open_pdf', 'PDFs opened', true));
    g.appendChild(metricCard(d, 'download_pdf', 'PDFs downloaded', true));
    g.appendChild(metricCard(d, 'cbt_start', 'CBT started', true));
    g.appendChild(metricCard(d, 'cbt_result', 'CBT finished', true));
    g.appendChild(metricCard(d, 'share', 'Shared on WhatsApp', true));
    g.appendChild(metricCard(d, 'bookmark', 'Files saved', true));
  }
  function build(view) {
    var d = cap.data; d.range = d.range || cap.range;
    var root = el('div', { class: 'ag2' });
    root.appendChild(buildChart(d));
    var g = el('div', { class: 'ag2-grid ag2-grid-main' }); fillMain(g, d); root.appendChild(g);
    root.appendChild(el('div', { class: 'ag2-eng', text: 'Engagement rate = opens, downloads, CBT starts and shares, divided by page views.' }));
    root.appendChild(el('h3', { class: 'ag2-h', text: 'From view to action' })); root.appendChild(journey(d));
    root.appendChild(el('h3', { class: 'ag2-h', text: 'Tutorials, notices and requests' }));
    var g2 = el('div', { class: 'ag2-grid' });
    [['join_class', 'Join the class taps'], ['join_group', 'Join Group taps'], ['notice_open', 'Notices opened'], ['request_sent', 'Material requests sent']].forEach(function (m) { g2.appendChild(metricCard(d, m[0], m[1], false)); });
    root.appendChild(g2);
    root.appendChild(el('h3', { class: 'ag2-h', text: 'What students open most' })); root.appendChild(topList(d));
    root.appendChild(el('h3', { class: 'ag2-h', text: 'Devices and places' }));
    var ab = el('div'); root.appendChild(ab); audience(d, ab);
    return root;
  }
  var HIDE_H = ['Tutorials, notices and requests', 'What students open most', 'Devices and places'];
  function render() {
    var view = document.querySelector('#aet-admin-extras [data-view="gr"]');
    if (!view || !cap) return;
    if (!view.querySelector('.agr-grid')) return;           // the old tab has not finished drawing
    if (view.querySelector('.ag2')) return;                  // already done for this drawing
    // hide the old blocks we replace
    [].forEach.call(view.querySelectorAll('.agr-grid, .agr-chartwrap'), function (n) { n.classList.add('ag2-hide'); });
    [].forEach.call(view.querySelectorAll('h3.agr-h'), function (h3) {
      if (HIDE_H.indexOf(h3.textContent.trim()) === -1) return;
      h3.classList.add('ag2-hide'); var nx = h3.nextElementSibling; if (nx && !nx.matches('h3')) nx.classList.add('ag2-hide');
    });
    var anchor = view.querySelector('.agr-since') || view.querySelector('.agr-seg');
    var root = build(view);
    if (anchor && anchor.parentNode === view) anchor.insertAdjacentElement('afterend', root); else view.insertBefore(root, view.children[2] || null);
  }
  var tmr; function schedule() { clearTimeout(tmr); tmr = setTimeout(render, 40); }
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
})();