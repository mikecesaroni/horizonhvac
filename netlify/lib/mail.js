import nodemailer from "nodemailer";
import { mailerMode } from "./application.js";

// Sends the application email. The quote form does not send mail — it only
// posts to GHL_WEBHOOK_URL — so careers needs its own mailer.
//
// Set one of these in Netlify (Site configuration → Environment variables),
// including the Deploy Previews context if you want preview submissions delivered:
//
// Google Workspace SMTP (horizonhvacinc.com mail is hosted at Google):
//   SMTP_HOST=smtp.gmail.com
//   SMTP_PORT=465
//   SMTP_USER=mike@horizonhvacinc.com
//   SMTP_PASS=<Google app password for that mailbox>
//   APPLICATION_FROM_EMAIL=Horizon HVAC <mike@horizonhvacinc.com>   (optional)
//
// Or Resend (the from address must be a verified sender in Resend):
//   RESEND_API_KEY=<resend key>
//   APPLICATION_FROM_EMAIL=Horizon HVAC <notifications@horizonhvacinc.com>
//
// Optional, comma-separated extra inboxes. mike@horizonhvacinc.com is always included.
//   APPLICATION_NOTIFY_EMAILS=office@example.com
//
// If both mailers are set, Resend is used.
export async function sendApplicationEmail({ to, subject, text, replyTo, env }) {
  const mode = mailerMode(env);
  if (mode === "none") {
    console.error(
      "Job application email is not configured. Set SMTP_USER/SMTP_PASS or RESEND_API_KEY and APPLICATION_FROM_EMAIL.",
    );
    return { ok: false, reason: "not_configured" };
  }

  if (mode === "resend") {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.APPLICATION_FROM_EMAIL,
        to,
        reply_to: replyTo,
        subject,
        text,
      }),
    });
    if (!response.ok) {
      const body = await response.text();
      console.error("Resend rejected the application email", response.status, body.slice(0, 400));
      return { ok: false, reason: "failed" };
    }
    return { ok: true };
  }

  const port = Number(env.SMTP_PORT || 465);
  const user = env.SMTP_USER;
  const from = env.APPLICATION_FROM_EMAIL || `Horizon HVAC <${user}>`;
  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: { user, pass: env.SMTP_PASS },
  });

  try {
    await transporter.sendMail({ from, to, replyTo, subject, text });
  } catch (error) {
    console.error("SMTP rejected the application email", error instanceof Error ? error.message : "unknown");
    return { ok: false, reason: "failed" };
  }
  return { ok: true };
}

// Same inbound webhook the quote form uses (netlify/functions/submit-quote.js).
export async function forwardToGhl(payload, env) {
  const webhookUrl = env.GHL_WEBHOOK_URL;
  if (!webhookUrl) {
    console.error("GHL_WEBHOOK_URL is not set; application was emailed but not copied to GoHighLevel.");
    return "skipped";
  }

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    console.error("GoHighLevel webhook rejected the application", response.status);
    return "failed";
  }
  return "forwarded";
}
