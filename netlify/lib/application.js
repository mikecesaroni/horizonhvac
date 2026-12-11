import { openRoleTitles } from "../../src/data/careers.js";

// GoHighLevel location email for Horizon HVAC. Quote-form leads land in that
// CRM; job applications are emailed here and also forwarded to the same webhook.
export const APPLICATION_INBOX = "mike@horizonhvacinc.com";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function applicationSubject(position, fullName) {
  return `New job application: ${position} - ${fullName}`;
}

export function notifyRecipients(extraEnv = "") {
  const extras = String(extraEnv || "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter((value) => EMAIL_RE.test(value) && value !== APPLICATION_INBOX);
  return [APPLICATION_INBOX, ...new Set(extras)];
}

export function mailerMode(env) {
  if (env.RESEND_API_KEY && env.APPLICATION_FROM_EMAIL) return "resend";
  if (env.SMTP_USER && env.SMTP_PASS) return "smtp";
  return "none";
}

function cleanLine(value, max) {
  return String(value ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function cleanMultiline(value, max) {
  return String(value ?? "")
    .replace(/\r\n/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, max);
}

function digits(value) {
  return String(value ?? "").replace(/\D/g, "");
}

export function inspectSubmission(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { ok: false, error: "Invalid request body" };
  }

  if (cleanLine(payload.hp_field, 200)) {
    return { spam: true };
  }

  const fullName = cleanLine(payload.fullName, 100);
  const phone = cleanLine(payload.phone, 30);
  const email = cleanLine(payload.email, 200).toLowerCase();
  const city = cleanLine(payload.city, 80);
  const position = cleanLine(payload.position, 80);
  const yearsRaw = cleanLine(payload.yearsExperience, 10);
  const licenses = cleanMultiline(payload.licenses, 500);
  const driversLicense = cleanLine(payload.driversLicense, 10);
  const availability = cleanLine(payload.availability, 120);
  const message = cleanMultiline(payload.message, 2000);
  const resumeRaw = cleanLine(payload.resumeUrl, 500);
  const pageUrl = cleanLine(payload.pageUrl, 500);

  const fields = [];
  if (fullName.length < 2 || !/[a-z]/i.test(fullName)) fields.push("fullName");
  const phoneDigits = digits(phone);
  if (phoneDigits.length < 10 || phoneDigits.length > 15) fields.push("phone");
  if (!EMAIL_RE.test(email)) fields.push("email");
  if (city.length < 2 || !/[a-z]/i.test(city)) fields.push("city");
  if (!openRoleTitles.includes(position)) fields.push("position");

  let yearsExperience = "";
  if (yearsRaw) {
    if (!/^\d{1,2}$/.test(yearsRaw) || Number(yearsRaw) > 60) fields.push("yearsExperience");
    else yearsExperience = String(Number(yearsRaw));
  }

  if (driversLicense && driversLicense !== "Yes" && driversLicense !== "No") {
    fields.push("driversLicense");
  }

  let resumeUrl = "";
  if (resumeRaw) {
    try {
      const url = new URL(resumeRaw);
      if (url.protocol !== "http:" && url.protocol !== "https:") fields.push("resumeUrl");
      else resumeUrl = url.toString();
    } catch {
      fields.push("resumeUrl");
    }
  }

  if (fields.length) {
    return { ok: false, error: "Please check the form and try again.", fields };
  }

  const safePageUrl = /^https?:\/\//i.test(pageUrl) ? pageUrl : "";

  return {
    ok: true,
    application: {
      fullName,
      phone,
      email,
      city,
      position,
      yearsExperience,
      licenses,
      driversLicense,
      availability,
      message,
      resumeUrl,
      pageUrl: safePageUrl,
    },
  };
}

function display(value) {
  return value ? value : "Not provided";
}

export function renderApplicationText(application) {
  return [
    "New job application for Horizon HVAC",
    "",
    `Full name: ${application.fullName}`,
    `Phone: ${application.phone}`,
    `Email: ${application.email}`,
    `Town / city: ${application.city}`,
    `Position: ${application.position}`,
    `Years of HVAC experience: ${display(application.yearsExperience)}`,
    `Licenses / certifications: ${display(application.licenses)}`,
    `Valid driver's license: ${display(application.driversLicense)}`,
    `Availability / start date: ${display(application.availability)}`,
    `Resume link: ${display(application.resumeUrl)}`,
    "",
    "About the applicant:",
    display(application.message),
    "",
    `Submitted from: ${display(application.pageUrl)}`,
  ].join("\n");
}

export function splitName(fullName) {
  const parts = fullName.split(" ").filter(Boolean);
  return {
    firstName: parts[0] || fullName,
    lastName: parts.slice(1).join(" ") || "—",
  };
}

export function buildGhlPayload(application, submittedAt) {
  const { firstName, lastName } = splitName(application.fullName);
  return {
    firstName,
    lastName,
    name: application.fullName,
    phone: application.phone,
    email: application.email,
    city: application.city,
    address: application.city,
    serviceType: "Job Application",
    position: application.position,
    formType: "job-application",
    yearsExperience: application.yearsExperience,
    licenses: application.licenses,
    driversLicense: application.driversLicense,
    availability: application.availability,
    message: application.message,
    resumeUrl: application.resumeUrl,
    tags: ["job-application"],
    source: "horizonhvacinc.com",
    sourcePage: application.pageUrl || "https://horizonhvacinc.com/careers",
    submittedAt,
  };
}

export async function handleApplication(payload, env, deps) {
  const inspected = inspectSubmission(payload);
  if (inspected.spam) return { status: 200, body: { ok: true } };
  if (!inspected.ok) {
    return { status: 400, body: { error: inspected.error, fields: inspected.fields } };
  }

  const application = inspected.application;
  const to = notifyRecipients(env.APPLICATION_NOTIFY_EMAILS);
  const subject = applicationSubject(application.position, application.fullName);
  const text = renderApplicationText(application);

  let mailed;
  try {
    mailed = await deps.sendEmail({
      to,
      subject,
      text,
      replyTo: application.email,
      env,
    });
  } catch (error) {
    console.error("Application email threw", error instanceof Error ? error.message : "unknown");
    mailed = { ok: false, reason: "failed" };
  }

  if (!mailed?.ok) {
    const notConfigured = mailed?.reason === "not_configured" || mailerMode(env) === "none";
    return {
      status: notConfigured ? 500 : 502,
      body: { error: notConfigured ? "Server not configured" : "Email failed" },
    };
  }

  try {
    await deps.forwardToGhl?.(buildGhlPayload(application, new Date().toISOString()), env);
  } catch (error) {
    console.error("GHL forward threw", error instanceof Error ? error.message : "unknown");
  }

  return { status: 200, body: { ok: true } };
}
