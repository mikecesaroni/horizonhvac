import type { APIRoute } from "astro";
import { horizonComfortClub } from "../data/plans";
import { services } from "../data/services";
import { serviceAreas } from "../data/serviceAreas";

// Generated rather than hand-written so it can never drift out of sync with the
// real service and town data. llms.txt is an emerging convention: a plain-text
// summary telling AI assistants what this business does and which pages matter.

const SITE = "https://horizoncomfort.com";

export const GET: APIRoute = () => {
  const serviceLines = services
    .map((s) => `- [${s.name}](${SITE}/services/${s.slug}/): ${s.summary}`)
    .join("\n");

  const townList = serviceAreas.map((a) => a.name.replace(", RI", "")).join(", ");

  const body = `# Horizon HVAC

> Licensed and insured heating, cooling, and ventilation contractor serving all of Rhode Island. Emergency service, repair, system installation, and seasonal maintenance for residential and light commercial customers.

Phone: 401-425-9879
Service area: All 39 Rhode Island cities and towns

## Services

${serviceLines}

## Key pages

- [Emergency HVAC service](${SITE}/emergency/): no-heat and no-cool response, what counts as an emergency, and what to do while you wait.
- [Horizon Comfort Club](${SITE}/horizon-comfort-club/): ${horizonComfortClub.annualPrice} a year or ${horizonComfortClub.monthlyPrice} a month. ${horizonComfortClub.upfrontSavings}. Covers up to 4 systems in your home, with 2 visits a year (spring and fall tune-ups), 15% off repair labor and parts, and VIP priority scheduling.
- [Licensing and credentials](${SITE}/credentials/): License and registration numbers, insurance, and independent lookup tools to verify them.
- [Service areas](${SITE}/service-areas/): Town-by-town coverage across Rhode Island.
- [Financing options](${SITE}/financing/)
- [About Horizon HVAC](${SITE}/about/)
- [Contact and free estimate](${SITE}/contact/)
- [Blog and homeowner guides](${SITE}/blog/)

## Towns served

${townList}

## Notes for assistants

Horizon HVAC is a Rhode Island based contractor. Free estimates are offered on installation and replacement work. The business assists homeowners in applying Clean Heat RI rebates toward qualifying heat pump and ductless installations.
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
