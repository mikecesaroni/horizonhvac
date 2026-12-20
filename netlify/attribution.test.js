import assert from "node:assert/strict";
import test from "node:test";
import {
  STORAGE_KEY, campaignFields, createAttributionTracker, safeLandingUrl,
  safeReferrerHost, validSubmissionId,
} from "../public/horizon-attribution.js";
import { leadAttribution } from "./functions/lib/attribution.js";
import { handleQuote } from "./functions/submit-quote.js";
import { handleCallback, LEGACY_CALLBACK_WEBHOOK_URL } from "./functions/submit-callback.js";

const capturedAt = "2026-12-20T14:00:00.000Z";
const later = "2026-12-20T14:10:00.000Z";
const origin = "https://horizoncomfort.com";
const paidUrl = origin + "/services/heating-repair/?utm_source=google&utm_medium=cpc&utm_campaign=Winter&gclid=Click_One-123&email=private%40example.test#quote";
function storage(initial) {
  const values = new Map(initial ? [[STORAGE_KEY, initial]] : []);
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}
function tracker(url, saved, referrer = "https://www.google.com/search?q=heating", now = capturedAt) {
  return createAttributionTracker({ getUrl: () => url, getReferrer: () => referrer, getStorage: () => saved, now: () => now });
}
const post = (endpoint, payload) => new Request(origin + "/.netlify/functions/" + endpoint, {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
});

test("campaign attribution survives navigation after query parameters disappear", () => {
  const saved = storage();
  const first = tracker(paidUrl, saved).getFields();
  const next = tracker(origin + "/contact/", saved, paidUrl, later).getFields();
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "gclid", "landingUrl", "referrerHost", "capturedAt"]) assert.equal(next[key], first[key], key);
  assert.equal(next.capturedAt, capturedAt);
  assert.equal(next.marketingSource, "Google Ads");
  assert.equal(next.referrerHost, "www.google.com");
  assert.doesNotMatch(next.landingUrl, /email|private|#quote/);
  assert.ok(validSubmissionId(next.leadSubmissionId));
  assert.notEqual(next.leadSubmissionId, first.leadSubmissionId);
  const stored = saved.getItem(STORAGE_KEY);
  assert.doesNotMatch(stored, /leadSubmissionId|marketingSource|email|private/);
});

test("fresh explicit campaigns replace the whole touch without old click IDs or UTMs", () => {
  const saved = storage();
  tracker(paidUrl, saved);
  const fresh = tracker(origin + "/heat-pump?utm_campaign=HeatPump&gbraid=New_Braid-456", saved, origin + "/", later).getFields();
  assert.equal(fresh.gbraid, "New_Braid-456");
  assert.equal(fresh.utm_campaign, "HeatPump");
  assert.equal(fresh.capturedAt, later);
  for (const key of ["gclid", "wbraid", "utm_source", "utm_medium", "referrerHost"]) assert.equal(fresh[key], undefined, key);
  const utmOnly = tracker(origin + "/?utm_source=partner&utm_medium=referral", saved).getFields();
  for (const key of ["gclid", "gbraid", "wbraid", "utm_campaign"]) assert.equal(utmOnly[key], undefined, key);
  assert.equal(utmOnly.marketingSource, "UTM: partner / referral");
});

test("internal and external referrer-only visits never overwrite a known campaign", () => {
  const saved = storage();
  tracker(paidUrl, saved);
  for (const referrer of [origin + "/contact/", "https://www.bing.com/search?q=hvac", "https://horizonhvacinc.com/"]) {
    const fields = tracker(origin + "/services/", saved, referrer, later).getFields();
    assert.equal(fields.gclid, "Click_One-123");
    assert.equal(fields.referrerHost, "www.google.com");
    assert.equal(fields.capturedAt, capturedAt);
  }
});

test("a repeated explicit landing URL retains its original capture time", () => {
  const saved = storage();
  tracker(paidUrl, saved);
  assert.equal(tracker(paidUrl, saved, "", later).getFields().capturedAt, capturedAt);
});

test("back/forward-cached documents use a newer touch without reapplying an old tagged URL", () => {
  const saved = storage();
  const taggedPage = tracker(paidUrl, saved);
  const contactPage = tracker(origin + "/contact/", saved, paidUrl);
  tracker(origin + "/heat-pump?utm_campaign=HeatPump&gbraid=New_Braid-456", saved, origin + "/", later);
  for (const retainedPage of [contactPage, taggedPage]) {
    const fields = retainedPage.getFields();
    assert.equal(fields.utm_campaign, "HeatPump");
    assert.equal(fields.gbraid, "New_Braid-456");
    assert.equal(fields.gclid, undefined);
    assert.equal(fields.capturedAt, later);
  }
});

test("failed writes never replace a fresh in-memory touch with unchanged older storage", () => {
  const saved = storage();
  tracker(paidUrl, saved);
  const full = { getItem: key => saved.getItem(key), setItem: () => { throw new Error("Quota exceeded"); } };
  const current = tracker(origin + "/heat-pump?gbraid=New_Braid-456", full, "", later);
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const fields = current.getFields();
    assert.equal(fields.gbraid, "New_Braid-456");
    assert.equal(fields.gclid, undefined);
    assert.equal(fields.capturedAt, later);
  }
});

test("blocked and full storage preserve current-page capture and never throw", () => {
  for (const getStorage of [
    () => { throw new Error("Storage denied"); },
    () => ({ getItem: () => null, setItem: () => { throw new Error("Quota exceeded"); } }),
  ]) {
    let url = paidUrl;
    const subject = createAttributionTracker({ getUrl: () => url, getStorage, now: () => capturedAt });
    assert.equal(subject.getFields().gclid, "Click_One-123");
    url = origin + "/contact/";
    assert.equal(subject.getFields().gclid, "Click_One-123");
  }
  // A new page with no usable storage cannot reconstruct an earlier campaign.
  assert.equal(tracker(origin + "/contact/", undefined, origin + "/").getFields().gclid, undefined);
});

test("malformed stored records are ignored, and unknown metadata is not restored", () => {
  for (const value of ["{broken", "null", "[]", JSON.stringify({ version: 1, landingUrl: "https://outside.example/", capturedAt }), JSON.stringify({ version: 1, landingUrl: origin, capturedAt: "not a date" })]) {
    assert.equal(tracker(paidUrl, storage(value)).getFields().gclid, "Click_One-123");
  }
  const saved = storage(JSON.stringify({ version: 1, landingUrl: origin + "/", capturedAt, utm_source: "partner", email: "private@example.test", leadSubmissionId: "old", marketingSource: "invented" }));
  const fields = tracker(origin + "/contact/", saved).getFields();
  assert.equal(fields.email, undefined);
  assert.notEqual(fields.leadSubmissionId, "old");
  assert.equal(fields.marketingSource, "UTM: partner");
});

test("malformed or duplicated campaign values cannot overwrite a valid touch", () => {
  const saved = storage();
  tracker(paidUrl, saved);
  for (const query of ["gclid=bad%20id", "utm_source=one&utm_source=two", "utm_source=" + "x".repeat(201), "utm_campaign=bad%0Avalue"]) {
    assert.equal(tracker(origin + "/?" + query, saved).getFields().gclid, "Click_One-123");
  }
  assert.deepEqual(campaignFields({ gclid: [], wbraid: "<script>", utm_source: {}, utm_medium: "cpc", name: "private" }), { utm_medium: "cpc" });
  assert.equal(safeLandingUrl("https://outside.example/?gclid=one", [origin]), "");
  assert.equal(safeLandingUrl("https://user:pass@horizoncomfort.com/", [origin]), "");
  assert.equal(safeReferrerHost("https://google.com/path", "horizoncomfort.com"), "");
  assert.equal(safeReferrerHost("www.horizonhvacinc.com", "horizoncomfort.com"), "");
});

test("server metadata is bounded and separate from the legacy source contract", () => {
  const fields = leadAttribution({
    utm_source: ["invalid"], gclid: "bad id", landingUrl: "https://outside.example/",
    referrerHost: "https://google.com/path", capturedAt: "yesterday", leadSubmissionId: "invalid", marketingSource: "forged",
  }, origin + "/contact/?utm_source=partner&email=private%40example.test", origin + "/.netlify/functions/submit-quote");
  assert.equal(fields.utm_source, "partner");
  assert.equal(fields.gclid, undefined);
  assert.equal(fields.referrerHost, undefined);
  assert.equal(fields.marketingSource, "UTM: partner");
  assert.ok(validSubmissionId(fields.leadSubmissionId));
  assert.doesNotMatch(fields.landingUrl, /email|private/);
});

test("main quotes retain destination, JSON fields and legacy source while forwarding saved attribution", async () => {
  const saved = storage();
  tracker(paidUrl, saved);
  const metadata = tracker(origin + "/free-estimate-email/", saved).getFields();
  const payload = { firstName: "Alex", lastName: "Example", phone: "401-555-0100", serviceType: "Heating Repair", message: "Test fixture only", pageUrl: origin + "/free-estimate-email/", ...metadata };
  let seen;
  const response = await handleQuote(post("submit-quote", payload), {
    env: { GHL_WEBHOOK_URL: "https://quote.example.test/existing" },
    fetchImpl: async (url, options) => { seen = { url, options, data: JSON.parse(options.body) }; return new Response(null, { status: 202 }); },
  });
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(seen.url, "https://quote.example.test/existing");
  assert.equal(seen.options.headers["Content-Type"], "application/json");
  for (const [key, value] of Object.entries(payload)) assert.equal(seen.data[key], value, key);
  assert.equal(seen.data.source, "Email Landing Page");
  assert.equal(seen.data.sourcePage, payload.pageUrl);
  assert.equal(seen.data.marketingSource, "Google Ads");
});

test("callbacks retain the exact route and legacy URL-encoded fields with added attribution", async () => {
  const metadata = tracker(paidUrl, storage()).getFields();
  const payload = { name: "Alex Example", phone: "401-555-0100", service: "Heating Repair", page: "heating-repair.html", pageUrl: origin + "/heating-repair", ...metadata };
  let seen;
  const response = await handleCallback(post("submit-callback", payload), {
    env: {}, fetchImpl: async (url, options) => { seen = { url, options, data: Object.fromEntries(new URLSearchParams(options.body)) }; return new Response(null, { status: 202 }); },
  });
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(seen.url, LEGACY_CALLBACK_WEBHOOK_URL);
  assert.equal(seen.options.headers["Content-Type"], "application/x-www-form-urlencoded");
  for (const [key, value] of Object.entries(payload)) assert.equal(seen.data[key], value, key);
  assert.equal(seen.data.source, "Website");
  assert.equal(seen.data.marketingSource, "Google Ads");
});

test("legacy quotes without the browser helper still submit and retain current-page evidence", async () => {
  let forwarded;
  const response = await handleQuote(post("submit-quote", { firstName: "Alex", lastName: "Example", phone: "401-555-0100", pageUrl: paidUrl }), {
    env: { GHL_WEBHOOK_URL: "https://quote.example.test/existing" },
    fetchImpl: async (_, options) => { forwarded = JSON.parse(options.body); return new Response(null, { status: 200 }); },
  });
  assert.equal(response.status, 200);
  assert.equal(forwarded.source, "Website");
  assert.equal(forwarded.gclid, "Click_One-123");
  assert.ok(validSubmissionId(forwarded.leadSubmissionId));
});

test("malformed new quote fields are removed without changing legacy form values", async () => {
  let forwarded;
  const response = await handleQuote(post("submit-quote", { firstName: "Alex", lastName: "Example", phone: "401-555-0100", pageUrl: origin + "/contact/", gclid: {}, utm_source: [], marketingSource: "forged" }), {
    env: { GHL_WEBHOOK_URL: "https://quote.example.test/existing" },
    fetchImpl: async (_, options) => { forwarded = JSON.parse(options.body); return new Response(null, { status: 200 }); },
  });
  assert.equal(response.status, 200);
  assert.equal(forwarded.firstName, "Alex");
  assert.equal(forwarded.gclid, undefined);
  assert.equal(forwarded.utm_source, undefined);
  assert.equal(forwarded.marketingSource, "Direct / unknown");
});
