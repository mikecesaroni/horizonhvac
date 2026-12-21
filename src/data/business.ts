// Single source of truth for the real Google Business Profile listing.
//
// Two Google URLs, because they do different things:
//
//   googleReviewsUrl    , opens Horizon's Google profile. Use behind "read our reviews".
//   googleWriteReviewUrl, opens the write-a-review dialog. Use behind "review us".
//
// The profile link is the short Maps CID form. No street address is published:
// Horizon is a service-area business until the move to Lincoln is public.

export const googleReviewsUrl = "https://www.google.com/maps?cid=9035089037936431407";

// Google's short "leave a review" deep link. The /review suffix opens the
// write-a-review dialog directly, so use this only behind a "review us" call to
// action, never behind "read our reviews".
export const googleWriteReviewUrl = "https://g.page/r/CS8ROiycFWN9EAE/review";

// Keep this as a range, not a precise count, so the site does not go stale
// or disagree with Google. Shown on trust badges, the top bar, and landing pages.
export const googleReviewSummary = "300+ 5-star reviews · 4.9★";

export const phoneDisplay = "401-425-9879";
export const phoneTel = "tel:+14014259879";

// Site-wide LocalBusiness / HVACBusiness block. No street address, no priceRange,
// and no review counts (they go stale). TikTok is omitted until Mike sends a URL.
export const businessSchema = {
  "@context": "https://schema.org",
  "@type": "HVACBusiness",
  "@id": "https://horizoncomfort.com/#business",
  name: "Horizon HVAC",
  url: "https://horizoncomfort.com/",
  telephone: "+1-401-425-9879",
  image: "https://horizoncomfort.com/horizon-hvac-og.jpg",
  description:
    "Heating and cooling repair, installation and maintenance for homeowners across all of Rhode Island: furnaces, boilers, heat pumps, ductless mini-splits and central air.",
  areaServed: {
    "@type": "State",
    name: "Rhode Island",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "00:00",
      closes: "23:59",
    },
  ],
  hasMap: googleReviewsUrl,
  sameAs: [
    googleReviewsUrl,
    "https://www.facebook.com/113420158466539",
    "https://www.instagram.com/horizon_hvac/",
    "https://www.yelp.com/biz/horizon-hvac-pawtucket-2",
    "https://www.bbb.org/us/ri/cumberland/profile/heating-and-air-conditioning/horizon-hvac-llc-0021-560192",
    "https://www.thumbtack.com/ri/cumberland/central-air-conditioning-repair/horizon-hvac/service/520705101536469010",
    "https://www.angi.com/companylist/us/ri/cumberland/horizon-hvac-llc-reviews-1.htm",
    "https://nextdoor.com/pages/horizon-hvac-cumberland-ri/",
  ],
};
