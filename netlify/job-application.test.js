import assert from "node:assert/strict";
import test from "node:test";
import { buildGhlPayload, handleFormSubmission } from "./functions/lib/job-application.js";

const data = {
  "form-name": "job-application",
  "bot-field": "",
  fullName: "TEST - Horizon Bot",
  phone: "401-000-0000",
  email: "test@example.com",
  city: "Lincoln",
  position: "Other",
  message: "Test submission, please ignore",
  resumeUrl: "",
  resume: { url: "https://api.netlify.com/api/v1/submissions/1/resume", filename: "resume.pdf" },
  pageUrl: "https://deploy-preview.example/careers/",
};

test("job application is labeled for GoHighLevel and keeps the resume file", () => {
  const ghl = buildGhlPayload(data, "2026-12-11T00:00:00.000Z");
  assert.equal(ghl.name, "TEST - Horizon Bot");
  assert.equal(ghl.email, "test@example.com");
  assert.equal(ghl.phone, "401-000-0000");
  assert.equal(ghl.city, "Lincoln");
  assert.equal(ghl.position, "Other");
  assert.equal(ghl.source, "Job Application");
  assert.equal(ghl.resumeUrl, "https://api.netlify.com/api/v1/submissions/1/resume");
  assert.deepEqual(ghl.tags, ["job-application"]);
  assert.equal(ghl.formType, "job-application");
});

test("only job-application submissions are forwarded", async () => {
  const seen = [];
  const deps = {
    forwardToGhl: async (payload) => {
      seen.push(payload.position);
      return "forwarded";
    },
  };
  const ok = await handleFormSubmission(
    { payload: { form_name: "job-application", created_at: "2026-12-11T00:00:00.000Z", data } },
    { GHL_WEBHOOK_URL: "https://example.com/hook" },
    deps,
  );
  assert.equal(ok.forwarded, true);

  const other = await handleFormSubmission(
    { payload: { form_name: "quote", data: { fullName: "Ada" } } },
    { GHL_WEBHOOK_URL: "https://example.com/hook" },
    deps,
  );
  assert.equal(other.reason, "ignored");
  assert.deepEqual(seen, ["Other"]);
});

test("honeypot and a missing webhook do not call GoHighLevel", async () => {
  let calls = 0;
  const deps = {
    forwardToGhl: async () => {
      calls += 1;
      return "forwarded";
    },
  };
  const spam = await handleFormSubmission(
    { payload: { form_name: "job-application", data: { ...data, "bot-field": "spam" } } },
    { GHL_WEBHOOK_URL: "https://example.com/hook" },
    deps,
  );
  assert.equal(spam.reason, "spam");

  const missing = await handleFormSubmission(
    { payload: { form_name: "job-application", data } },
    {},
    deps,
  );
  assert.equal(missing.reason, "no-webhook");
  assert.equal(calls, 0);
});
