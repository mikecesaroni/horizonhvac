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
}

initShop();
