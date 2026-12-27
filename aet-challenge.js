/* AET Learning Hub: E-Test Challenge card on the home page.
   Shows only while registration is open (or, after it closes, for students taking tests).
   To remove it, delete the script line from index.html. */
(function () {
  var API = "https://mhypbnstjyzfcnohdkse.supabase.co/functions/v1/comp-api-ts";

  function card(open, deadline) {
    var hero = document.querySelector("section.hero");
    if (!hero || document.getElementById("aet-challenge")) return;
    var days = Math.ceil((deadline - Date.now()) / 86400000);
    var box = document.createElement("div");
    box.id = "aet-challenge";
    box.innerHTML = '<style>' +
      '#aet-challenge{background:#ffd21c;color:#080b63;padding:12px 16px}' +
      '#aet-challenge a{max-width:1040px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:12px;color:inherit;text-decoration:none;line-height:1.35}' +
      '#aet-challenge b{display:block;font-size:15px}#aet-challenge small{font-size:12px}' +
      '#aet-challenge i{font-style:normal;background:#080b63;color:#fff;border-radius:10px;padding:10px 14px;font-weight:700;font-size:13px;white-space:nowrap}' +
      '</style><a><span><b></b><small></small></span><i></i></a>';
    box.querySelector("a").href = open ? "/challenge" : "/challenge-test";
    box.querySelector("b").textContent = open ? "AET 100L E-Test Challenge" : "E-Test Challenge is on";
    box.querySelector("small").textContent = open
      ? "Registration closes " + (days <= 1 ? "within 24 hours" : "in " + days + " days") + " · ₦500"
      : "Registered? Log in and take your test.";
    box.querySelector("i").textContent = open ? "Register" : "Log in";
    hero.parentNode.insertBefore(box, hero);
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
