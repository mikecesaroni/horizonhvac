// Maps the page a form was submitted from into a clean label for GHL, so
// leads arrive pre-categorized instead of GHL having to parse the raw URL.
export function getSourceLabel(pageUrl) {
  try {
    const path = new URL(pageUrl).pathname.replace(/\/+$/, "") || "/";
    if (path === "/free-estimate-email") return "Email Landing Page";
    if (path === "/free-estimate") return "Meta Landing Page";
    if (path === "/black-friday") return "Black Friday Landing Page";
    if (path === "/500-off-new-installs") return "$500 Off New Installs Landing Page";
    if (path === "/repair-landing") return "HVAC Repair Landing Page";
    if (path === "/careers") return "Job Application";
    return "Website";
  } catch {
    return "Website";
  }
}
