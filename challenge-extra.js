/* AET E-Test Challenge, student page: certificates and leaderboard photos. */
(function () {
  var API = "https://mhypbnstjyzfcnohdkse.supabase.co/functions/v1/comp-extra";
  var $ = function (id) { return document.getElementById(id); };
  function token() { try { return localStorage.getItem("comp-token") || ""; } catch (e) { return ""; } }
  function call(action) {
    return fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: action, token: token() }) })
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  function el(tag, text, cls) { var e = document.createElement(tag); e.textContent = text || ""; if (cls) e.className = cls; return e; }
  var drawer;
  function load() {
    return window.aetCertificate ? Promise.resolve() : drawer || (drawer = new Promise(function (ok, no) {
      var s = document.createElement("script"); s.src = "certificate.js"; s.onload = ok;
      s.onerror = function () { drawer = null; no(); }; document.head.appendChild(s);
    }));
  }

  // ---------- certificates on "my courses" ----------
  function certificates() {
    var old = $("certCard"); if (old) old.remove();
    if ($("home").hidden) return;
    call("mine").then(function (d) {
      if (!d || !d.certificates.length || $("certCard")) return;
      var card = el("div", "", "card"); card.id = "certCard";
      card.append(el("h2", "Your certificates"));
      d.certificates.sort(function (a, b) { return (a.kind === "winner" ? 0 : 1) - (b.kind === "winner" ? 0 : 1); }).forEach(function (c) {
        var b = el("button", c.kind === "winner" ? "Get winner certificate" : "Get participation certificate", c.kind === "winner" ? "" : "alt");
        var out = el("div");
        b.onclick = function () {
          b.disabled = true; out.textContent = "Preparing...";
          load().then(function () { return window.aetCertificate(c, d.signatures); }).then(function (blob) {
            var url = URL.createObjectURL(blob);
            out.textContent = "";
            var img = el("img"); img.src = url; img.alt = "Your certificate"; img.style.cssText = "width:100%;margin-top:10px;border-radius:8px;border:1px solid #e4e7f0";
            var a = el("a", "Download certificate"); a.href = url; a.download = c.code + ".png";
            a.style.cssText = "display:block;text-align:center;font-weight:700;padding:10px";
            out.append(img, a, el("div", "If download does not start, press and hold the picture to save it.", "muted"));
            b.disabled = false;
          }).catch(function () { b.disabled = false; out.textContent = "Could not prepare it. Check your network and try again."; });
        };
        card.append(b, out);
      });
      $("courses").after(card);
    });
  }
  new MutationObserver(certificates).observe($("courses"), { childList: true });

  // ---------- photos on the overall leaderboard ----------
  function photos() {
    if ($("infoTitle").textContent.indexOf("Overall") !== 0) return;
    call("photos").then(function (d) {
      if (!d || !d.on) return;
      Array.prototype.forEach.call($("info").querySelectorAll(".rank"), function (row) {
        var who = row.firstChild; if (row.querySelector(".face")) return;
        var place = parseInt(who.textContent, 10), src = d.photos[place];
        var face = el(src ? "img" : "span", "", "face");
        if (src) { face.src = src; face.alt = ""; }
        else face.textContent = who.textContent.replace(/^\d+\.\s*/, "").split(" ").slice(0, 2).map(function (w) { return w.charAt(0); }).join("").toUpperCase();
        face.style.cssText = "width:40px;height:40px;border-radius:50%;object-fit:cover;border:2px solid #ffd21c;background:#e8eaf6;color:#080b63;display:grid;place-items:center;font-size:13px;font-weight:700;flex:none";
        who.style.flex = "1"; row.style.alignItems = "center";
        row.insertBefore(face, who);
      });
    });
  }
  new MutationObserver(photos).observe($("info"), { childList: true });
})();
