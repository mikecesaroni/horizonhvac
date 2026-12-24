// Horizon Heating and Cooling merch catalog.
// Edit prices, sizes, images, and checkout URLs here — the /shop/ page reads this file.
//
// checkoutUrl: paste a Stripe Payment Link (or Shopify / Square checkout URL) that
// deposits straight into Mike's bank account. Leave empty until the live link exists;
// the shop then shows "Checkout Coming Soon" instead of a broken Buy Now button.
//
// Prices below are STARTER ESTIMATES for Mike to confirm before this goes live.

export type ShopCategoryId = "sweatsuits" | "hoodies" | "shirts" | "more";

export type ShopCategory = {
  id: ShopCategoryId;
  label: string;
};

export type ShopProduct = {
  id: string;
  name: string;
  category: ShopCategoryId;
  description: string;
  /** STARTER ESTIMATE — Mike to confirm before launch. Whole dollars. */
  price: number;
  sizes: string[];
  /** Public path to the product mockup. Omit to render the styled placeholder. */
  image?: string;
  imageAlt: string;
  /**
   * Direct checkout URL (Stripe Payment Link, Shopify, or Square).
   * Empty string = preview mode, no live payment link yet.
   */
  checkoutUrl: string;
};

export const shopCategories: ShopCategory[] = [
  { id: "sweatsuits", label: "Sweatsuits" },
  { id: "hoodies", label: "Hoodies" },
  { id: "shirts", label: "Shirts" },
  { id: "more", label: "Accessories / More" },
];

const apparelSizes = ["S", "M", "L", "XL", "2XL"];

export const shopProducts: ShopProduct[] = [
  {
    id: "heavyweight-sweatsuit",
    name: "Horizon Heavyweight Sweatsuit Set",
    category: "sweatsuits",
    description:
      "Matching hoodie and joggers in Horizon green. A heavyweight set for cold Rhode Island mornings and after-hours comfort.",
    // STARTER ESTIMATE — Mike to confirm before launch.
    price: 110,
    sizes: apparelSizes,
    imageAlt: "Horizon Heavyweight Sweatsuit Set placeholder, hoodie and joggers",
    // Paste the live Stripe / Shopify / Square checkout URL here when ready.
    checkoutUrl: "",
  },
  {
    id: "sunrise-logo-hoodie",
    name: "Sunrise Logo Hoodie",
    category: "hoodies",
    description:
      "Black pullover hoodie with a small Horizon logo on the chest and the sunrise mark across the back. Heating-season merch.",
    // STARTER ESTIMATE — Mike to confirm before launch.
    price: 58,
    sizes: apparelSizes,
    image: "/images/shop/sunrise-logo-hoodie.png",
    imageAlt: "Sunrise Logo Hoodie concept mockup, front and back, black",
    checkoutUrl: "",
  },
  {
    id: "pressure-builds-character-hoodie",
    name: "Pressure Builds Character Hoodie",
    category: "hoodies",
    description:
      "Deep green pullover hoodie with a small Horizon logo on the chest and the pressure-gauge print on the back.",
    // STARTER ESTIMATE — Mike to confirm before launch.
    price: 62,
    sizes: apparelSizes,
    image: "/images/shop/pressure-builds-character-hoodie.png",
    imageAlt: "Pressure Builds Character Hoodie concept mockup, front and back, deep green",
    checkoutUrl: "",
  },
  {
    id: "classic-logo-tee",
    name: "Classic Logo Tee",
    category: "shirts",
    description:
      "The Horizon logo, big and clean. Concept mockup shown in white, Horizon green, and black.",
    // STARTER ESTIMATE — Mike to confirm before launch.
    price: 28,
    sizes: apparelSizes,
    image: "/images/shop/classic-logo-tee.png",
    imageAlt: "Classic Logo Tee concept mockup in white, Horizon green, and black",
    checkoutUrl: "",
  },
  {
    id: "rhode-island-pride-tee",
    name: "Rhode Island Pride Tee",
    category: "shirts",
    description:
      "Rhode Island outline with a rising sun and the line \"Keeping Rhode Island Comfortable.\" Shown in white and mist.",
    // STARTER ESTIMATE — Mike to confirm before launch.
    price: 30,
    sizes: apparelSizes,
    image: "/images/shop/rhode-island-pride-tee.png",
    imageAlt: "Rhode Island Pride Tee concept mockup in white and mist",
    checkoutUrl: "",
  },
  {
    id: "stay-horizon-tee",
    name: "Stay Horizon Tee",
    category: "shirts",
    description:
      "\"Stay Cool. Stay Warm. Stay Horizon.\" Snowflake, flame, and the Horizon sign-off. Shown in black and deep green.",
    // STARTER ESTIMATE — Mike to confirm before launch.
    price: 28,
    sizes: apparelSizes,
    image: "/images/shop/stay-horizon-tee.png",
    imageAlt: "Stay Horizon Tee concept mockup in black and deep green",
    checkoutUrl: "",
  },
  {
    id: "retail-polo",
    name: "Horizon Retail Polo",
    category: "more",
    description:
      "Horizon green or white polo with a small embroidered logo. The retail cousin of the crew polo, without the stripes.",
    // STARTER ESTIMATE — Mike to confirm before launch.
    price: 48,
    sizes: apparelSizes,
    image: "/images/shop/retail-polo.png",
    imageAlt: "Horizon Retail Polo concept mockup in Horizon green and white",
    checkoutUrl: "",
  },
  {
    id: "logo-beanie",
    name: "Horizon Knit Beanie",
    category: "more",
    description:
      "Cuffed knit beanie with the Horizon logo on the cuff. Shown in deep green and black. One size.",
    // STARTER ESTIMATE — Mike to confirm before launch.
    price: 26,
    sizes: ["One Size"],
    image: "/images/shop/logo-beanie.png",
    imageAlt: "Horizon Knit Beanie concept mockup in deep green and black",
    checkoutUrl: "",
  },
];

/** Format a whole-dollar starter price for display. */
export function formatShopPrice(price: number): string {
  return `$${price}`;
}

/**
 * Build the outbound checkout URL. When a Payment Link is live, size is passed
 * as a query param so Stripe / Shopify / Square can pick it up if configured.
 */
export function buildCheckoutHref(checkoutUrl: string, size: string): string {
  const trimmed = checkoutUrl.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    if (size) url.searchParams.set("size", size);
    return url.toString();
  } catch {
    return trimmed;
  }
}
