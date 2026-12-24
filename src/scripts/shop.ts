import { buildCheckoutHref } from "../data/shop";

function selectedSize(card: HTMLElement): string {
  const pressed = card.querySelector<HTMLButtonElement>("[data-size][aria-pressed='true']");
  return pressed?.dataset.size ?? card.dataset.defaultSize ?? "";
}

function syncBuyButton(card: HTMLElement) {
  const button = card.querySelector<HTMLAnchorElement | HTMLButtonElement>("[data-buy]");
  if (!button) return;
  const checkoutUrl = card.dataset.checkoutUrl?.trim() ?? "";
  const size = selectedSize(card);
  if (!checkoutUrl) return;
  if (button instanceof HTMLAnchorElement) {
    button.href = buildCheckoutHref(checkoutUrl, size);
  }
}

function setActiveFilter(filter: string) {
  document.querySelectorAll<HTMLButtonElement>("[data-shop-filter]").forEach((pill) => {
    const active = pill.dataset.shopFilter === filter;
    pill.setAttribute("aria-pressed", String(active));
    pill.classList.toggle("bg-brand-green", active);
    pill.classList.toggle("text-white", active);
    pill.classList.toggle("border-brand-green", active);
    pill.classList.toggle("bg-white", !active);
    pill.classList.toggle("text-brand-ink", !active);
    pill.classList.toggle("border-brand-green/20", !active);
  });

  document.querySelectorAll<HTMLElement>("[data-shop-card]").forEach((card) => {
    const show = filter === "all" || card.dataset.category === filter;
    card.classList.toggle("hidden", !show);
  });
}

export function initShop() {
  const root = document.querySelector("[data-shop]");
  if (!root) return;

  root.querySelectorAll<HTMLButtonElement>("[data-shop-filter]").forEach((pill) => {
    pill.addEventListener("click", () => {
      setActiveFilter(pill.dataset.shopFilter ?? "all");
    });
  });

  root.querySelectorAll<HTMLElement>("[data-shop-card]").forEach((card) => {
    const sizeButtons = card.querySelectorAll<HTMLButtonElement>("[data-size]");
    sizeButtons.forEach((button) => {
      button.addEventListener("click", () => {
        sizeButtons.forEach((other) => {
          const active = other === button;
          other.setAttribute("aria-pressed", String(active));
          other.classList.toggle("bg-brand-green", active);
          other.classList.toggle("text-white", active);
          other.classList.toggle("border-brand-green", active);
          other.classList.toggle("bg-white", !active);
          other.classList.toggle("text-brand-ink", !active);
          other.classList.toggle("border-brand-green/20", !active);
          other.classList.toggle("hover:border-brand-green", !active);
        });
        syncBuyButton(card);
      });
    });
    syncBuyButton(card);
  });
}

initShop();
