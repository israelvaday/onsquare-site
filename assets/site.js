(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  // Floor-plan demo: walls start as scan estimates, then turn laser-green one by one.
  var plan = document.querySelector("[data-demo-plan]");
  if (plan && !reduce) {
    var items = ["A", "B", "C", "D", "diag"];
    var status = plan.querySelector("[data-status]");
    var setItem = function (id, mode) {
      plan.querySelectorAll('[data-item="' + id + '"]').forEach(function (el) { el.classList.remove("laser", "scan"); el.classList.add(mode); });
      var l = plan.querySelector('[data-label="' + id + '"]'); if (l) l.textContent = l.getAttribute("data-" + mode);
    };
    var setArea = function (mode) {
      ["[data-area]", "[data-area-sub]"].forEach(function (s) { var el = plan.querySelector(s); if (el) el.textContent = el.getAttribute("data-" + mode); });
    };
    (async function loop() {
      for (;;) {
        items.forEach(function (id) { setItem(id, "scan"); }); setArea("scan");
        status.className = "chip scan"; status.textContent = "Scan estimate ±3/4″";
        await sleep(1800);
        for (var i = 0; i < items.length; i++) {
          setItem(items[i], "laser");
          status.className = "chip laser"; status.textContent = (i + 1) + " of 5 checked";
          await sleep(950);
        }
        setArea("laser"); status.textContent = "Exact: all checked";
        await sleep(3600);
      }
    })();
  }

  // Waitlist and contact forms post as JSON; without JavaScript they still post as normal forms.
  document.querySelectorAll("form[data-waitlist], form[data-contact]").forEach(function (form) {
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      var msg = form.querySelector("[data-msg]"); var btn = form.querySelector("button[type=submit]");
      var data = {}; new FormData(form).forEach(function (v, k) { data[k] = v; });
      msg.className = "form-msg"; msg.textContent = "Sending…"; if (btn) btn.disabled = true;
      try {
        var res = await fetch(form.action, { method: "POST", headers: { "content-type": "application/json", accept: "application/json" }, body: JSON.stringify(data) });
        var out = {}; try { out = await res.json(); } catch (err) { out = {}; }
        msg.className = "form-msg " + (res.ok ? "ok" : "err");
        msg.textContent = out.message || (res.ok ? "Thanks, you’re in." : "That didn’t go through. Try again in a minute.");
        if (res.ok) form.reset();
      } catch (err) {
        msg.className = "form-msg err"; msg.textContent = "Couldn’t reach our server. Check your connection and try again.";
      } finally { if (btn) btn.disabled = false; }
    });
  });
})();
