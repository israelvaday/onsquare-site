(function () {
  "use strict";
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
