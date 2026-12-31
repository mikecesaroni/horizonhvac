// Horizon Heating and Cooling merch catalog.
// Edit prices, sizes, images, and checkout URLs here — the /shop/ page reads this file.
//
// checkoutUrl: Stripe Payment Link that deposits straight into Mike's bank account.
// Leave empty to show "Checkout Coming Soon" instead of a Buy Now button.
// Stripe Payment Links already collect size at checkout, so the shop opens the
// clean URL with no extra query params.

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
  /** Whole dollars. */
  price: number;
  sizes: string[];
  /** Public path to the product mockup. Omit to render the styled placeholder. */
  image?: string;
  imageAlt: string;
  /**
   * Direct checkout URL (Stripe Payment Link, Shopify, or Square).
   * Empty string = no live payment link yet.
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
    price: 110,
    sizes: apparelSizes,
    imageAlt: "Horizon Heavyweight Sweatsuit Set placeholder, hoodie and joggers",
    checkoutUrl: "https://buy.stripe.com/aFabJ06c73nvfIFdafeQM0V",
  },
  {
    id: "sunrise-logo-hoodie",
    name: "Sunrise Logo Hoodie",
    category: "hoodies",
    description:
      "Black pullover hoodie with a small Horizon logo on the chest and the sunrise mark across the back. Heating-season merch.",
    price: 58,
    sizes: apparelSizes,
    image: "/images/shop/sunrise-logo-hoodie.png",
    imageAlt: "Sunrise Logo Hoodie concept mockup, front and back, black",
    checkoutUrl: "https://buy.stripe.com/cNibJ02ZV7DL2VTdafeQM0W",
  },
  {
    id: "pressure-builds-character-hoodie",
    name: "Pressure Builds Character Hoodie",
    category: "hoodies",
    description:
      "Deep green pullover hoodie with a small Horizon logo on the chest and the pressure-gauge print on the back.",
    price: 62,
    sizes: apparelSizes,
    image: "/images/shop/pressure-builds-character-hoodie.png",
    imageAlt: "Pressure Builds Character Hoodie concept mockup, front and back, deep green",
    checkoutUrl: "https://buy.stripe.com/14A28q9oj0bj9khc6beQM0X",
  },
  {
    id: "classic-logo-tee",
    name: "Classic Logo Tee",
    category: "shirts",
    description:
      "The Horizon logo, big and clean. Concept mockup shown in white, Horizon green, and black.",
    price: 28,
    sizes: apparelSizes,
    image: "/images/shop/classic-logo-tee.png",
    imageAlt: "Classic Logo Tee concept mockup in white, Horizon green, and black",
    checkoutUrl: "https://buy.stripe.com/28EeVcbwr5vDaol8TZeQM0Y",
  },
  {
    id: "rhode-island-pride-tee",
    name: "Rhode Island Pride Tee",
    category: "shirts",
    description:
      "Rhode Island outline with a rising sun and the line \"Keeping Rhode Island Comfortable.\" Shown in white and mist.",
    price: 30,
    sizes: apparelSizes,
    image: "/images/shop/rhode-island-pride-tee.png",
    imageAlt: "Rhode Island Pride Tee concept mockup in white and mist",
    checkoutUrl: "https://buy.stripe.com/aFa14m9ojcY5bsp3zFeQM0Z",
  },
  {
    id: "stay-horizon-tee",
    name: "Stay Horizon Tee",
    category: "shirts",
    description:
      "\"Stay Cool. Stay Warm. Stay Horizon.\" Snowflake, flame, and the Horizon sign-off. Shown in black and deep green.",
    price: 28,
    sizes: apparelSizes,
    image: "/images/shop/stay-horizon-tee.png",
    imageAlt: "Stay Horizon Tee concept mockup in black and deep green",
    checkoutUrl: "https://buy.stripe.com/eVq6oG8kf6zH8gd0nteQM10",
  },
  {
    id: "retail-polo",
    name: "Horizon Retail Polo",
    category: "more",
    description:
      "Horizon green or white polo with a small embroidered logo. The retail cousin of the crew polo, without the stripes.",
    price: 48,
    sizes: apparelSizes,
    image: "/images/shop/retail-polo.png",
    imageAlt: "Horizon Retail Polo concept mockup in Horizon green and white",
    checkoutUrl: "https://buy.stripe.com/9B614m7gb4rz7c94DJeQM11",
  },
  {
    id: "logo-beanie",
    name: "Horizon Knit Beanie",
    category: "more",
    description:
      "Cuffed knit beanie with the Horizon logo on the cuff. Shown in deep green and black. One size.",
    price: 26,
    sizes: ["One Size"],
    image: "/images/shop/logo-beanie.png",
    imageAlt: "Horizon Knit Beanie concept mockup in deep green and black",
    checkoutUrl: "https://buy.stripe.com/9B628q43Z5vD3ZX8TZeQM12",
  },
];

/** Format a whole-dollar price for display. */
export function formatShopPrice(price: number): string {
  return `$${price}`;
}

/** Return the clean checkout URL. Stripe Payment Links ignore extra size query params. */
export function checkoutHref(checkoutUrl: string): string {
  return checkoutUrl.trim();
}
