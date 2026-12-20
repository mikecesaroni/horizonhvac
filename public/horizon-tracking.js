/*
 * Horizon HVAC: one shared Google tag + conversion tracking file.
 *
 * Loaded on EVERY page:
 *   - Astro pages: BaseLayout.astro <head>
 *   - Static pages in /public (ac-repair, heat-pump, heating-repair, maintenance)
 *
 * All IDs live in CONFIG below. Nothing else in the repo needs editing.
 * AW_ID and the labels are the live Google Ads values. send_to is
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
    // A phone-link click is a secondary diagnostic, not a verified call.
    // Keep this action separate from AW_WEBSITE_CALL_LABEL in Google Ads.
    AW_CALL_LABEL: "c6ZdCJDEycUdEMefzfdB",
    AW_WEBSITE_CALL_LABEL: "qmmqCLWWtModEMefzfdB",
    PHONE_NUMBER: "401-425-9879",

    // GA4 is currently injected by Netlify (Snippet injection), not by this repo.
    // While that is true, leave this at true so GA4 is not loaded twice (double pageviews).
    // If the Netlify snippet is removed, set it to false and this file loads GA4 itself.
    HOST_INJECTS_GA4: true,
  };

  var awOk = /^AW-\d{6,}$/.test(CONFIG.AW_ID);
  var leadOk = awOk && /^[A-Za-z0-9_-]{10,}$/.test(CONFIG.AW_LEAD_LABEL) && CONFIG.AW_LEAD_LABEL.indexOf("REPLACE") !== 0;
  var callOk = awOk && /^[A-Za-z0-9_-]{10,}$/.test(CONFIG.AW_CALL_LABEL) && CONFIG.AW_CALL_LABEL.indexOf("REPLACE") !== 0;
  var websiteCallOk = awOk && /^[A-Za-z0-9_-]{10,}$/.test(CONFIG.AW_WEBSITE_CALL_LABEL);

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

  // Legacy static forms still post through their existing iframe until the
  // callback endpoint is configured. Their migration is a separate change.
  function wireStaticForms() {
    var frame = document.querySelector('iframe[name="ghl_submit"]');
    if (!frame) return;
    var armed = false;
    var svc = "unspecified";
    document.addEventListener("submit", function (e) {
      var f = e.target;
      if (f && f.getAttribute && f.getAttribute("target") === "ghl_submit") {
        armed = true;
        var sel = f.querySelector && f.querySelector('select[name="service"]');
        if (sel && sel.value) svc = sel.value;
      }
    }, true);
    frame.addEventListener("load", function () {
      if (!armed) return;
      armed = false;
      lead({ form_location: location.pathname, service_type: svc });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wireStaticForms);
  else wireStaticForms();

  // Google calls this callback only when it supplies a forwarding number.
  // Updating text alone would leave icon-only and "Call Now" links dialing the
  // untracked number, so update every matching telephone link as well.
  var forwardingNumber = null;
  var phoneLinks = new WeakMap();
  var phoneText = new WeakMap();
  var phoneLabels = new WeakMap();
  var phoneObserver = null;
  var refreshQueued = false;
  var phonePattern = /(^|[^\d])(?:\+?1[\s.-]*)?(?:\(401\)|401)[\s.-]*425[\s.-]*9879(?!\d)/g;
  var excludedPhoneText = "script,style,noscript,textarea,select,template,code,pre,[contenteditable],[data-horizon-phone-ignore]";

  function isBusinessPhone(value) {
    var digits = String(value || "").replace(/\D/g, "");
    return digits === "4014259879" || digits === "14014259879";
  }

  function replacePhoneText(value) {
    return value.replace(phonePattern, function (_, prefix) {
      return prefix + forwardingNumber.formatted;
    });
  }

  function applyForwardingNumber() {
    if (!forwardingNumber || !document.body) return;

    document.querySelectorAll('a[href^="tel:"]').forEach(function (link) {
      if (link.closest(excludedPhoneText)) return;
      var currentHref = link.getAttribute("href");
      if (phoneLinks.get(link) !== currentHref && !isBusinessPhone(currentHref.slice(4))) return;
      var href = "tel:" + forwardingNumber.mobile;
      phoneLinks.set(link, href);
      if (currentHref !== href) link.setAttribute("href", href);
      var label = link.getAttribute("aria-label");
      if (label) {
        var previousLabel = phoneLabels.get(link);
        var originalLabel = previousLabel && previousLabel.rendered === label ? previousLabel.original : label;
        var updatedLabel = replacePhoneText(originalLabel);
        phoneLabels.set(link, { original: originalLabel, rendered: updatedLabel });
        if (label !== updatedLabel) link.setAttribute("aria-label", updatedLabel);
      }
    });

    // Work on text nodes to preserve icons, markup and click handlers. Never
    // change structured data, script contents, form fields or editable text.
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      if (!node.parentElement || node.parentElement.closest(excludedPhoneText)) continue;
      var previous = phoneText.get(node);
      var original = previous && previous.rendered === node.nodeValue ? previous.original : node.nodeValue;
      var rendered = replacePhoneText(original);
      if (rendered !== original || previous) {
        phoneText.set(node, { original: original, rendered: rendered });
        if (node.nodeValue !== rendered) node.nodeValue = rendered;
      }
    }
  }

  function watchPhoneElements() {
    if (!forwardingNumber || !document.body || phoneObserver || typeof MutationObserver === "undefined") return;
    phoneObserver = new MutationObserver(function () {
      if (refreshQueued) return;
      refreshQueued = true;
      window.setTimeout(function () {
        refreshQueued = false;
        applyForwardingNumber();
      }, 0);
    });
    phoneObserver.observe(document.body, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["href"],
    });
  }

  function receiveForwardingNumber(formattedNumber, mobileNumber) {
    var digits = String(mobileNumber || "").replace(/\D/g, "");
    if (!/^\d{10,15}$/.test(digits) || typeof formattedNumber !== "string" || !formattedNumber.trim()) return;
    if (digits.length === 10) digits = "1" + digits;
    forwardingNumber = { formatted: formattedNumber, mobile: "+" + digits };
    applyForwardingNumber();
    watchPhoneElements();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      applyForwardingNumber();
      watchPhoneElements();
    }, { once: true });
  }

  // Google Ads website-call (call from website). Once per page load, after the
  // AW base tag above. Does not add another base tag or the lead snippet, and
  // does not replace the tel-tap conversion (AW_CALL_LABEL).
  if (websiteCallOk && !window.__hzWebsiteCall) {
    window.__hzWebsiteCall = true;
    window.gtag("config", CONFIG.AW_ID + "/" + CONFIG.AW_WEBSITE_CALL_LABEL, {
      phone_conversion_number: CONFIG.PHONE_NUMBER,
      phone_conversion_callback: receiveForwardingNumber,
    });
  }
})();
