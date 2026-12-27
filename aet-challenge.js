/* AET Learning Hub: E-Test Challenge card on the home page.
   Shows only while registration is open (or, after it closes, for students taking tests).
   To remove it, delete the script line from index.html. */
(function () {
  var API = "https://mhypbnstjyzfcnohdkse.supabase.co/functions/v1/comp-api-ts";

  function card(open, deadline) {
    var hero = document.querySelector("section.hero");
    if (!hero || document.getElementById("aet-challenge")) return;
    var days = Math.max(1, Math.ceil((deadline - Date.now()) / 86400000));
    var href = open ? "/challenge" : "/challenge-test";
    var box = document.createElement("div");
    box.id = "aet-challenge";
    box.innerHTML = '<style>' +
      '#aet-challenge{background:#f5f7fb;padding:12px 14px}' +
      '#aet-challenge a{max-width:760px;margin:0 auto;display:flex;background:#fff;border-radius:16px;overflow:hidden;color:#11152b;text-decoration:none;border:1px solid #e4e7f0;box-shadow:0 8px 22px rgba(8,11,99,.12);line-height:1.35}' +
      '#aet-challenge .stub{flex:none;width:86px;background:#080b63;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;border-right:3px dashed #ffd21c;text-align:center}' +
      '#aet-challenge .stub b{font-size:30px;line-height:1;color:#ffd21c}#aet-challenge .stub span{font-size:11px;margin-top:5px}' +
      '#aet-challenge .body{flex:1;min-width:0;padding:12px 14px}' +
      '#aet-challenge .kick{font-size:10px;font-weight:700;letter-spacing:.09em;color:#80600a;text-transform:uppercase}' +
      '#aet-challenge strong{display:block;font-size:17px;color:#080b63;margin:3px 0 2px}' +
      '#aet-challenge .sub{font-size:12px;color:#626880}' +
      '#aet-challenge .go{display:inline-block;margin-top:9px;background:#ffd21c;color:#080b63;font-weight:700;font-size:13px;border-radius:9px;padding:8px 16px}' +
      '#aet-challenge a:focus-visible{outline:3px solid #d9a800}' +
      '</style><a><div class="stub"><b></b><span></span></div><div class="body">' +
      '<div class="kick">AET 100L E-Test Challenge</div><strong></strong><div class="sub"></div><span class="go"></span></div></a>';
    var q = function (sel) { return box.querySelector(sel); };
    q("a").href = href;
    q(".stub b").textContent = open ? days : "ON";
    q(".stub span").textContent = open ? (days === 1 ? "day left" : "days left") : "now";
    q("strong").textContent = open ? "Can you top your course?" : "Your test is waiting";
    q(".sub").textContent = open ? "5 courses · ₦500 once · Awards for course champions" : "Registered students, log in and take it.";
    q(".go").textContent = open ? "Register now →" : "Log in →";
    hero.parentNode.insertBefore(box, hero);
    // a menu link too, so students can find it from anywhere on the page
    ["#mobile-nav", "header nav:not(#mobile-nav)"].forEach(function (sel) {
      var nav = document.querySelector(sel);
      if (!nav) return;
      var link = document.createElement("a");
      link.href = href; link.textContent = "E-Test Challenge";
      var button = nav.querySelector(".mobile-nav-button");
      nav.insertBefore(link, button && button.parentNode === nav ? button : null);
    });
  }

  fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "status" }) })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (s) {
      if (!s || !s.deadline) return;
      var end = Date.parse(s.deadline);
      if (s.open) card(true, end);
      // after the deadline: keep the log-in card for 45 days, the test period
      else if (Date.now() > end && Date.now() - end < 45 * 86400000) card(false, end);
    })
    .catch(function () {});
})();
