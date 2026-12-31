// Verifiable credentials shown on /credentials.
//
// IMPORTANT: every value here is rendered publicly as a factual claim about the
// business, so only fill in numbers you actually hold and can back up. Anything
// left as null is simply not rendered, the page degrades gracefully rather than
// showing a blank or placeholder credential.
//
// Mike Cesaroni provided the Rhode Island license number 00007430. He did not
// specify CRLB vs mechanical vs another license type, so the public label is
// only "Rhode Island License #00007430".
//
// Other numbers still needed from Mike, if he wants them published:
//   - CRLB registration: set `value` on the CRLB Registration entry below
//   - EPA Section 608 type: set `value` on the EPA entry below
//   - Insurance amounts: set `value` on the liability / workers' comp entries

import { rhodeIslandLicenseDisplay, rhodeIslandLicenseNumber } from "./business";

export type Credential = {
  label: string;
  value: string | null;
  /** Short plain-language explanation of what this credential actually means. */
  note: string;
  /** Official lookup tool where anyone can independently verify the number. */
  verifyUrl?: string;
  verifyLabel?: string;
};

export const credentials: Credential[] = [
  {
    label: "License number",
    value: rhodeIslandLicenseDisplay,
    note:
      "This is the Rhode Island license number Mike Cesaroni provided for Horizon HVAC. Rhode Island licenses individual technicians, so it is fair to ask which licensed person is responsible for your job and to look the number up yourself.",
    verifyUrl: "https://dlt.ri.gov/individuals/professional-regulation",
    verifyLabel: "Verify at dlt.ri.gov",
  },
  {
    label: "CRLB Registration",
    // TODO: paste the Contractors' Registration and Licensing Board number if Mike wants it published separately.
    value: null,
    note:
      "Registration with Rhode Island's Contractors' Registration and Licensing Board, required for residential contracting work in the state.",
    verifyUrl: "https://dbr.ri.gov/divisions/contractors",
    verifyLabel: "Look up at dbr.ri.gov",
  },
  {
    label: "EPA Section 608 Certification",
    // TODO: set to the certification type held (e.g. "Type II" or "Universal").
    value: null,
    note:
      "Federal certification required to purchase and handle refrigerants. Any technician opening a sealed refrigerant system must hold this.",
  },
  {
    label: "Liability Insurance",
    // TODO: e.g. "$2,000,000 general liability, certificate available on request".
    value: null,
    note: "General liability coverage carried on every job, with a certificate available on request.",
  },
  {
    label: "Workers' Compensation",
    value: null,
    note: "Coverage for our technicians, so a job-site injury at your home is never your liability.",
  },
];

export { rhodeIslandLicenseNumber };

// Factory/manufacturer authorizations, e.g. "Mitsubishi Diamond Contractor",
// "Carrier Factory Authorized Dealer", "Daikin Comfort Pro".
export const manufacturerCertifications: { brand: string; level: string; warranty?: string }[] = [];

// Official programs the business participates in. Being on these lists matters
// because they are published, third-party sources that assistants read directly.
export const programs: { name: string; detail: string; url?: string }[] = [
  {
    name: "Clean Heat RI",
    detail:
      "Horizon HVAC LLC is listed on the Clean Heat RI installer finder. We help homeowners apply Clean Heat RI rebates toward qualifying heat pump and ductless installations.",
    url: "https://cleanheatri.com/",
  },
];
