import type { Config, Context } from "@netlify/edge-functions";

const TOWNS = [
  "barrington",
  "bristol",
  "burrillville",
  "central-falls",
  "charlestown",
  "coventry",
  "cranston",
  "cumberland",
  "east-greenwich",
  "east-providence",
  "exeter",
  "foster",
  "glocester",
  "hopkinton",
  "jamestown",
  "johnston",
  "lincoln",
  "little-compton",
  "middletown",
  "narragansett",
  "newport",
  "new-shoreham",
  "north-kingstown",
  "north-providence",
  "north-smithfield",
  "pawtucket",
  "portsmouth",
  "providence",
  "richmond",
  "scituate",
  "smithfield",
  "south-kingstown",
  "tiverton",
  "warren",
  "warwick",
  "westerly",
  "west-greenwich",
  "west-warwick",
  "woonsocket",
] as const;

const TOWN_SET = new Set<string>(TOWNS);

const EXACT: Record<string, string> = {
  "/about-us": "/about/",
  "/about-horizon-hvac": "/about/",
  "/about-mike-cesaroni": "/about/",
  "/contact-us": "/contact/",
  "/contact-horizon-hvac": "/contact/",
  "/contact-2-step": "/contact/",
  "/contactus.html": "/contact/",
  "/schedule-a-service-call": "/contact/",
  "/sitemap.xml": "/sitemap-index.xml",
  "/atom.xml": "/blog/",
  "/feed": "/blog/",
  "/blogs": "/blog/",
  "/furnace-air-handlers": "/services/furnace-replacement/",
  "/furnace-repair": "/services/heating-repair/",
  "/boiler-repair": "/services/boiler-repair-replacement/",
  "/boiler-replacement": "/services/boiler-repair-replacement/",
  "/heat-pump-installation": "/services/heat-pump-installation/",
  "/hvac-installation": "/services/installation/",
  "/hvac-repair": "/services/",
  "/hvac-contractor": "/about/",
  "/hvac-maintenance": "/horizon-comfort-club/",
  "/hvac-maintenance-plans-rhode-island": "/horizon-comfort-club/",
  "/service-plans": "/horizon-comfort-club/",
  "/service-plans-": "/horizon-comfort-club/",
  "/hvac-financing": "/financing/",
  "/commercial-hvac": "/services/",
  "/commercial-hvac-maintenance-ri": "/services/",
  "/employment-opportunities": "/careers/",
  "/employement-opportunities": "/careers/",
  "/reviews": "/about/",
  "/real-stories-rhode-island-customers": "/about/",
  "/galleries": "/",
  "/gallery-all": "/",
  "/gallery-hvac-work": "/",
  "/home.html": "/",
  "/index": "/",
  "/products.html": "/services/",
  "/projects.html": "/",
  "/energysavingideas.html": "/blog/",
  "/residentialserviceinstallation.html": "/services/installation/",
  "/service-boiler-and-heat-pump-replacement": "/services/heat-pump-installation/",
  "/service-commercial-hvac-services": "/services/",
  "/service-hvac-installation": "/services/installation/",
  "/service-hvac-maintenance": "/horizon-comfort-club/",
  "/service-hvac-repair": "/services/heating-repair/",
  "/ac-repair-vs-replace-rhode-island": "/blog/repair-or-replace-15-year-old-ac/",
  "/boiler-repair-vs-replace-rhode-island": "/services/boiler-repair-replacement/",
  "/heat-pump-vs-furnace-rhode-island": "/rhode-island-heat-pump-rebates/",
  "/heat-pump-installation-cost-rhode-island": "/services/heat-pump-installation/",
  "/rhode-island-heat-pump-rebate-math-2026": "/rhode-island-heat-pump-rebates/",
  "/best-heat-pumps-rhode-island-2026": "/services/heat-pump-installation/",
  "/furnace-maintenance-schedule-rhode-island": "/horizon-comfort-club/",
  "/how-to-choose-rhode-island-hvac-company": "/about/",
  "/hvac-glossary-rhode-island": "/frequently-asked-questions/",
  "/hvac-guides": "/blog/",
  "/signs-your-ac-needs-repair-rhode-island": "/services/ac-repair/",
  "/same-day-ac-repair-rhode-island": "/services/ac-repair/",
  "/water-heater-tank-vs-tankless-rhode-island": "/rhode-island-heat-pump-rebates/",
  "/special-offers": "/",
  "/savings": "/",
  "/deals": "/",
  "/showcases": "/",
  "/success": "/",
  "/store": "/",
  "/terms-of-service": "/privacy-policy/",
};

function normalize(pathname: string) {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname;
}

function townPage(slug: string) {
  return TOWN_SET.has(slug) ? `/service-areas/${slug}/` : "/service-areas/";
}

function mapLegacyPath(pathname: string): string | null {
  const path = normalize(pathname);
  if (EXACT[path]) return EXACT[path];
  if (EXACT[path.toLowerCase()]) return EXACT[path.toLowerCase()];

  if (/^\/blog-\d+$/.test(path) || path.startsWith("/author/") || path.startsWith("/pages/")) {
    return "/blog/";
  }
  if (path.startsWith("/horizon-hvac-vs-")) return "/about/";

  const townHeatPump = path.match(/^\/([a-z0-9-]+)-heat-pump-installation$/);
  if (townHeatPump) return "/services/heat-pump-installation/";

  const installer = path.match(/^\/heat-pump-installer-([a-z0-9-]+)-ri$/);
  if (installer) return "/services/heat-pump-installation/";

  const townAc = path.match(/^\/([a-z0-9-]+)-ac-repair$/);
  if (townAc) return "/services/ac-repair/";

  const townFurnace = path.match(/^\/([a-z0-9-]+)-furnace-replacement$/);
  if (townFurnace) return "/services/furnace-replacement/";

  const townBoiler = path.match(/^\/([a-z0-9-]+)-boiler-repair$/);
  if (townBoiler) return "/services/boiler-repair-replacement/";

  const bestHvac = path.match(/^\/best-hvac-([a-z0-9-]+)-ri$/);
  if (bestHvac) return townPage(bestHvac[1]);

  const hvacTown = path.match(/^\/hvac-([a-z0-9-]+)-ri$/);
  if (hvacTown) return townPage(hvacTown[1]);

  const contractor = path.match(/^\/([a-z0-9-]+)-hvac-contractor$/);
  if (contractor) return townPage(contractor[1]);

  const emergency = path.match(/^\/([a-z0-9-]+)-(summer-ac-emergency|winter-furnace-emergency)$/);
  if (emergency) return "/emergency/";

  const seasonal = path.match(/^\/([a-z0-9-]+)-(fall-hvac-tuneup|spring-ac-prep)$/);
  if (seasonal) return "/horizon-comfort-club/";

  const rebateTown = path.match(/^\/(clean-heat-ri-rebate|central-falls-hvac-rebate)-?([a-z0-9-]*)/);
  if (rebateTown) return "/rhode-island-heat-pump-rebates/";

  return null;
}

function isPreviewHost(hostname: string) {
  return hostname.endsWith(".netlify.app");
}

export default async (request: Request, context: Context) => {
  const url = new URL(request.url);
  const destination = mapLegacyPath(url.pathname);

  if (destination && normalize(destination) !== normalize(url.pathname)) {
    const target = new URL(destination, url.origin);
    target.search = url.search;
    return Response.redirect(target, 301);
  }

  if (!isPreviewHost(url.hostname)) return;

  const response = await context.next();
  const headers = new Headers(response.headers);
  headers.set("X-Robots-Tag", "noindex, nofollow");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};

export const config: Config = {
  path: "/*",
  excludedPath: ["/.netlify/*", "/_astro/*", "/video/*", "/offers/*"],
};
