import { wireQuoteForm } from "./quoteForm";

function field(form: HTMLFormElement, name: string) {
  return form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | null;
}

function nameParts(fullName: string) {
  return fullName.trim().split(/\s+/).filter(Boolean);
}

/** Split a single full-name field into the first/last names the quote function requires. */
export function wireLandingQuoteForm(
  form: HTMLFormElement,
  buildMessage: (form: HTMLFormElement) => string,
) {
  const fullName = field(form, "fullName") as HTMLInputElement | null;
  const firstName = field(form, "firstName") as HTMLInputElement | null;
  const lastName = field(form, "lastName") as HTMLInputElement | null;
  const message = field(form, "message") as HTMLInputElement | null;

  const validateName = () => {
    if (!fullName) return;
    fullName.setCustomValidity(
      nameParts(fullName.value).length === 1 ? "Please enter your first and last name." : "",
    );
  };

  fullName?.addEventListener("input", validateName);
  fullName?.addEventListener("change", validateName);
  validateName();

  form.addEventListener("submit", () => {
    const [first = "", ...rest] = nameParts(fullName?.value ?? "");
    if (firstName) firstName.value = first;
    if (lastName) lastName.value = rest.join(" ");
    if (message) message.value = buildMessage(form);
  });

  wireQuoteForm(form);

  document.addEventListener("click", (event) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest?.('a[href^="tel:"]')) {
      try {
        (window as any).fbq?.("track", "Contact");
      } catch {
        /* optional analytics */
      }
    }
  });
}
