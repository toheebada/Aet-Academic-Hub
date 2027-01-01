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
      '#aet-challenge{background:#f5f7fb;padding:18px 12px}' +
      '#aet-challenge a{display:block;max-width:760px;margin:0 auto;padding:20px 18px;border-radius:20px;text-decoration:none;color:#11152b;line-height:1.35;background:#fff;border:1px solid #e4e7f0;border-top:6px solid #ffcf1f;box-shadow:0 12px 28px rgba(8,11,99,.14)}' +
      '#aet-challenge .top{display:flex;justify-content:space-between;align-items:center;gap:8px}' +
      '#aet-challenge .tag{font-size:10px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:#80600a}' +
      '#aet-challenge .left{font-size:11px;font-weight:700;color:#0a0d5c;background:#fff2b8;border-radius:20px;padding:6px 10px;white-space:nowrap}' +
      '#aet-challenge strong{display:block;font-size:26px;line-height:1.18;margin:12px 0 8px;color:#0a0d5c}' +
      '#aet-challenge .sub{font-size:14px;color:#545b7a}' +
      '#aet-challenge .chips{display:flex;flex-wrap:wrap;gap:6px;margin:14px 0 16px}#aet-challenge .chips i{font-style:normal;font-size:11px;font-weight:700;color:#0a0d5c;background:#eef0fb;border-radius:8px;padding:6px 9px}' +
      '#aet-challenge .go{display:block;text-align:center;background:#0a0d5c;color:#fff;font-weight:800;font-size:16px;border-radius:12px;padding:14px}' +
      '#aet-challenge .fee{display:block;text-align:center;font-size:12px;color:#697093;margin-top:9px}' +
      '#aet-challenge a:focus-visible{outline:3px solid #d9a800}' +
      '</style><a><span class="top"><span class="tag">AET 100L E-Test</span><span class="left"></span></span><strong></strong>' +
      '<div class="sub"></div><div class="chips"><i>MTH101</i><i>PHY101</i><i>CHM101</i><i>BIO101</i><i>GST111</i></div><span class="go"></span>' +
      (open ? '<span class="fee">\u20A6500 once for all your courses</span>' : '') + '</a>';
    var q = function (sel) { return box.querySelector(sel); };
    q("a").href = href;
    q(".left").textContent = open ? (days === 1 ? "Closes today" : "Closes in " + days + " days") : "Tests on";
    q("strong").textContent = open ? "Meet your E-test before it meets you" : "Your test is waiting";
    q(".sub").textContent = open ? "Sit a timed practice test in your courses, then see your score and corrections." : "Registered students, log in and take it.";
    q(".go").textContent = open ? "Register now \u2192" : "Log in \u2192";
    hero.parentNode.insertBefore(box, hero.nextSibling);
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
