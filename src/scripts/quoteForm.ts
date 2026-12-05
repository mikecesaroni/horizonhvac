export function wireQuoteForm(form: HTMLFormElement) {
  const submitBtn = form.querySelector('button[type="submit"]') as HTMLButtonElement | null;
  const originalLabel = submitBtn?.textContent ?? "Submit";

  const statusEl = document.createElement("p");
  statusEl.setAttribute("data-form-status", "");
  statusEl.className = "text-sm font-semibold text-center min-h-5";
  form.appendChild(statusEl);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      ...Object.fromEntries(new FormData(form).entries()),
      pageUrl: window.location.href,
    };

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
    }
    statusEl.textContent = "";

    try {
      const res = await fetch("/.netlify/functions/submit-quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Request failed");

      // Meta records its Lead here. Google (GA4 + Google Ads) is recorded by the shared
      // tracker in public/horizon-tracking.js, only after the server accepted the
      // submission (res.ok above), never on click or page load.
      //
      // Both are optional: the Meta pixel loads only on the ad landing pages, and the
      // tracker may be blocked by an ad blocker, so neither may throw.
      (window as any).fbq?.("track", "Lead");
      const trackingParams = {
        form_location: window.location.pathname,
        service_type: String((payload as Record<string, unknown>).serviceType ?? "unspecified"),
      };
      if ((window as any).horizonTrack?.lead) {
        (window as any).horizonTrack.lead(trackingParams);
      } else {
        (window as any).gtag?.("event", "generate_lead", trackingParams);
      }

      form.reset();
      statusEl.textContent = "Thanks! We'll be in touch shortly.";
      statusEl.className = "text-sm font-semibold text-center min-h-5 text-white";
    } catch {
      statusEl.textContent = "Something went wrong. Please call us at 401-425-9879 instead.";
      statusEl.className = "text-sm font-semibold text-center min-h-5 text-red-200";
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    }
  });
}
