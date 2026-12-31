// Single source of truth for Horizon HVAC NAP, contact details, and schema.
//
// Two Google URLs, because they do different things:
//
//   googleReviewsUrl    , opens Horizon's Google profile. Use behind "read our reviews".
//   googleWriteReviewUrl, opens the write-a-review dialog. Use behind "review us".

export const googleReviewsUrl = "https://www.google.com/maps?cid=9035089037936431407";

// Google's short "leave a review" deep link. The /review suffix opens the
// write-a-review dialog directly, so use this only behind a "review us" call to
// action, never behind "read our reviews".
export const googleWriteReviewUrl = "https://g.page/r/CS8ROiycFWN9EAE/review";

// Keep this as a range, not a precise count, so the site does not go stale
// or disagree with Google. Shown on trust badges, the top bar, and landing pages.
export const googleReviewSummary = "300+ 5-star reviews · 4.9★";

export const businessName = "Horizon HVAC";
export const legalName = "Horizon HVAC LLC";
export const ownerName = "Mike Cesaroni";
export const ownerTitle = "President & Owner";

export const phoneDisplay = "401-425-9879";
export const phoneTel = "tel:+14014259879";
export const emailDisplay = "info@horizoncomfort.com";
export const emailMailto = "mailto:info@horizoncomfort.com";

export const streetAddress = "26 Albion Rd, Unit 201";
export const addressLocality = "Lincoln";
export const addressRegion = "RI";
export const postalCode = "02865";
export const addressCountry = "US";
export const addressDisplay = "26 Albion Rd, Unit 201, Lincoln, RI 02865";

// OpenStreetMap Nominatim result for 26 Albion Road, Lincoln, RI 02865.
export const geoLatitude = 41.9485062;
export const geoLongitude = -71.4652517;

export const rhodeIslandLicenseNumber = "00007430";
export const rhodeIslandLicenseDisplay = `Rhode Island License #${rhodeIslandLicenseNumber}`;

export const siteUrl = "https://horizoncomfort.com";

// Site-wide HVACBusiness block. No Review or AggregateRating markup for our own reviews.
// TikTok, YouTube, and podcast URLs are omitted because none are referenced in this repo.
export const businessSchema = {
  "@context": "https://schema.org",
  "@type": "HVACBusiness",
  "@id": "https://horizoncomfort.com/#business",
  name: businessName,
  legalName,
  url: "https://horizoncomfort.com/",
  telephone: "+1-401-425-9879",
  email: emailDisplay,
  image: "https://horizoncomfort.com/horizon-hvac-og.jpg",
  description:
    "Heating and cooling repair, installation and maintenance for homeowners across all of Rhode Island: furnaces, boilers, heat pumps, ductless mini-splits and central air.",
  address: {
    "@type": "PostalAddress",
    streetAddress,
    addressLocality,
    addressRegion,
    postalCode,
    addressCountry,
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: geoLatitude,
    longitude: geoLongitude,
  },
  areaServed: {
    "@type": "State",
    name: "Rhode Island",
  },
  founder: {
    "@type": "Person",
    "@id": "https://horizoncomfort.com/about/#michael-cesaroni",
    name: ownerName,
    alternateName: "Michael Cesaroni",
    jobTitle: ownerTitle,
  },
  employee: {
    "@type": "Person",
    "@id": "https://horizoncomfort.com/about/#michael-cesaroni",
    name: ownerName,
    jobTitle: ownerTitle,
  },
  hasCredential: {
    "@type": "EducationalOccupationalCredential",
    credentialCategory: "license",
    name: "Rhode Island License",
    identifier: rhodeIslandLicenseNumber,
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
