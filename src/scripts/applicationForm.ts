const MAX_RESUME_BYTES = 8 * 1024 * 1024;

export function wireApplicationForm(form: HTMLFormElement) {
  const success = document.getElementById("application-success");
  const statusEl = form.querySelector("[data-form-status]") as HTMLElement | null;
  const submitBtn = form.querySelector('button[type="submit"]') as HTMLButtonElement | null;
  const originalLabel = submitBtn?.textContent ?? "Submit application";
  const phoneInput = form.querySelector<HTMLInputElement>('input[name="phone"]');
  const fileInput = form.querySelector<HTMLInputElement>('input[name="resume"]');
  const pageUrl = form.querySelector<HTMLInputElement>('input[name="pageUrl"]');
  if (pageUrl) pageUrl.value = window.location.href;

  const showSuccess = () => {
    form.classList.add("hidden");
    success?.classList.remove("hidden");
    success?.focus();
  };

  const setStatus = (message: string, isError: boolean) => {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.className = isError
      ? "min-h-5 text-center text-sm font-semibold text-red-700"
      : "min-h-5 text-center text-sm font-semibold";
  };

  const applyExtraValidity = () => {
    if (phoneInput) {
      const count = phoneInput.value.replace(/\D/g, "").length;
      const bad = phoneInput.value.trim() !== "" && (count < 10 || count > 15);
      phoneInput.setCustomValidity(bad ? "Enter a phone number including the area code." : "");
    }
    if (fileInput) {
      const file = fileInput.files?.[0];
      let message = "";
      if (file && file.size > 0) {
        if (!/\.(pdf|doc|docx)$/i.test(file.name)) message = "Upload a PDF or Word document.";
        else if (file.size > MAX_RESUME_BYTES) message = "Resume must be 8 MB or smaller.";
      }
      fileInput.setCustomValidity(message);
    }
  };

  phoneInput?.addEventListener("input", () => phoneInput.setCustomValidity(""));
  fileInput?.addEventListener("change", () => fileInput.setCustomValidity(""));
  submitBtn?.addEventListener("click", applyExtraValidity);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    applyExtraValidity();
    if (!form.reportValidity()) return;

    const honeypot = form.querySelector<HTMLInputElement>('input[name="bot-field"]');
    if (honeypot?.value.trim()) {
      showSuccess();
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
    }
    setStatus("", false);

    try {
      const body = new FormData(form);
      const resume = body.get("resume");
      if (resume instanceof File && resume.size === 0) body.delete("resume");

      // Multipart, with no Content-Type header, so the browser sets the boundary
      // and Netlify keeps the resume file. Netlify Forms does not accept JSON.
      const response = await fetch("/", { method: "POST", body });
      if (!response.ok) throw new Error("Request failed");
      form.reset();
      showSuccess();
    } catch {
      setStatus("Something went wrong — please call us at 401-425-9879 instead.", true);
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    }
  });
}
