/*
 * Horizon HVAC: one shared Google tag + conversion tracking file.
 *
 * Loaded on EVERY page:
 *   - Astro pages: BaseLayout.astro <head>
 *   - Static pages in /public (ac-repair, heat-pump, heating-repair, maintenance)
 *
 * All IDs live in CONFIG below. Nothing else in the repo needs editing.
 * AW_ID and the two labels are the live Google Ads values. send_to is
 * AW_ID + "/" + label (the label is only the part after the slash).
 * While a value is still a placeholder, the matching tracking is skipped, so
 * a bad or empty ID never fires and never breaks the page.
 */
(function () {
  "use strict";

  var CONFIG = {
    // Existing GA4 property. Do not change.
    GA4_ID: "G-B6D1EHPWWY",

    // Live Google Ads conversion ID and labels (label = the part after the slash).
    AW_ID: "AW-17699131335",
    AW_LEAD_LABEL: "5UBFCMWmhPscEMefzfdB", // "Submit lead form" -> AW-17699131335/5UBFCMWmhPscEMefzfdB
    AW_CALL_LABEL: "c6ZdCJDEycUdEMefzfdB", // "Calls from website" -> AW-17699131335/c6ZdCJDEycUdEMefzfdB

    // GA4 is currently injected by Netlify (Snippet injection), not by this repo.
    // While that is true, leave this at true so GA4 is not loaded twice (double pageviews).
    // If the Netlify snippet is removed, set it to false and this file loads GA4 itself.
    HOST_INJECTS_GA4: true,
  };

  var awOk = /^AW-\d{6,}$/.test(CONFIG.AW_ID);
  var leadOk = awOk && /^[A-Za-z0-9_-]{10,}$/.test(CONFIG.AW_LEAD_LABEL) && CONFIG.AW_LEAD_LABEL.indexOf("REPLACE") !== 0;
  var callOk = awOk && /^[A-Za-z0-9_-]{10,}$/.test(CONFIG.AW_CALL_LABEL) && CONFIG.AW_CALL_LABEL.indexOf("REPLACE") !== 0;

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
  }

  var loaderId = awOk ? CONFIG.AW_ID : CONFIG.HOST_INJECTS_GA4 ? null : CONFIG.GA4_ID;
  if (loaderId) {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(loaderId);
    document.head.appendChild(s);
    window.gtag("js", new Date());
    if (awOk) window.gtag("config", CONFIG.AW_ID);
    if (!CONFIG.HOST_INJECTS_GA4) window.gtag("config", CONFIG.GA4_ID);
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  var lastLeadAt = 0;

  /** Call after a lead form has been ACCEPTED by the server. Never call on click or page load. */
  function lead(params) {
    var now = Date.now();
    if (now - lastLeadAt < 3000) return; // guard against double calls
    lastLeadAt = now;
    params = params || {};
    window.gtag("event", "generate_lead", {
      form_location: params.form_location || location.pathname,
      service_type: params.service_type || "unspecified",
    });
    if (leadOk) {
      window.gtag("event", "conversion", {
        send_to: CONFIG.AW_ID + "/" + CONFIG.AW_LEAD_LABEL,
        transaction_id: uid(),
      });
    }
  }

  function call(link) {
    window.gtag("event", "click_to_call", {
      link_url: link ? link.href : undefined,
      page_path: location.pathname,
    });
    if (callOk) {
      window.gtag("event", "conversion", {
        send_to: CONFIG.AW_ID + "/" + CONFIG.AW_CALL_LABEL,
      });
    }
  }

  window.horizonTrack = { lead: lead, call: call, config: { awReady: awOk, leadReady: leadOk, callReady: callOk } };

  // Phone-number clicks, site-wide (event delegation covers links added later).
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href^="tel:"]');
    if (a) call(a);
  });

  // Static pages post their form to GoHighLevel through a hidden iframe
  // (form target="ghl_submit"). Count a lead when the iframe finishes loading
  // the webhook response AFTER the visitor submitted, not on page load or click.
  function wireStaticForms() {
    var frame = document.querySelector('iframe[name="ghl_submit"]');
    if (!frame) return;
    var armed = false;
    var svc = "unspecified";
    document.addEventListener(
      "submit",
      function (e) {
        var f = e.target;
        if (f && f.getAttribute && f.getAttribute("target") === "ghl_submit") {
          armed = true;
          var sel = f.querySelector && f.querySelector('select[name="service"]');
          if (sel && sel.value) svc = sel.value;
        }
      },
      true
    );
    frame.addEventListener("load", function () {
      if (!armed) return;
      armed = false;
      lead({ form_location: location.pathname, service_type: svc });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wireStaticForms);
  else wireStaticForms();

  // Google Ads website-call (call from website). Once per page load, after the
  // AW base tag above. Does not add another base tag or the lead snippet, and
  // does not replace the tel-tap conversion (AW_CALL_LABEL).
  if (awOk && !window.__hzWebsiteCall) {
    window.__hzWebsiteCall = true;
    window.gtag("config", "AW-17699131335/qmmqCLWWtModEMefzfdB", {
      phone_conversion_number: "(401) 425-9879",
    });
  }
})();
