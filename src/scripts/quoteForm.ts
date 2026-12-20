export function wireQuoteForm(form: HTMLFormElement) {
  const submitBtn = form.querySelector('button[type="submit"]') as HTMLButtonElement | null;
  const originalLabel = submitBtn?.textContent ?? "Submit";
  let pending = false;

  const statusEl = document.createElement("p");
  statusEl.setAttribute("data-form-status", "");
  statusEl.setAttribute("role", "status");
  statusEl.setAttribute("aria-live", "polite");
  statusEl.className = "text-sm font-semibold text-center min-h-5";
  form.appendChild(statusEl);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (pending) return;
    pending = true;
    let attribution = {};
    try { attribution = (window as any).horizonAttribution?.getFields() ?? {}; } catch { /* Attribution must not block a lead. */ }
    const payload = {
      ...Object.fromEntries(new FormData(form).entries()),
      ...attribution,
      pageUrl: window.location.href,
    };

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
    }
    statusEl.textContent = "";
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    let accepted = false;

    try {
      const res = await fetch("/.netlify/functions/submit-quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const receipt = await res.json();
      if (!res.ok || receipt?.ok !== true) throw new Error("Request not confirmed");
      accepted = true;

      form.reset();
      statusEl.textContent = "Thanks! We'll be in touch shortly.";
      statusEl.className = "text-sm font-semibold text-center min-h-5 text-white";
    } catch {
      statusEl.textContent = "We couldn't confirm your request. Please call ";
      const callLink = document.createElement("a");
      callLink.href = "tel:+14014259879";
      callLink.textContent = "401-425-9879";
      callLink.className = "underline";
      statusEl.append(callLink, " so we can help.");
      statusEl.className = "text-sm font-semibold text-center min-h-5 text-red-200";
    } finally {
      window.clearTimeout(timeout);
      pending = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    }

    // Analytics failures must never turn an accepted request into an error or
    // encourage a duplicate submission. Neither tracker is needed to submit.
    if (accepted) {
      try { (window as any).fbq?.("track", "Lead"); } catch { /* optional analytics */ }
      const trackingParams = {
        form_location: window.location.pathname,
        service_type: String((payload as Record<string, unknown>).serviceType ?? "unspecified"),
      };
      try {
        if ((window as any).horizonTrack?.lead) {
          (window as any).horizonTrack.lead(trackingParams);
        } else {
          (window as any).gtag?.("event", "generate_lead", trackingParams);
        }
      } catch { /* optional analytics */ }
    }
  });
}
