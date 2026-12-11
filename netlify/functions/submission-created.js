import { forwardToGhl, handleFormSubmission } from "./lib/job-application.js";

// Netlify invokes this after a Forms submission is stored.
// Job applications are copied to the same GoHighLevel webhook as quote requests.
// The email notification is configured in the Netlify UI:
// Forms → Submission notifications → email to mike@horizoncomfort.com.
export default async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request body" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const result = await handleFormSubmission(body, process.env, { forwardToGhl });
  return new Response(JSON.stringify({ ok: true, forwarded: result.forwarded }), {
    status: result.status,
    headers: { "Content-Type": "application/json" },
  });
};
