// Receives quote-form submissions from the site and forwards them server-side
// to the GoHighLevel inbound webhook. Kept server-side (rather than the browser
// calling GHL directly) so the webhook URL never appears in page source and the
// request isn't subject to the browser's CORS restrictions.
import { getSourceLabel } from "./lib/source.js";
import { leadAttribution, withoutAttribution } from "./lib/attribution.js";

export async function handleQuote(req, { env = process.env, fetchImpl = globalThis.fetch } = {}) {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const webhookUrl = env.GHL_WEBHOOK_URL;
  if (!webhookUrl) {
    return new Response(JSON.stringify({ error: "Server not configured" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  let payload;
  try {
    payload = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request body" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload) || !payload.firstName || !payload.lastName || !payload.phone) {
    return new Response(JSON.stringify({ error: "Missing required fields" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const ghlResponse = await fetchImpl(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...withoutAttribution(payload),
      source: getSourceLabel(payload.pageUrl),
      sourcePage: payload.pageUrl || "unknown",
      submittedAt: new Date().toISOString(),
      ...leadAttribution(payload, payload.pageUrl, req.url),
    }),
  });

  if (!ghlResponse.ok) {
    return new Response(JSON.stringify({ error: "CRM submission failed" }), {
      status: 502,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

export default async (req) => handleQuote(req);
