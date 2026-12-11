import assert from "node:assert/strict";
import test from "node:test";
import { buildGhlPayload, fileUrl, handleFormSubmission } from "./application.js";

const submission = {
  payload: {
    id: "sub-1",
    form_name: "job-application",
    created_at: "2026-12-11T00:00:00.000Z",
    data: {
      "form-name": "job-application",
      "bot-field": "",
      fullName: "TEST - Horizon Bot",
      phone: "401-555-0199",
      email: "Test@Example.com",
      city: "Lincoln",
      position: "Office / Dispatch",
      yearsExperience: "3",
      licenses: "EPA 608",
      driversLicense: "Yes",
      availability: "Immediately",
      message: "This is a test application.",
      resumeUrl: "https://example.com/resume.pdf",
      resume: { url: "https://api.netlify.com/api/v1/submissions/sub-1/resume", filename: "resume.pdf" },
      pageUrl: "https://horizonhvacinc.com/careers/",
    },
  },
};

test("file url reads a Netlify upload object or a string", () => {
  assert.equal(fileUrl({ url: "https://files.example/resume.pdf" }), "https://files.example/resume.pdf");
  assert.equal(fileUrl("https://files.example/resume.pdf"), "https://files.example/resume.pdf");
  assert.equal(fileUrl(""), "");
});

test("GHL payload keeps the application and tags it as a job application", () => {
  const ghl = buildGhlPayload(submission.payload.data, submission.payload.created_at);
  assert.equal(ghl.name, "TEST - Horizon Bot");
  assert.equal(ghl.firstName, "TEST");
  assert.equal(ghl.lastName, "- Horizon Bot");
  assert.equal(ghl.email, "test@example.com");
  assert.equal(ghl.position, "Office / Dispatch");
  assert.equal(ghl.formType, "job-application");
  assert.deepEqual(ghl.tags, ["job-application"]);
  assert.equal(ghl.resumeUrl, "https://example.com/resume.pdf");
  assert.equal(ghl.resumeFile, "https://api.netlify.com/api/v1/submissions/sub-1/resume");
  assert.equal(ghl.serviceType, "Job Application");
});

test("uploaded resume is used when no link was pasted", () => {
  const ghl = buildGhlPayload(
    { ...submission.payload.data, resumeUrl: "", fullName: "Ada Lovelace" },
    "2026-12-11T00:00:00.000Z",
  );
  assert.equal(ghl.resumeUrl, "https://api.netlify.com/api/v1/submissions/sub-1/resume");
  assert.equal(ghl.firstName, "Ada");
  assert.equal(ghl.lastName, "Lovelace");
});

test("forwards only job-application submissions to GoHighLevel", async () => {
  const seen = [];
  const result = await handleFormSubmission(submission, { GHL_WEBHOOK_URL: "https://example.com/hook" }, {
    forwardToGhl: async (payload) => {
      seen.push(payload.formType);
      return "forwarded";
    },
  });
  assert.equal(result.forwarded, true);
  assert.deepEqual(seen, ["job-application"]);

  const other = await handleFormSubmission(
    { payload: { form_name: "quote", data: { fullName: "Ada" } } },
    { GHL_WEBHOOK_URL: "https://example.com/hook" },
    {
      forwardToGhl: async () => {
        seen.push("nope");
        return "forwarded";
      },
    },
  );
  assert.equal(other.reason, "ignored");
  assert.deepEqual(seen, ["job-application"]);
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
    { payload: { form_name: "job-application", data: { "bot-field": "spam", fullName: "Bot" } } },
    { GHL_WEBHOOK_URL: "https://example.com/hook" },
    deps,
  );
  assert.equal(spam.reason, "spam");

  const missing = await handleFormSubmission(submission, {}, deps);
  assert.equal(missing.reason, "no-webhook");
  assert.equal(calls, 0);
});
