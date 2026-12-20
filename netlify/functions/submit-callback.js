// Preserve the exact public callback destination used by all four legacy forms.
// An optional dedicated override supports isolated tests or a future workflow move;
// never substitute the unrelated main quote-form webhook.
import { getSourceLabel } from "./lib/source.js";
import { leadAttribution } from "./lib/attribution.js";

export const LEGACY_CALLBACK_WEBHOOK_URL = "https://services.leadconnectorhq.com/hooks/uS1bbLDZy37ILm4TvVf0/webhook-trigger/afbc9abe-a07a-4229-a0c8-86783344de2d";

const CALLBACK_PAGES = {
  "ac-repair.html": "/ac-repair",
  "heating-repair.html": "/heating-repair",
  "heat-pump.html": "/heat-pump",
  "maintenance.html": "/maintenance",
};

function respond(body, status, nativeForm, page) {
  const headers = { "Cache-Control": "no-store" };
  if (!nativeForm) {
    return new Response(JSON.stringify(body), {
      status,
      headers: { ...headers, "Content-Type": "application/json; charset=utf-8" },
    });
  }

  // Native (no-JavaScript) submissions get a readable result, never raw JSON or
  // an empty page. Only fixed text and an allowlisted path enter this HTML.
  const accepted = body.ok === true;
  const title = accepted ? "Your callback request was received" : "We couldn't confirm your request";
  const message = accepted
    ? "The Horizon team will contact you about your request. If you need help sooner, call us."
    : "Please call Horizon for help, or return to the form to review your details. Your request may not have reached our team.";
  const returnPath = Object.hasOwn(CALLBACK_PAGES, page || "") ? CALLBACK_PAGES[page] : "/contact/";
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | Horizon HVAC</title><style>body{font:18px/1.6 system-ui,sans-serif;max-width:40rem;margin:4rem auto;padding:0 1.5rem;color:#17261d}a{color:#006030;font-weight:700}h1{line-height:1.2}</style></head><body><main><h1>${title}</h1><p>${message}</p><p><a href="tel:+14014259879">Call 401-425-9879</a></p><p><a href="${returnPath}#quote">Return to Horizon</a></p></main></body></html>`;
  return new Response(html, {
    status,
    headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
  });
}

export async function handleCallback(req, {
  env = process.env,
  fetchImpl = globalThis.fetch,
  timeoutMs = 8000,
} = {}) {
  if (req.method !== "POST") {
    const response = respond({ error: "Method not allowed" }, 405, false);
    response.headers.set("Allow", "POST");
    return response;
  }

  const contentType = (req.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  const nativeForm = contentType === "application/x-www-form-urlencoded";
  if (contentType !== "application/json" && !nativeForm) {
    return respond({ error: "Unsupported request format" }, 415, false);
  }

  let payload;
  try {
    const text = await req.text();
    if (text.length > 32768) return respond({ error: "Request too large" }, 413, nativeForm);
    payload = nativeForm ? Object.fromEntries(new URLSearchParams(text)) : JSON.parse(text);
  } catch {
    return respond({ error: "Invalid request body" }, 400, nativeForm);
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return respond({ error: "Invalid request body" }, 400, nativeForm);
  }

  const field = (key) => typeof payload[key] === "string" ? payload[key].trim() : "";
  const name = field("name");
  const phone = field("phone");
  const service = field("service");
  const page = field("page");
  if (!name || !phone || !service || !Object.hasOwn(CALLBACK_PAGES, page)) {
    return respond({ error: "Name, phone, service and a valid source page are required" }, 400, nativeForm, page);
  }

  const override = typeof env.GHL_CALLBACK_WEBHOOK_URL === "string" ? env.GHL_CALLBACK_WEBHOOK_URL.trim() : "";
  const webhookUrl = override || LEGACY_CALLBACK_WEBHOOK_URL;
  try {
    if (!webhookUrl || new URL(webhookUrl).protocol !== "https:") throw new Error("Invalid configuration");
  } catch {
    return respond({ error: "Callback service is not configured. Please call 401-425-9879." }, 503, nativeForm, page);
  }

  const [firstName, ...remainingName] = name.split(/\s+/);
  const pageUrl = field("pageUrl") || new URL(CALLBACK_PAGES[page], req.url).href;
  const forwarded = {
    name,
    phone,
    service,
    page,
    firstName,
    lastName: remainingName.join(" "),
    serviceType: service,
    pageUrl,
    source: getSourceLabel(pageUrl),
    sourcePage: pageUrl,
    submittedAt: new Date().toISOString(),
    ...leadAttribution(payload, pageUrl, req.url),
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const upstream = await fetchImpl(webhookUrl, {
      method: "POST",
      // Match the original browser form's encoding so the existing GHL
      // workflow receives the same legacy field names and request shape.
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(forwarded).toString(),
      signal: controller.signal,
      redirect: "error",
    });
    if (!upstream.ok) {
      return respond({ error: "We could not confirm your callback request. Please call 401-425-9879." }, 502, nativeForm, page);
    }
    // HTTP acceptance is the workflow acknowledgement, not proof of a booked job.
    return respond({ ok: true }, 200, nativeForm, page);
  } catch {
    return respond(
      { error: "We could not confirm your callback request. Please call 401-425-9879." },
      controller.signal.aborted ? 504 : 502,
      nativeForm,
      page,
    );
  } finally {
    clearTimeout(timer);
  }
}

export default async (req) => handleCallback(req);
