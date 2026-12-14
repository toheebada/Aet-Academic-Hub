/* AET Learning Hub: CBT answer check (separate file, index.html untouched)
   1) Import check: when you click "Import N as drafts", every question is checked first. Wrong or doubtful ones are shown to you.
   2) Course check: a panel in the CBT tab that checks every question already in the selected course.
   The AI only suggests. You decide. Needs the "cbt-quality" function and the cbt_ai_review table (44-STEPS-quality.txt). */
(function () {
  'use strict';
  if (new URLSearchParams(location.search).get('admin') !== '1' || window.__aetQuality) return; window.__aetQuality = true;
  var sb = (typeof supabaseClient !== 'undefined') ? supabaseClient : null;
  var BASE = (typeof SUPABASE_URL !== 'undefined') ? SUPABASE_URL : '';
  var FN = BASE + '/functions/v1/cbt-quality';
  var ADMIN_FN = BASE + '/functions/v1/cbt-admin';
  if (!sb) return;
  var realFetch = window.fetch.bind(window);
  var L = ['A', 'B', 'C', 'D'];
  var CHUNK = 10;

  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k]; if (v == null || v === false) return;
      if (k === 'class') el.className = v; else if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el) {
    for (var i = 1; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null || c === false) continue;
      if (Array.isArray(c)) { c.forEach(function (x) { add(el, x); }); continue; }
      el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function api(body) {
    var s = (await sb.auth.getSession()).data.session;
    if (!s) throw new Error('Please sign in as admin.');
    var res;
    try { res = await realFetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + s.access_token }, body: JSON.stringify(body) }); }
    catch (e) { throw new Error('Could not reach the checker. Check your internet connection.'); }
    var data = null; try { data = await res.json(); } catch (e) {}
    if (!res.ok) throw new Error((data && data.error) || 'The checker is not available. Is the cbt-quality function deployed?');
    return data;
  }
  function short(t, n) { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n) + '...' : t; }
  var VERDICT = { wrong_key: 'Marked answer looks wrong', multiple: 'More than one option fits', none: 'No option looks correct', unclear: 'Question is unclear' };

  var css = [
    /* body-level modal */
    '#aq-modal{display:none}',
    'html body > #aq-modal#aq-modal#aq-modal#aq-modal#aq-modal:not([hidden]){display:flex!important;position:fixed;inset:0;z-index:9800;background:rgba(8,11,40,.55);align-items:flex-end;justify-content:center}',
    '@media(min-width:700px){html body > #aq-modal#aq-modal#aq-modal#aq-modal#aq-modal:not([hidden]){align-items:center;padding:20px}}',
    '#aq-modal[hidden]{display:none!important}',
    '#aq-modal .aq-box{background:#fff;width:100%;max-width:680px;max-height:92vh;display:flex;flex-direction:column;border-radius:18px 18px 0 0;color:#11152b;font-family:inherit;overflow:hidden}',
    '@media(min-width:700px){#aq-modal .aq-box{border-radius:18px;max-height:88vh}}',
    '.aq-head{padding:16px 18px 10px}.aq-head h2{margin:0 0 4px;font-size:19px}.aq-head p{margin:0;font-size:13px;color:#6d7185;line-height:1.45}',
    '.aq-body{overflow:auto;padding:4px 18px 12px;flex:1;min-height:90px}',
    '.aq-foot{display:flex;gap:10px;padding:12px 18px;border-top:1px solid #eef0f5}',
    '.aq-btn{border:0;border-radius:10px;padding:11px 14px;font:inherit;font-size:14px;font-weight:800;cursor:pointer;background:#080b63;color:#fff;flex:1}',
    '.aq-btn.alt{background:#eef0f9;color:#080b63;flex:none}.aq-btn:disabled{opacity:.5;cursor:not-allowed}',
    '.aq-btn.sm{padding:8px 11px;font-size:13px;flex:none}',
    '.aq-bar{height:8px;border-radius:99px;background:#e8eaf4;overflow:hidden;margin:10px 0 6px}.aq-bar i{display:block;height:100%;background:#080b63;width:0;transition:width .25s}',
    '.aq-note{font-size:13px;color:#6d7185;margin:6px 0}.aq-err{font-size:13.5px;font-weight:700;color:#b42323;margin:8px 0}',
    /* cards (modal and panel) */
    '.aq-card{border:1.5px solid #e3e6f2;border-radius:14px;padding:12px;margin:10px 0;background:#fff}',
    '.aq-card.done{opacity:.55}',
    '.aq-tag{display:inline-block;font-size:11.5px;font-weight:800;border-radius:99px;padding:3px 9px;background:#fff3cd;color:#7a5a00;margin-bottom:6px}',
    '.aq-q{font-size:14.5px;font-weight:700;line-height:1.4;margin:0 0 8px;color:#11152b}',
    '.aq-opt{display:flex;gap:8px;font-size:13.5px;line-height:1.35;padding:5px 8px;border-radius:8px;margin:2px 0;color:#11152b}',
    '.aq-opt b{flex:none;width:18px}.aq-opt.key{background:#fdecec}.aq-opt.ai{background:#e5f6ea}',
    '.aq-opt em{font-style:normal;font-size:11px;font-weight:800;margin-left:auto;flex:none;padding-left:6px;color:#555}',
    '.aq-why{font-size:13px;color:#3b4058;background:#f6f7fb;border-radius:10px;padding:8px 10px;margin:8px 0;line-height:1.45}',
    '.aq-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}',
    '.aq-seg{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
    '.aq-seg button{border:1.5px solid #cfd3e6;background:#fff;color:#080b63;border-radius:10px;padding:8px 11px;font:inherit;font-size:13px;font-weight:800;cursor:pointer}',
    '.aq-seg button.on{background:#080b63;color:#fff;border-color:#080b63}',
    /* panel */
    '.aq-panel{border:1.5px solid #dfe3f3;border-radius:16px;background:#fff;padding:14px;margin:12px 0}',
    '.aq-panel h3{margin:0;font-size:16px}.aq-panel .aq-sub{font-size:13px;color:#6d7185;margin:3px 0 10px;line-height:1.4}',
    '.aq-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.aq-link{background:none;border:0;color:#080b63;font:inherit;font-size:13px;font-weight:700;text-decoration:underline;cursor:pointer;padding:6px 2px}',
    '#aq-toast{position:fixed;left:50%;transform:translateX(-50%);bottom:22px;z-index:9850;background:#111827;color:#fff;border-radius:12px;padding:11px 14px;font-size:14px;font-weight:700;max-width:calc(100vw - 24px)}',
    '#aq-toast[hidden]{display:none}html.admin-mode body > #aq-toast#aq-toast#aq-toast:not([hidden]){display:block!important}'
  ].join('\n');
  document.head.appendChild(h('style', { text: css }));

  var modal = h('div', { id: 'aq-modal', hidden: true, role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Answer check' });
  var toast = h('div', { id: 'aq-toast', hidden: true, role: 'status', 'aria-live': 'polite' });
  document.body.appendChild(modal); document.body.appendChild(toast);
  var tt = null;
  function say(t) { clearTimeout(tt); toast.textContent = t; toast.hidden = false; tt = setTimeout(function () { toast.hidden = true; }, 4000); }
  function refreshList() {
    var b = document.querySelector('.qb-panel [data-action="refresh"]');
    if (b) b.click();
  }

  function optionsView(q, aiPick) {
    return q.options.map(function (o, i) {
      var cls = 'aq-opt' + (i === q.correct_option ? ' key' : '') + (aiPick === i && i !== q.correct_option ? ' ai' : '');
      return h('div', { class: cls }, h('b', { text: L[i] + '.' }), h('span', { text: o }),
        i === q.correct_option ? h('em', { text: 'Your key' }) : (aiPick === i ? h('em', { text: 'AI pick' }) : null));
    });
  }

  /* ---------------------------------------------------------------
     1) IMPORT GATE: wraps fetch so the existing Import button is checked first
     --------------------------------------------------------------- */
  function valid(q) {
    return q && Array.isArray(q.options) && q.options.length === 4 && q.options.every(function (o) { return String(o || '').trim(); }) &&
      Number.isInteger(q.correct_option) && q.correct_option >= 0 && q.correct_option <= 3 && String(q.question_text || '').trim();
  }
  function cancelled() {
    return new Response(JSON.stringify({ error: 'Import cancelled. Nothing was added.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  var gateBusy = false;
  async function gate(init) {
    var body = JSON.parse(init.body);
    var list = body.questions || [];
    var idx = []; list.forEach(function (q, i) { if (valid(q)) idx.push(i); });
    if (!idx.length) return realFetch(ADMIN_FN, init);
    gateBusy = true;
    var skipCheck = false, failed = '', flags = [];
    var bar = h('i'), status = h('p', { class: 'aq-note', text: 'Checking 0 of ' + idx.length + '...' });
    var skipBtn = h('button', { type: 'button', class: 'aq-btn alt', text: 'Skip the check', onclick: function () { skipCheck = true; } });
    var cancelBtn = h('button', { type: 'button', class: 'aq-btn alt', text: 'Cancel import' });
    var userCancel = false;
    cancelBtn.addEventListener('click', function () { userCancel = true; skipCheck = true; });
    modal.hidden = false; modal.textContent = '';
    modal.appendChild(h('div', { class: 'aq-box' },
      h('div', { class: 'aq-head' }, h('h2', { text: 'Checking answers before import' }), h('p', { text: 'The AI solves each question without seeing your key, then compares. This takes a little while.' })),
      h('div', { class: 'aq-body' }, h('div', { class: 'aq-bar' }, bar), status),
      h('div', { class: 'aq-foot' }, cancelBtn, skipBtn)));

    var done = 0;
    for (var i = 0; i < idx.length && !skipCheck; i += CHUNK) {
      var part = idx.slice(i, i + CHUNK);
      try {
        var out = await api({ action: 'check_batch', questions: part.map(function (k) { return { ref: String(k), question_text: list[k].question_text, options: list[k].options, correct_option: list[k].correct_option }; }) });
        (out.results || []).forEach(function (r) { if (r.verdict !== 'ok') flags.push({ index: Number(r.ref), r: r, choice: 'skip' }); });
      } catch (e) { failed = e.message; break; }
      done += part.length; bar.style.width = Math.round(done / idx.length * 100) + '%';
      status.textContent = 'Checking ' + done + ' of ' + idx.length + '...';
    }
    gateBusy = false;
    if (userCancel) { close(); return cancelled(); }

    function proceed() {
      var drop = {}, out2 = list.map(function (q) { return q; });
      var fixed = 0, skipped = 0;
      flags.forEach(function (f) {
        if (f.choice === 'skip') { drop[f.index] = true; skipped++; }
        else if (f.choice === 'ai' && f.r.ai_pick != null) { out2[f.index] = Object.assign({}, list[f.index], { correct_option: f.r.ai_pick }); fixed++; }
      });
      body.questions = out2.filter(function (q, i) { return !drop[i]; });
      close();
      if (fixed || skipped) say((fixed ? fixed + ' corrected' : '') + (fixed && skipped ? ', ' : '') + (skipped ? skipped + ' left out' : '') + '.');
      if (!body.questions.length) return Promise.resolve(cancelled());
      return realFetch(ADMIN_FN, Object.assign({}, init, { body: JSON.stringify(body) }));
    }

    if (failed) {
      return new Promise(function (resolve) {
        modal.textContent = '';
        modal.appendChild(h('div', { class: 'aq-box' },
          h('div', { class: 'aq-head' }, h('h2', { text: 'The check could not finish' }), h('p', { text: 'No questions have been imported yet.' })),
          h('div', { class: 'aq-body' }, h('div', { class: 'aq-err', text: failed }), h('p', { class: 'aq-note', text: 'You can import without the check, or cancel and try again in a minute.' })),
          h('div', { class: 'aq-foot' },
            h('button', { type: 'button', class: 'aq-btn alt', text: 'Cancel', onclick: function () { close(); resolve(cancelled()); } }),
            h('button', { type: 'button', class: 'aq-btn', text: 'Import without the check', onclick: function () { flags = []; resolve(proceed()); } }))));
      });
    }
    if (!flags.length) { if (!skipCheck || done) say(skipCheck ? 'Check skipped.' : 'All ' + done + ' answers look right.'); return proceed(); }

    flags.sort(function (a, b) { return a.index - b.index; });
    return new Promise(function (resolve) {
      var go = h('button', { type: 'button', class: 'aq-btn' });
      function sync() {
        var fx = flags.filter(function (f) { return f.choice === 'ai'; }).length, sk = flags.filter(function (f) { return f.choice === 'skip'; }).length;
        var n = list.length - sk;
        go.textContent = 'Import ' + n + (fx ? ' (' + fx + ' corrected)' : '') + (sk ? ', leave out ' + sk : '');
        go.disabled = n < 1;
      }
      var cards = flags.map(function (f) {
        var q = list[f.index];
        var seg = h('div', { class: 'aq-seg' });
        function btn(label, val) {
          var b = h('button', { type: 'button', text: label, class: f.choice === val ? 'on' : '' });
          b.addEventListener('click', function () { f.choice = val; Array.prototype.forEach.call(seg.children, function (x) { x.className = ''; }); b.className = 'on'; sync(); });
          return b;
        }
        if (f.r.verdict === 'wrong_key' && f.r.ai_pick != null) seg.appendChild(btn('Use ' + L[f.r.ai_pick] + ' instead', 'ai'));
        seg.appendChild(btn(f.r.verdict === 'wrong_key' ? 'Keep ' + L[q.correct_option] : 'Import anyway', 'keep'));
        seg.appendChild(btn('Leave this one out', 'skip'));
        return h('div', { class: 'aq-card' },
          h('span', { class: 'aq-tag', text: 'Question ' + (f.index + 1) + ' · ' + (VERDICT[f.r.verdict] || 'Check this one') }),
          h('p', { class: 'aq-q', text: q.question_text }),
          optionsView(q, f.r.ai_pick),
          f.r.reason ? h('div', { class: 'aq-why', text: f.r.reason }) : null,
          seg);
      });
      go.addEventListener('click', function () { resolve(proceed()); });
      modal.textContent = '';
      modal.appendChild(h('div', { class: 'aq-box' },
        h('div', { class: 'aq-head' }, h('h2', { text: flags.length + ' of ' + idx.length + ' need a look' }), h('p', { text: 'The rest look fine. Each flagged question is set to "leave out" until you choose. The AI can be wrong, so you decide.' })),
        h('div', { class: 'aq-body' }, cards),
        h('div', { class: 'aq-foot' },
          h('button', { type: 'button', class: 'aq-btn alt', text: 'Cancel', onclick: function () { close(); resolve(cancelled()); } }), go)));
      sync();
    });
  }
  function close() { modal.hidden = true; modal.textContent = ''; }

  window.fetch = function (input, init) {
    try {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      if (init && init.method === 'POST' && typeof init.body === 'string' && url.indexOf('/functions/v1/cbt-admin') > -1 && !gateBusy) {
        var b = JSON.parse(init.body);
        if (b && b.action === 'import' && Array.isArray(b.questions)) return gate(init);
      }
    } catch (e) { /* fall through to the real fetch */ }
    return realFetch(input, init);
  };

  /* ---------------------------------------------------------------
     2) COURSE CHECK PANEL
     --------------------------------------------------------------- */
  var ex = { missing: null, drafts: [], seen: [], running: false, stop: false, msg: '', more: 0 };
  var cs = { courseId: '', stats: null, flags: [], running: false, stop: false, msg: '', progress: 0, loading: false };
  var panel = h('div', { id: 'aq-panel', class: 'aq-panel' });

  function courseId() { var s = document.getElementById('qb-course-select'); return s ? s.value : ''; }

  async function loadFlags() {
    var id = courseId(); cs.courseId = id;
    if (!id) { cs.stats = null; cs.flags = []; draw(); return; }
    cs.loading = true; draw();
    try {
      var r = await api({ action: 'list_flags', courseId: id });
      if (courseId() !== id) return;
      cs.stats = { total: r.total, checked: r.checked, pending: r.pending }; cs.flags = r.flags || []; cs.msg = '';
      try { var c = await api({ action: 'explain_count', courseId: id }); ex.missing = c.missing; } catch (e) { ex.missing = null; }
      if (cs.courseId === id && ex.courseId !== id) { ex.courseId = id; ex.drafts = []; ex.seen = []; ex.msg = ''; }
    } catch (e) { cs.msg = e.message; cs.stats = null; cs.flags = []; }
    cs.loading = false; draw();
  }

  async function run(all) {
    var id = courseId(); if (!id || cs.running) return;
    cs.running = true; cs.stop = false; cs.msg = ''; cs.progress = 0; draw();
    var doneIds = [], totalTodo = all ? (cs.stats ? cs.stats.total : 0) : (cs.stats ? cs.stats.pending : 0), checked = 0, retries = 0;
    try {
      while (!cs.stop) {
        var r;
        try { r = await api({ action: 'review_course', courseId: id, limit: CHUNK, mode: all ? 'all' : 'new', doneIds: doneIds }); retries = 0; }
        catch (e) {
          if (retries < 2) { retries++; await sleep(8000); continue; }
          throw e;
        }
        checked += r.checked; doneIds = doneIds.concat(r.doneIds || []);
        var denom = checked + r.remaining; cs.progress = denom ? Math.round(checked / denom * 100) : 100; draw();
        if (!r.checked || !r.remaining) break;
        await sleep(1500);
      }
      if (cs.stop) cs.msg = 'Stopped. ' + checked + ' checked so far. Your progress is saved.';
    } catch (e) { cs.msg = 'Paused after ' + checked + ' checked: ' + e.message + ' Click the button again to continue where it stopped.'; }
    cs.running = false;
    await loadFlags();
  }

  async function resolve(f, decision, card) {
    var btns = card.querySelectorAll('button'); btns.forEach(function (b) { b.disabled = true; });
    try {
      await api({ action: 'resolve', questionId: f.id, decision: decision });
      cs.flags = cs.flags.filter(function (x) { return x.id !== f.id; });
      if (decision !== 'keep') refreshList();
      say(decision === 'use_ai' ? 'Answer changed to ' + L[f.ai_pick] + '.' : decision === 'draft' ? 'Moved back to draft.' : 'Kept as it is.');
      draw();
    } catch (e) { btns.forEach(function (b) { b.disabled = false; }); say(e.message); }
  }

  function flagCard(f) {
    var q = { options: f.options, correct_option: f.correct_option };
    var card = h('div', { class: 'aq-card' });
    var acts = h('div', { class: 'aq-acts' });
    if (f.verdict === 'wrong_key' && f.ai_pick != null) acts.appendChild(h('button', { type: 'button', class: 'aq-btn sm', text: 'Change answer to ' + L[f.ai_pick], onclick: function () { resolve(f, 'use_ai', card); } }));
    acts.appendChild(h('button', { type: 'button', class: 'aq-btn sm alt', text: f.verdict === 'wrong_key' ? 'Keep ' + L[f.correct_option] : 'Keep as it is', onclick: function () { resolve(f, 'keep', card); } }));
    if (f.status !== 'draft') acts.appendChild(h('button', { type: 'button', class: 'aq-btn sm alt', text: 'Back to draft', onclick: function () { resolve(f, 'draft', card); } }));
    acts.appendChild(h('button', { type: 'button', class: 'aq-btn sm alt', text: 'Find in list', onclick: function () {
      var s = document.getElementById('qb-search');
      if (s) { s.value = short(f.question_text, 40); s.dispatchEvent(new Event('input', { bubbles: true })); s.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    } }));
    add(card, [h('span', { class: 'aq-tag', text: VERDICT[f.verdict] || 'Check this one' + (f.status === 'published' ? ' · live' : '') }),
      h('p', { class: 'aq-q', text: f.question_text }), optionsView(q, f.ai_pick),
      f.reason ? h('div', { class: 'aq-why', text: f.reason }) : null, acts]);
    return card;
  }


  async function writeMore() {
    var id = courseId(); if (!id || ex.running) return;
    ex.running = true; ex.stop = false; ex.msg = ''; draw();
    var target = ex.drafts.length + 18, retries = 0;
    try {
      while (!ex.stop && ex.drafts.length < target) {
        var r;
        try { r = await api({ action: 'explain_draft', courseId: id, limit: 6, skipIds: ex.seen }); retries = 0; }
        catch (e) { if (retries < 2) { retries++; await sleep(8000); continue; } throw e; }
        ex.seen = ex.seen.concat(r.seenIds || []); ex.drafts = ex.drafts.concat((r.drafts || []).map(function (d) { d.keep = true; return d; }));
        ex.more = r.remaining; draw();
        if (!(r.seenIds || []).length || !r.remaining) break;
        await sleep(1500);
      }
    } catch (e) { ex.msg = e.message + ' Click again to continue.'; }
    ex.running = false; draw();
  }
  async function saveDrafts() {
    var items = ex.drafts.filter(function (d) { return d.keep && String(d.explanation).trim(); }).map(function (d) { return { id: d.id, explanation: d.explanation }; });
    if (!items.length) return;
    ex.running = true; draw();
    try {
      var saved = 0;
      for (var i = 0; i < items.length; i += 50) saved += (await api({ action: 'explain_save', items: items.slice(i, i + 50) })).saved;
      ex.drafts = ex.drafts.filter(function (d) { return !d.keep; });
      ex.missing = Math.max(0, (ex.missing || 0) - saved);
      say(saved + ' explanation' + (saved === 1 ? '' : 's') + ' saved. Students see them after the quiz.');
      refreshList();
    } catch (e) { ex.msg = e.message; }
    ex.running = false; draw();
  }
  function explainView() {
    if (ex.missing == null) return null;
    var box = h('div', { class: 'aq-card' }, h('p', { class: 'aq-q', text: 'Explanations' }));
    if (!ex.missing && !ex.drafts.length) return add(box, h('p', { class: 'aq-note', text: 'Every question in this course has an explanation.' })) || box;
    add(box, h('p', { class: 'aq-note', text: ex.missing + ' question' + (ex.missing === 1 ? ' has' : 's have') + ' no "Why:" note. The AI writes a draft, you read it, edit if needed, and save. Nothing goes live until you save.' }));
    if (ex.running) add(box, h('p', { class: 'aq-note', text: 'Working... ' + ex.drafts.length + ' drafted.' }), h('button', { type: 'button', class: 'aq-btn sm alt', text: 'Stop', onclick: function () { ex.stop = true; } }));
    else {
      var row = h('div', { class: 'aq-row' });
      var canMore = ex.seen.length === 0 || ex.more > 0;
      if (canMore) row.appendChild(h('button', { type: 'button', class: 'aq-btn sm', text: ex.drafts.length ? 'Write more' : 'Write explanations', onclick: writeMore }));
      var n = ex.drafts.filter(function (d) { return d.keep; }).length;
      if (ex.drafts.length) row.appendChild(h('button', { type: 'button', class: 'aq-btn sm', text: 'Save ' + n + ' ticked', disabled: !n, onclick: saveDrafts }));
      add(box, row);
    }
    if (ex.msg) add(box, h('div', { class: 'aq-err', text: ex.msg }));
    ex.drafts.forEach(function (d) {
      var ta = h('textarea', { rows: '2', style: 'width:100%;box-sizing:border-box;border:1.5px solid #cfd3e6;border-radius:10px;padding:8px;font:inherit;font-size:13.5px;margin-top:6px' });
      ta.value = d.explanation; ta.addEventListener('input', function () { d.explanation = ta.value; });
      var cb = h('input', { type: 'checkbox', style: 'width:18px;height:18px;flex:none;margin-top:2px' }); cb.checked = d.keep;
      cb.addEventListener('change', function () { d.keep = cb.checked; draw(); });
      add(box, h('div', { class: 'aq-card' }, h('label', { style: 'display:flex;gap:8px;align-items:flex-start;cursor:pointer' }, cb, h('p', { class: 'aq-q', style: 'margin:0', text: short(d.question_text, 160) })),
        h('div', { class: 'aq-opt ai' }, h('b', { text: 'Answer:', style: 'width:auto' }), h('span', { text: L[d.correct_option] + '. ' + d.options[d.correct_option] })), ta));
    });
    return box;
  }

  function draw() {
    panel.textContent = '';
    var id = courseId();
    add(panel, h('h3', { text: 'Answer check' }));
    if (!id) { add(panel, h('p', { class: 'aq-sub', text: 'Choose a course to check its questions.' })); return; }
    var s = cs.stats;
    add(panel, h('p', { class: 'aq-sub', text: s ? s.total + ' questions in this course · ' + s.checked + ' checked' + (s.pending ? ' · ' + s.pending + ' not checked yet (new or edited)' : ' · all up to date') : (cs.loading ? 'Loading...' : '') }));
    if (cs.running) {
      add(panel, h('div', { class: 'aq-bar' }, h('i', { style: 'width:' + cs.progress + '%' })), h('p', { class: 'aq-note', text: 'Checking... ' + cs.progress + '%. You can leave this page open and keep working.' }),
        h('button', { type: 'button', class: 'aq-btn sm alt', text: 'Stop', onclick: function () { cs.stop = true; } }));
    } else if (s) {
      add(panel, h('div', { class: 'aq-row' },
        h('button', { type: 'button', class: 'aq-btn sm', text: s.pending ? 'Check ' + s.pending + ' question' + (s.pending === 1 ? '' : 's') : 'Nothing new to check', disabled: !s.pending, onclick: function () { run(false); } }),
        h('button', { type: 'button', class: 'aq-link', text: 'Re-check everything', onclick: function () { if (window.confirm('Check all ' + s.total + ' questions again? This uses more of your AI allowance.')) run(true); } })));
    }
    if (cs.msg) add(panel, h('div', { class: 'aq-err', text: cs.msg }));
    if (s && !cs.running) {
      if (cs.flags.length) add(panel, h('p', { class: 'aq-note', text: cs.flags.length + ' to look at. The AI only suggests, you decide.' }), cs.flags.map(flagCard));
      else if (s.checked) add(panel, h('p', { class: 'aq-note', text: 'No problems found in the checked questions.' }));
    }
    if (s && !cs.running) add(panel, explainView());
    else if (s && cs.running) { /* explanations hidden while a check runs */ }
  }

  function inject() {
    var ai = document.getElementById('qb-ai');
    if (!ai || !ai.parentNode) return;
    if (panel.parentNode !== ai.parentNode || panel.nextSibling !== ai) { ai.parentNode.insertBefore(panel, ai); }
    if (courseId() !== cs.courseId && !cs.running && !cs.loading) loadFlags();
  }
  document.addEventListener('change', function (e) { if (e.target && e.target.id === 'qb-course-select') setTimeout(function () { if (!cs.running) loadFlags(); }, 50); });
  setInterval(inject, 800);
  draw();
})();
