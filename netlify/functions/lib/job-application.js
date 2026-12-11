import { getSourceLabel } from "./source.js";

// Netlify Forms stores the application and emails mike@horizoncomfort.com once
// that notification is turned on in Forms → Submission notifications.
// This only copies the stored submission to the existing GHL_WEBHOOK_URL.

function text(value) {
  if (value == null || typeof value === "object") return "";
  return String(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

export function fileUrl(value) {
  if (!value) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "object" && typeof value.url === "string") return value.url.trim();
  return "";
}

export function splitName(fullName) {
  const parts = text(fullName).split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0] || text(fullName),
    lastName: parts.slice(1).join(" ") || "—",
  };
}

export function submissionPayload(body) {
  if (!body || typeof body !== "object") return null;
  return body.payload && typeof body.payload === "object" ? body.payload : body;
}

export function buildGhlPayload(data, submittedAt) {
  const fields = data || {};
  const fullName = text(fields.fullName);
  const { firstName, lastName } = splitName(fullName);
  const link = text(fields.resumeUrl);
  const uploaded = fileUrl(fields.resume);
  const pageUrl = text(fields.pageUrl);

  return {
    firstName,
    lastName,
    name: fullName,
    phone: text(fields.phone),
    email: text(fields.email).toLowerCase(),
    city: text(fields.city),
    address: text(fields.city),
    serviceType: "Job Application",
    position: text(fields.position),
    formType: "job-application",
    yearsExperience: text(fields.yearsExperience),
    licenses: text(fields.licenses),
    driversLicense: text(fields.driversLicense),
    availability: text(fields.availability),
    message: text(fields.message),
    resumeUrl: link || uploaded,
    resumeFile: uploaded,
    tags: ["job-application"],
    source: getSourceLabel(pageUrl),
    sourcePage: /^https?:\/\//i.test(pageUrl) ? pageUrl : "https://horizoncomfort.com/careers/",
    submittedAt,
  };
}

export async function forwardToGhl(payload, env) {
  const response = await fetch(env.GHL_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    console.error("GoHighLevel webhook rejected the job application", response.status);
    return "failed";
  }
  return "forwarded";
}

export async function handleFormSubmission(body, env, deps) {
  const payload = submissionPayload(body);
  const formName = payload?.form_name || payload?.data?.["form-name"] || "";
  if (formName !== "job-application") {
    return { status: 200, forwarded: false, reason: "ignored" };
  }

  const data = payload?.data || {};
  if (text(data["bot-field"])) {
    return { status: 200, forwarded: false, reason: "spam" };
  }

  const ghlBody = buildGhlPayload(data, payload?.created_at || new Date().toISOString());
  if (!env.GHL_WEBHOOK_URL) {
    console.error("GHL_WEBHOOK_URL is not set; Netlify stored the application but it was not copied to GoHighLevel.");
    return { status: 200, forwarded: false, reason: "no-webhook" };
  }

  try {
    const result = await deps.forwardToGhl(ghlBody, env);
    return { status: 200, forwarded: result === "forwarded", reason: result };
  } catch (error) {
    console.error("GHL forward threw", error instanceof Error ? error.message : "unknown");
    return { status: 200, forwarded: false, reason: "failed" };
  }
}
