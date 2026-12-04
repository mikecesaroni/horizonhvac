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

      // Meta records the conversion here. Google did not: GA4 was seeing the
      // pageview and then nothing, so every form submission was invisible on the
      // Google side while Meta counted it.
      //
      // Both calls are optional. The Meta pixel loads only on the ad landing
      // pages, and the GA4 tag is injected at the hosting layer rather than from
      // this repo, so either can legitimately be absent and neither should throw.
      (window as any).fbq?.("track", "Lead");
      (window as any).gtag?.("event", "generate_lead", {
        form_location: window.location.pathname,
        service_type: (payload as Record<string, unknown>).serviceType ?? "unspecified",
      });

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
