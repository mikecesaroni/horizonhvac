export function wireApplicationForm(form: HTMLFormElement) {
  const success = document.getElementById("application-success");
  const statusEl = form.querySelector("[data-form-status]") as HTMLElement | null;
  const submitBtn = form.querySelector('button[type="submit"]') as HTMLButtonElement | null;
  const originalLabel = submitBtn?.textContent ?? "Submit application";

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

  const phoneInput = form.querySelector<HTMLInputElement>('input[name="phone"]');
  phoneInput?.addEventListener("input", () => phoneInput.setCustomValidity(""));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (phoneInput) {
      const count = phoneInput.value.replace(/\D/g, "").length;
      phoneInput.setCustomValidity(
        phoneInput.value.trim() && (count < 10 || count > 15)
          ? "Enter a phone number including the area code."
          : "",
      );
    }
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const payload = {
      fullName: String(data.get("fullName") || ""),
      phone: String(data.get("phone") || ""),
      email: String(data.get("email") || ""),
      city: String(data.get("city") || ""),
      position: String(data.get("position") || ""),
      yearsExperience: String(data.get("yearsExperience") || ""),
      licenses: String(data.get("licenses") || ""),
      driversLicense: String(data.get("driversLicense") || ""),
      availability: String(data.get("availability") || ""),
      message: String(data.get("message") || ""),
      resumeUrl: String(data.get("resumeUrl") || ""),
      hp_field: String(data.get("hp_field") || ""),
      pageUrl: window.location.href,
    };

    if (payload.hp_field.trim()) {
      showSuccess();
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
    }
    setStatus("", false);

    try {
      const response = await fetch("/.netlify/functions/submit-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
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
