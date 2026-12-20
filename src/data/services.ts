export type Service = {
  slug: string;
  name: string;
  /** Optional page heading; keeps the service name used by navigation and schema stable. */
  heading?: string;
  summary: string;
  description: string;
  featured?: boolean;
  metaTitle: string;
  metaDescription: string;
  signs: string[];
  whatWeDo: string[];
  faqs: { q: string; a: string }[];
};

export const services: Service[] = [
  {
    slug: "emergency-service",
    name: "HVAC Emergencies",
    summary: "Fast emergency HVAC service.",
    description:
      "Heating or cooling crisis? Horizon HVAC provides true emergency service, showing up promptly with solutions that protect your home and peace of mind.",
    featured: true,
    metaTitle: "Emergency HVAC Repair in Rhode Island | Horizon HVAC",
    metaDescription:
      "No heat in a Rhode Island winter or no AC in a heat wave? Horizon HVAC prioritizes emergency heating and cooling calls across Rhode Island, call 401-425-9879.",
    signs: [
      "No heat during a cold snap, or a furnace that won't turn on at all",
      "Central air that's stopped cooling during a summer heat wave",
      "Burning smells, unusual noises, or visible sparking from your system",
      "A tripped breaker that keeps tripping when your HVAC system runs",
      "Water pooling around your furnace, air handler, or outdoor condenser",
    ],
    whatWeDo: [
      "Prioritize no-heat and no-cool calls ahead of routine work",
      "Diagnose the failure on-site and explain the problem in plain language before any work starts",
      "Carry common parts on the truck to fix most emergencies in a single visit",
      "Provide safe temporary solutions when a full repair requires ordering a part",
    ],
    faqs: [
      {
        q: "What should I do if my heat or AC fails outside business hours?",
        a: "Call 401-425-9879 and leave the details. Emergency calls are prioritized ahead of routine work, and we will tell you honestly how quickly we can get a technician to you rather than leaving you guessing.",
      },
      {
        q: "How fast can a technician get to my home?",
        a: "We prioritize no-heat and no-cool emergencies and dispatch the closest available technician. Same-day service is standard across our Rhode Island service area.",
      },
      {
        q: "What does emergency HVAC service cost?",
        a: "We diagnose the issue and give you an upfront price before any repair begins, so there are never surprise charges.",
      },
    ],
  },
  {
    slug: "heating-repair",
    name: "Heating Repair",
    heading: "Heating & Furnace Repair in Rhode Island",
    summary: "Furnace and heating system repair.",
    description:
      "Furnace blowing cold air, short cycling, or refusing to start? Horizon HVAC diagnoses and repairs gas, oil, and electric heating systems across Rhode Island. We explain the fault and your repair options before work begins.",
    featured: true,
    metaTitle: "Heating & Furnace Repair in Rhode Island | Horizon HVAC",
    metaDescription:
      "No heat, cold air, or a furnace that keeps shutting off? Get heating repairs across Rhode Island with clear options. Call Horizon HVAC at 401-425-9879.",
    signs: [
      "The furnace runs but blows cold or lukewarm air",
      "Short cycling, the system turns on and off repeatedly",
      "Rooms that heat unevenly, or a thermostat that doesn't match the actual temperature",
      "Banging, clicking, or squealing noises from the furnace",
      "A noticeable jump in heating bills with no change in usage",
      "The pilot light or ignitor won't stay lit",
    ],
    whatWeDo: [
      "Full diagnostic on gas, oil, and electric furnaces and heat pumps",
      "Repair or replace ignitors, thermocouples, blower motors, and control boards",
      "Clean and inspect burners, heat exchangers, and ductwork connections",
      "Check for carbon monoxide safety issues on combustion systems",
      "Recommend repair vs. replacement honestly based on your system's age and condition",
    ],
    faqs: [
      {
        q: "Should I repair my old furnace or replace it?",
        a: "It depends on the age and repair cost. As a rule of thumb, if a furnace is past 15 years old and the repair costs more than a third of a new system, replacement usually saves money long-term. We'll give you real numbers for your specific system so you can decide.",
      },
      {
        q: "Why is my furnace making a banging noise when it starts?",
        a: "That's often delayed ignition, gas building up before it lights, which is worth having inspected quickly for safety. It can also be ductwork expanding or a failing blower component.",
      },
      {
        q: "How often should a furnace be serviced?",
        a: "Once a year, ideally before the heating season starts, to catch small issues before they turn into a no-heat emergency in the middle of a Rhode Island winter.",
      },
    ],
  },
  {
    slug: "boiler-repair-replacement",
    name: "Boiler Repair & Replacement",
    summary: "Boiler repair and replacement for Rhode Island homes.",
    description: "Boiler not heating, leaking, or shutting down? Horizon HVAC helps Rhode Island homeowners compare a repair with a replacement sized to the home.",
    metaTitle: "Boiler Repair & Replacement in Rhode Island | Horizon HVAC",
    metaDescription:
      "Boiler not heating, leaking, or shutting down? Compare repair and replacement options for your Rhode Island home. Call Horizon HVAC at 401-425-9879.",
    signs: [],
    whatWeDo: [],
    faqs: [],
  },
  {
    slug: "furnace-replacement",
    name: "Furnace Replacement",
    summary: "Furnace replacement when repair is no longer the better value.",
    description: "Compare furnace replacement options for your Rhode Island home. We check heating needs and ductwork, explain the price, then install and test the new system.",
    metaTitle: "Furnace Replacement & Installation in RI | Horizon HVAC",
    metaDescription:
      "Compare furnace replacement options for your Rhode Island home, with proper sizing, ductwork checks and clear pricing. Call Horizon HVAC at 401-425-9879.",
    signs: [],
    whatWeDo: [],
    faqs: [],
  },
  {
    slug: "ac-repair",
    name: "AC Repair",
    summary: "Fast, reliable air conditioning repair.",
    description:
      "Hot house? Horizon HVAC delivers fast, reliable AC repair to keep your family cool, comfortable, and confident you've chosen the right team.",
    featured: true,
    metaTitle: "Air Conditioning Repair in Rhode Island | Horizon HVAC",
    metaDescription:
      "AC not cooling, leaking, or blowing warm air? Horizon HVAC provides fast, reliable air conditioning repair across Rhode Island with same-day appointments.",
    signs: [
      "The AC runs constantly but never quite cools the house",
      "Warm air blowing from the vents",
      "Ice buildup on the indoor coil or outdoor unit",
      "Water leaking or pooling near the indoor unit",
      "Loud rattling, buzzing, or grinding from the outdoor condenser",
      "Higher humidity indoors even with the AC running",
    ],
    whatWeDo: [
      "Diagnose refrigerant leaks, compressor issues, and electrical faults",
      "Repair or replace capacitors, contactors, fan motors, and coils",
      "Recharge refrigerant to manufacturer spec and pressure-test for leaks",
      "Clean condenser coils and check airflow across the entire system",
      "Test the whole system under load before we leave, not just the failed part",
    ],
    faqs: [
      {
        q: "Why is my AC blowing warm air?",
        a: "Common causes are low refrigerant from a leak, a failing compressor, a dirty condenser coil restricting heat exchange, or a bad capacitor. We diagnose the actual cause rather than guessing.",
      },
      {
        q: "Is it normal for my AC to freeze up?",
        a: "No. Ice on the coil or lines usually means restricted airflow (dirty filter, blocked vents) or low refrigerant. Running a frozen system can damage the compressor, so it's worth shutting it off and calling us.",
      },
      {
        q: "How long does an AC repair visit take?",
        a: "Most repairs are completed in a single visit, often under two hours. If a specialty part needs to be ordered, we'll get your system running safely in the meantime.",
      },
    ],
  },
  {
    slug: "ac-installation",
    name: "AC Installation",
    summary: "Central air and ductless AC installation, sized to the house.",
    description: "Central air and ductless cooling, sized to the house and tested before we leave.",
    metaTitle: "AC Installation in Rhode Island | Horizon HVAC",
    metaDescription:
      "Central air and ductless AC installation for Rhode Island homes, sized properly and installed right. Call Horizon HVAC 401-425-9879.",
    signs: [],
    whatWeDo: [],
    faqs: [],
  },
  {
    slug: "installation",
    name: "System Installation",
    summary: "New HVAC system installation.",
    description: "Full installation of new, energy-efficient heating and cooling systems, done right the first time.",
    metaTitle: "New HVAC System Installation in Rhode Island | Horizon HVAC",
    metaDescription:
      "Replacing an old furnace, AC, or heat pump? Horizon HVAC installs energy-efficient heating & cooling systems sized correctly for your Rhode Island home.",
    signs: [
      "Your system is 15+ years old and repair costs keep climbing",
      "Energy bills have crept up even though usage hasn't changed",
      "Repairs are becoming more frequent",
      "Your home has rooms that are always too hot or too cold",
      "You're renovating, finishing a basement, or adding square footage",
    ],
    whatWeDo: [
      "Perform a proper load calculation instead of just matching the old system's size",
      "Present efficiency and equipment options at different price points, honestly explained",
      "Handle ductwork modifications, electrical, and permitting where required",
      "Test and commission the full system before calling the job done",
      "Walk you through financing options and available rebates",
    ],
    faqs: [
      {
        q: "How do I know what size system I need?",
        a: "We run a load calculation based on your home's square footage, insulation, windows, and layout, not just a guess based on the old unit. An oversized or undersized system wastes energy and wears out faster either way.",
      },
      {
        q: "How long does a full installation take?",
        a: "A straightforward furnace or AC swap is typically done in a day. Jobs involving ductwork changes, heat pump conversions, or electrical upgrades may take longer, which we'll walk through before work starts.",
      },
      {
        q: "Do you offer financing for a new system?",
        a: "Yes, see our Financing page for current options. We'll also flag any Rhode Island or federal energy-efficiency rebates your new system may qualify for.",
      },
    ],
  },
  {
    slug: "heat-pump-installation",
    name: "Heat Pump Installation",
    summary: "Ductless and ducted heat pumps, including Mitsubishi Electric.",
    description: "Ducted and ductless heat pump installation for Rhode Island homes, including Mitsubishi Electric mini-splits. We plan the system around your layout, heating needs and backup heat.",
    metaTitle: "Heat Pump Installation in Rhode Island | Horizon HVAC",
    metaDescription:
      "Ducted and ductless heat pump installation in Rhode Island. Get a system sized for your home and discuss backup heat. Call Horizon HVAC at 401-425-9879.",
    signs: [],
    whatWeDo: [],
    faqs: [],
  },
  {
    slug: "ductless-mini-splits",
    name: "Ductless Mini-Splits",
    heading: "Ductless Mini-Split Installation & Repair in Rhode Island",
    summary: "Ductless mini-split and heat pump installation & repair.",
    description:
      "Need a mini-split installed, repaired, or serviced? Horizon HVAC works on ductless systems across Rhode Island, including systems we did not install. We help you plan single-zone or multi-zone comfort for homes without ductwork.",
    metaTitle: "Ductless Mini-Split Installation & Repair in RI | Horizon HVAC",
    metaDescription:
      "Ductless mini-split installation, repair and service in Rhode Island. Single-zone and multi-zone options for your home. Call Horizon HVAC at 401-425-9879.",
    signs: [
      "You have rooms that never get comfortable no matter what the thermostat says",
      "You're heating or cooling an addition, attic, garage, or sunroom with no ductwork",
      "You're running window units or space heaters to make up the difference",
      "Your home has radiators or baseboard heat and no way to add central air",
      "You want to cut oil or propane use with an efficient electric heat pump",
    ],
    whatWeDo: [
      "Size the system to the actual room, an oversized head short-cycles and never dehumidifies properly",
      "Install single-zone and multi-zone systems, including wall, ceiling cassette, and floor-mounted heads",
      "Repair and service existing mini-splits of any brand, including refrigerant leaks and failed outdoor units",
      "Clean and service indoor heads, which collect mold and dust far faster than homeowners expect",
      "Walk you through Clean Heat RI rebates and available financing before you commit",
    ],
    faqs: [
      {
        q: "Do ductless mini-splits actually heat well in a Rhode Island winter?",
        a: "Modern cold-climate heat pumps produce usable heat well below 0\u00b0F, which covers nearly every Rhode Island winter night. Many homes keep the existing furnace or boiler as backup for the coldest stretches and run the heat pump the rest of the year, which is usually the cheaper way to heat.",
      },
      {
        q: "How many indoor heads do I need?",
        a: "It depends on the layout, not just the square footage. Open-plan spaces can often be covered by one well-placed head, while a home with closed-off rooms needs a head per zone. We size it on site rather than guessing from a floor plan.",
      },
      {
        q: "Can I get a rebate on a mini-split in Rhode Island?",
        a: "Clean Heat RI's expanded program is expected to launch Dec 21, 2026. Clean Heat RI decides who qualifies. If you qualify, the published amounts are: low income (household income below 80% of area median income, pre-approval required) is 100% of the heat pump system and install cost, up to $16,000; moderate income (below 150% of area median income) is 60% up to $16,000 for installs on or after Dec 21, 2026. Heat pump water heaters are $2,500 per unit. The lifetime cap is $18,500 per address. Incentives apply only to the eligible heat pump portion of the job. Some moderate-income Aquidneck Island gas customers and Narragansett tribal members are listed at 100% up to $16,000. See https://cleanheatri.com/expanded-program-incentives/ and https://cleanheatri.com/expanded-program-eligibility/.",
      },
      {
        q: "Are mini-splits noisy?",
        a: "The indoor heads run quieter than a refrigerator at normal speed, and the compressor sits outside. They are noticeably quieter than window units or a forced-air system cycling on and off.",
      },
      {
        q: "Do you service mini-splits you didn't install?",
        a: "Yes. We repair and maintain ductless systems of every brand and age, whether or not Horizon HVAC installed them.",
      },
    ],
  },
  {
    slug: "oil-to-gas-conversion",
    name: "Oil to Gas Conversion",
    summary: "Help deciding whether leaving oil heat makes sense for your house.",
    description: "We help you sort out whether switching from oil heat makes sense, and what the equipment side would involve.",
    metaTitle: "Oil to Gas Conversion in Rhode Island | Horizon HVAC",
    metaDescription:
      "Thinking about switching from oil heat? Horizon HVAC helps Rhode Island homeowners sort out the equipment side. Call 401-425-9879.",
    signs: [],
    whatWeDo: [],
    faqs: [],
  },
];
