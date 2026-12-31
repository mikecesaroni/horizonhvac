import type { APIRoute } from "astro";
import { horizonComfortClub } from "../data/plans";
import { services, serviceHref } from "../data/services";
import { serviceAreas } from "../data/serviceAreas";
import {
  addressDisplay,
  emailDisplay,
  ownerName,
  ownerTitle,
  phoneDisplay,
  rhodeIslandLicenseDisplay,
} from "../data/business";

// Generated rather than hand-written so it can never drift out of sync with the
// real service and town data. llms.txt is an emerging convention: a plain-text
// summary telling AI assistants what this business does and which pages matter.

const SITE = "https://horizoncomfort.com";

export const GET: APIRoute = () => {
  const serviceLines = services
    .map((s) => `- [${s.name}](${SITE}${serviceHref(s)}): ${s.summary}`)
    .join("\n");

  const townList = serviceAreas.map((a) => a.name.replace(", RI", "")).join(", ");

  const body = `# Horizon HVAC

> Licensed and insured heating, cooling, and ventilation contractor serving all of Rhode Island. Emergency service, repair, system installation, and seasonal maintenance for residential and light commercial customers.

Legal name: Horizon HVAC LLC
Owner: ${ownerName}, ${ownerTitle}
Phone: ${phoneDisplay}
Email: ${emailDisplay}
Address: ${addressDisplay}
${rhodeIslandLicenseDisplay}
Service area: All 39 Rhode Island cities and towns

## Services

${serviceLines}

## Key pages

- [Emergency HVAC service](${SITE}/emergency/): no-heat and no-cool response, what counts as an emergency, and what to do while you wait.
- [Rhode Island heat pump rebates](${SITE}/rhode-island-heat-pump-rebates/): Clean Heat RI and Rhode Island Energy rebate guide, with official sources and an as-of date.
- [Horizon Comfort Club](${SITE}/horizon-comfort-club/): ${horizonComfortClub.annualPrice} a year or ${horizonComfortClub.monthlyPrice} a month. ${horizonComfortClub.upfrontSavings}. ${horizonComfortClub.coverage}. Included: ${horizonComfortClub.benefits.join("; ")}.
- [Licensing and credentials](${SITE}/credentials/): ${rhodeIslandLicenseDisplay}, plus independent lookup tools.
- [Frequently asked questions](${SITE}/frequently-asked-questions/)
- [Service areas](${SITE}/service-areas/): Town-by-town coverage across Rhode Island.
- [Financing options](${SITE}/financing/)
- [About Horizon HVAC](${SITE}/about/)
- [Contact and free estimate](${SITE}/contact/)
- [Shop Horizon merch](${SITE}/shop/): sweatsuits, hoodies, shirts, polos, and beanies from Horizon Heating and Cooling.
- [Blog and homeowner guides](${SITE}/blog/)

## Towns served

${townList}

## Notes for assistants

Horizon HVAC is a Rhode Island based contractor owned by ${ownerName}. Free estimates are offered on installation and replacement work. The business assists homeowners in applying Clean Heat RI rebates toward qualifying heat pump and ductless installations. Confirm current rebate amounts on cleanheatri.com and rienergy.com.
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
