import { handleApplication } from "../lib/application.js";
import { forwardToGhl, sendApplicationEmail } from "../lib/mail.js";

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export default async (req) => {
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  let payload;
  try {
    const raw = await req.text();
    if (raw.length > 20_000) return json({ error: "Invalid request body" }, 400);
    payload = JSON.parse(raw);
  } catch {
    return json({ error: "Invalid request body" }, 400);
  }

  const result = await handleApplication(payload, process.env, {
    sendEmail: sendApplicationEmail,
    forwardToGhl,
  });
  return json(result.body, result.status);
};
