// Open roles shown on /careers and accepted by the application endpoint.
// Titles are the dropdown values — keep them identical in both places.
export const openRoles = [
  {
    title: "HVAC Service Technician",
    summary: "Diagnose and repair heating and cooling systems.",
  },
  {
    title: "HVAC Installer",
    summary: "Install heating and cooling equipment in homes.",
  },
  {
    title: "Comfort Advisor (Sales)",
    summary: "Meet homeowners and walk them through system options.",
  },
  {
    title: "Apprentice / Helper",
    summary: "Work alongside the crew and learn the trade.",
  },
  {
    title: "Office / Dispatch",
    summary: "Answer phones and help schedule service calls.",
  },
  {
    title: "Other",
    summary: "Tell us the kind of work you're looking for.",
  },
];

export const openRoleTitles = openRoles.map((role) => role.title);
