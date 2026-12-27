/* AET E-Test Challenge, admin Results tab: winners, photos, signatures, certificates. */
(function () {
  var API = "https://mhypbnstjyzfcnohdkse.supabase.co/functions/v1/comp-extra";
  var $ = function (id) { return document.getElementById(id); };
  var card = document.createElement("div"); card.className = "card"; card.id = "prizeCard";
  $("resultsTab").appendChild(card);
  var signatures = {};

  function call(body) {
    var token = sessionStorage.getItem("comp-admin") || "";
    return fetch(API, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || "Something went wrong"); return d; }); });
  }
  function el(tag, text, cls) { var e = document.createElement(tag); e.textContent = text || ""; if (cls) e.className = cls; return e; }
  function button(text, fn, alt) { var b = el("button", text, alt ? "alt" : ""); b.type = "button"; b.onclick = fn; return b; }
  function fail(e) { alert(e instanceof TypeError ? "No reply from the server" : e.message); }
  function run(body) { return call(body).then(load).catch(fail); }

  // choose a picture on the phone, shrink it, then send it
  function pick(prepare, send) {
    var input = document.createElement("input"); input.type = "file"; input.accept = "image/*";
    input.onchange = function () {
      var file = input.files[0]; if (!file) return;
      var img = new Image();
      img.onload = function () { send(prepare(img)); URL.revokeObjectURL(img.src); };
      img.onerror = function () { alert("That file is not a picture."); };
      img.src = URL.createObjectURL(file);
    };
    input.click();
  }
  function face(img) {
    var c = document.createElement("canvas"), side = Math.min(img.width, img.height);
    c.width = c.height = 240;
    c.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 240, 240);
    return c.toDataURL("image/jpeg", 0.8);
  }
  // keeps the ink, removes the paper, and cuts off the empty space
  function ink(img) {
    var k = Math.min(1, 700 / Math.max(img.width, img.height)), c = document.createElement("canvas");
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    var g = c.getContext("2d"); g.drawImage(img, 0, 0, c.width, c.height);
    var d = g.getImageData(0, 0, c.width, c.height), p = d.data, sum = 0, i;
    for (i = 0; i < p.length; i += 4) sum += p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11;
    var cut = sum / (p.length / 4) * 0.72, x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
    for (i = 0; i < p.length; i += 4) {
      var dark = p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11 < cut;
      if (dark) {
        var x = i / 4 % c.width, y = Math.floor(i / 4 / c.width);
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      p[i] = 10; p[i + 1] = 12; p[i + 2] = 60; p[i + 3] = dark ? 255 : 0;
    }
    if (x1 <= x0 || y1 <= y0) return "";
    g.putImageData(d, 0, 0);
    var w = x1 - x0 + 1, h = y1 - y0 + 1, s = Math.min(1, 400 / w, 140 / h), o = document.createElement("canvas");
    o.width = Math.max(1, Math.round(w * s)); o.height = Math.max(1, Math.round(h * s));
    o.getContext("2d").drawImage(c, x0, y0, w, h, 0, 0, o.width, o.height);
    return o.toDataURL("image/png");
  }

  function draw(d) {
    signatures = d.signatures;
    card.textContent = "";
    card.append(el("h2", "Winners, photos and certificates"));

    card.append(el("strong", "Prize winners so far"));
    if (!d.winners.length) card.append(el("div", "No finished tests yet.", "muted"));
    d.winners.forEach(function (w) { card.append(el("div", w.award + ": " + w.name + " (" + w.reg_no + ") " + w.percent + "%", "muted")); });
    (d.ties || []).forEach(function (t) {
      var warn = el("div", "EXACT TIE, share the money. " + t);
      warn.style.color = "#b00020"; warn.style.fontWeight = "700";
      card.append(warn);
    });

    var label = el("label"); var box = document.createElement("input");
    box.type = "checkbox"; box.checked = d.show_photos; box.style.cssText = "width:auto;margin-right:8px";
    box.onchange = function () { run({ action: "show_photos", on: box.checked }); };
    label.style.marginTop = "14px"; label.append(box, "Show photos on the overall leaderboard");
    card.append(label);
    card.append(el("div", "Add a photo only when the student agrees.", "muted"));
    d.top10.forEach(function (p) {
      var row = el("div"); row.style.cssText = "border-top:1px solid #e4e7f0;padding:8px 0";
      row.append(el("div", p.position + ". " + p.name + " · " + p.percent + "%"));
      if (p.photo) { var img = el("img"); img.src = p.photo; img.style.cssText = "width:56px;height:56px;border-radius:50%"; row.append(img); }
      row.append(button(p.photo ? "Change photo" : "Add photo", function () {
        pick(face, function (data) { run({ action: "photo_save", id: p.id, data: data }); });
      }, true));
      if (p.photo) row.append(button("Remove photo", function () { run({ action: "photo_remove", id: p.id }); }, true));
      card.append(row);
    });
    if (!d.top10.length) card.append(el("div", "The top 10 appears when students finish all five courses.", "muted"));

    var h = el("strong", "Signatures"); h.style.cssText = "display:block;margin-top:14px"; card.append(h);
    card.append(el("div", "Sign with a dark pen on plain white paper. Take a close, clear photo in good light.", "muted"));
    [["founder", "Toheeb Opeyemi Bada"], ["secretary", "Ojekunle Promise"]].forEach(function (s) {
      if (d.signatures[s[0]]) { var img = el("img"); img.src = d.signatures[s[0]]; img.style.cssText = "display:block;max-width:220px;max-height:70px;margin-top:8px"; card.append(img); }
      card.append(button((d.signatures[s[0]] ? "Change" : "Add") + " signature: " + s[1], function () {
        pick(ink, function (data) { data ? run({ action: "signature_save", role: s[0], data: data }) : alert("No ink found. Try a clearer photo."); });
      }, true));
    });

    var c = el("strong", "Certificates"); c.style.cssText = "display:block;margin-top:14px"; card.append(c);
    card.append(el("div", d.issued ? d.issued + " issued. Press again after any correction." : "Release all five courses, check the winners, then issue.", "muted"));
    var go = button("Issue certificates", function () {
      if (!confirm("Issue certificates to everyone who qualifies?")) return;
      go.disabled = true;
      call({ action: "issue" }).then(function (r) { alert(r.issued + " certificates issued."); return load(); }).catch(function (e) { go.disabled = false; fail(e); });
    });
    go.disabled = !d.released; card.append(go);

    var out = el("div");
    card.append(button("Preview a certificate", function () {
      out.textContent = "Preparing...";
      var ready = window.aetCertificate ? Promise.resolve() : new Promise(function (ok, no) {
        var s = document.createElement("script"); s.src = "certificate.js"; s.onload = ok; s.onerror = no; document.head.appendChild(s);
      });
      ready.then(function () {
        return window.aetCertificate({ code: "AET-S1-SAMPLE", kind: "winner", name: "Sample Student", award: "Course Winner: MTH101", issued_at: new Date().toISOString() }, signatures);
      }).then(function (blob) {
        out.textContent = ""; var img = el("img"); img.src = URL.createObjectURL(blob); img.style.cssText = "width:100%;margin-top:10px"; out.append(img);
      }).catch(function () { out.textContent = "Could not prepare the preview."; });
    }, true), out);
    card.append(button("Refresh this box", load, true));
  }
  function load() {
    return call({ action: "state" }).then(draw).catch(function (e) {
      card.textContent = ""; card.append(el("div", e instanceof TypeError ? "Could not reach comp-extra. Check that it is deployed." : e.message, "muted"), button("Try again", load, true));
    });
  }
  $("tabResults").addEventListener("click", load);
})();
