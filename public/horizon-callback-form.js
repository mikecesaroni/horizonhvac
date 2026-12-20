// Only the standalone callback forms use this script. Main quote forms retain
// their own handler. A submission is successful only after the server confirms it.
(function () {
  "use strict";

  function wireForm(form) {
    if (form.dataset.horizonCallbackWired) return;
    form.dataset.horizonCallbackWired = "true";
    var pending = false;
    var submitButton = form.querySelector('button[type="submit"]');
    var originalLabel = submitButton ? submitButton.textContent : "Request My Callback";
    var status = form.querySelector("[data-callback-status]");
    if (!status) {
      status = document.createElement("p");
      status.setAttribute("data-callback-status", "");
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      form.appendChild(status);
    }
    var success = document.getElementById("quote-success");

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (pending) return;
      if (typeof form.reportValidity === "function" && !form.reportValidity()) return;
      pending = true;
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Sending...";
      }
      status.textContent = "Sending your request...";
      var controller = new AbortController();
      var timer = window.setTimeout(function () { controller.abort(); }, 15000);

      try {
        var endpoint = new URL(form.getAttribute("action") || "", window.location.href);
        if (endpoint.origin !== window.location.origin || endpoint.pathname !== "/.netlify/functions/submit-callback") {
          throw new Error("Invalid callback destination");
        }
        var payload = Object.fromEntries(new FormData(form).entries());
        try {
          if (window.horizonAttribution) Object.assign(payload, window.horizonAttribution.getFields());
        } catch (_) { /* Attribution must not block a callback request. */ }
        payload.pageUrl = window.location.href;
        var response = await fetch(endpoint.href, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Callback not confirmed");
        var result = await response.json();
        if (!result || result.ok !== true) throw new Error("Callback not confirmed");

        // Update the visitor's result before optional analytics. A blocked or
        // failing pixel must never turn an accepted request into an error.
        if (success) {
          form.style.display = "none";
          success.hidden = false;
          success.style.display = "block";
          success.focus();
        } else {
          status.textContent = "Your callback request was received. The Horizon team will contact you shortly.";
        }
        try {
          if (window.horizonTrack && typeof window.horizonTrack.lead === "function") {
            window.horizonTrack.lead({ form_location: window.location.pathname, service_type: payload.service || "unspecified" });
          } else if (typeof window.gtag === "function") {
            window.gtag("event", "generate_lead", { form_location: window.location.pathname, service_type: payload.service || "unspecified" });
          }
        } catch (_) { /* Tracking must not change the submission result. */ }
        try {
          if (typeof window.fbq === "function") window.fbq("track", "Lead");
        } catch (_) { /* The accepted request remains successful. */ }
      } catch (_) {
        // Keep all entered data and never automatically retry an uncertain
        // request. The upstream may have received it before a timeout.
        status.textContent = "We couldn't confirm your request. Your details are still here. Please call us for help: ";
        var callLink = document.createElement("a");
        callLink.href = "tel:+14014259879";
        callLink.textContent = "Call 401-425-9879";
        status.appendChild(callLink);
      } finally {
        window.clearTimeout(timer);
        pending = false;
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = originalLabel;
        }
      }
    });
  }

  function wireForms() {
    document.querySelectorAll("form[data-horizon-callback]").forEach(wireForm);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wireForms, { once: true });
  else wireForms();
})();
