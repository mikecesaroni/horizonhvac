import assert from "node:assert/strict";
import test from "node:test";
import {
  APPLICATION_INBOX,
  applicationSubject,
  buildGhlPayload,
  handleApplication,
  inspectSubmission,
  mailerMode,
  notifyRecipients,
  renderApplicationText,
} from "./application.js";

const valid = {
  fullName: "Ada Lovelace",
  phone: "(401) 555-0199",
  email: "Ada@Example.com",
  city: "Lincoln",
  position: "HVAC Installer",
  yearsExperience: "8",
  licenses: "RI pipefitter, EPA 608",
  driversLicense: "Yes",
  availability: "Can start in two weeks",
  message: "I have installed heat pumps.",
  resumeUrl: "https://example.com/ada.pdf",
  pageUrl: "https://horizonhvacinc.com/careers",
  hp_field: "",
};

test("subject uses position and name", () => {
  assert.equal(applicationSubject("HVAC Installer", "Ada Lovelace"), "New job application: HVAC Installer - Ada Lovelace");
});

test("mike is always a recipient and extras are deduped", () => {
  assert.deepEqual(notifyRecipients(""), [APPLICATION_INBOX]);
  assert.deepEqual(
    notifyRecipients(" Office@HorizonHVACInc.com , mike@horizonhvacinc.com , not-an-email "),
    [APPLICATION_INBOX, "office@horizonhvacinc.com"],
  );
});

test("mailer mode prefers a complete Resend setup, then SMTP", () => {
  assert.equal(mailerMode({}), "none");
  assert.equal(mailerMode({ RESEND_API_KEY: "k" }), "none");
  assert.equal(mailerMode({ SMTP_USER: "mike@horizonhvacinc.com", SMTP_PASS: "app" }), "smtp");
  assert.equal(
    mailerMode({
      RESEND_API_KEY: "k",
      APPLICATION_FROM_EMAIL: "Horizon HVAC <notifications@horizonhvacinc.com>",
      SMTP_USER: "mike@horizonhvacinc.com",
      SMTP_PASS: "app",
    }),
    "resend",
  );
});

test("accepts a complete application and normalizes email", () => {
  const result = inspectSubmission(valid);
  assert.equal(result.ok, true);
  assert.equal(result.application.email, "ada@example.com");
  assert.equal(result.application.yearsExperience, "8");
  assert.equal(result.application.resumeUrl, "https://example.com/ada.pdf");
});

test("rejects missing required fields and unknown roles", () => {
  const result = inspectSubmission({ ...valid, fullName: " ", position: "CEO", email: "nope" });
  assert.equal(result.ok, false);
  assert.ok(result.fields.includes("fullName"));
  assert.ok(result.fields.includes("position"));
  assert.ok(result.fields.includes("email"));
});

test("optional fields may be blank, and bad resume or years are rejected", () => {
  const blank = inspectSubmission({
    ...valid,
    yearsExperience: "",
    licenses: "",
    driversLicense: "",
    availability: "",
    message: "",
    resumeUrl: "",
  });
  assert.equal(blank.ok, true);
  assert.equal(blank.application.yearsExperience, "");

  assert.ok(inspectSubmission({ ...valid, yearsExperience: "61" }).fields.includes("yearsExperience"));
  assert.ok(inspectSubmission({ ...valid, resumeUrl: "javascript:alert(1)" }).fields.includes("resumeUrl"));
  assert.ok(inspectSubmission({ ...valid, driversLicense: "Maybe" }).fields.includes("driversLicense"));
  assert.ok(inspectSubmission({ ...valid, phone: "555-0199" }).fields.includes("phone"));
});

test("honeypot short-circuits without an error", () => {
  const result = inspectSubmission({ ...valid, hp_field: "https://spam.example" });
  assert.equal(result.spam, true);
});

test("email body and GHL payload keep the application details", () => {
  const { application } = inspectSubmission(valid);
  const text = renderApplicationText(application);
  assert.match(text, /Full name: Ada Lovelace/);
  assert.match(text, /Position: HVAC Installer/);
  assert.match(text, /RI pipefitter, EPA 608/);
  assert.match(text, /https:\/\/example.com\/ada.pdf/);

  const ghl = buildGhlPayload(application, "2026-12-11T00:00:00.000Z");
  assert.equal(ghl.firstName, "Ada");
  assert.equal(ghl.lastName, "Lovelace");
  assert.equal(ghl.serviceType, "Job Application");
  assert.equal(ghl.formType, "job-application");
  assert.equal(ghl.source, "horizonhvacinc.com");
  assert.deepEqual(ghl.tags, ["job-application"]);
  assert.equal(ghl.email, "ada@example.com");
});

test("single-word names still produce a last name for GoHighLevel", () => {
  const { application } = inspectSubmission({ ...valid, fullName: "Madonna" });
  const ghl = buildGhlPayload(application, "2026-12-11T00:00:00.000Z");
  assert.equal(ghl.firstName, "Madonna");
  assert.equal(ghl.lastName, "—");
});

test("handler emails first and only then forwards to GoHighLevel", async () => {
  const calls = [];
  const result = await handleApplication(valid, { SMTP_USER: "mike@horizonhvacinc.com", SMTP_PASS: "app" }, {
    sendEmail: async (message) => {
      calls.push(["email", message.subject, message.to, message.replyTo]);
      return { ok: true };
    },
    forwardToGhl: async (payload) => {
      calls.push(["ghl", payload.position, payload.email]);
      return "forwarded";
    },
  });

  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { ok: true });
  assert.deepEqual(calls[0], [
    "email",
    "New job application: HVAC Installer - Ada Lovelace",
    [APPLICATION_INBOX],
    "ada@example.com",
  ]);
  assert.equal(calls[1][0], "ghl");
});

test("handler does not show success when email is not configured", async () => {
  let forwarded = false;
  const result = await handleApplication(
    valid,
    {},
    {
      sendEmail: async () => ({ ok: false, reason: "not_configured" }),
      forwardToGhl: async () => {
        forwarded = true;
        return "forwarded";
      },
    },
  );
  assert.equal(result.status, 500);
  assert.equal(result.body.error, "Server not configured");
  assert.equal(forwarded, false);
});

test("honeypot does not send email", async () => {
  let sent = false;
  const result = await handleApplication(
    { ...valid, hp_field: "bot" },
    { SMTP_USER: "a", SMTP_PASS: "b" },
    {
      sendEmail: async () => {
        sent = true;
        return { ok: true };
      },
    },
  );
  assert.equal(result.status, 200);
  assert.equal(sent, false);
});

test("strips line breaks from the name used in the subject", () => {
  const result = inspectSubmission({ ...valid, fullName: "Ada\nBcc: spam@example.com" });
  assert.equal(result.application.fullName, "Ada Bcc: spam@example.com");
  assert.equal(
    applicationSubject(result.application.position, result.application.fullName),
    "New job application: HVAC Installer - Ada Bcc: spam@example.com",
  );
  assert.equal(applicationSubject(result.application.position, result.application.fullName).includes("\n"), false);
});
