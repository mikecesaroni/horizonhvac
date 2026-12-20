import assert from "node:assert/strict";
import test from "node:test";
import { handleCallback, LEGACY_CALLBACK_WEBHOOK_URL } from "./functions/submit-callback.js";

const env = { GHL_CALLBACK_WEBHOOK_URL: "https://callback.example.test/legacy-workflow" };
const data = {
  name: "Alex Morgan Smith",
  phone: "401-555-0100",
  service: "Heating Repair",
  page: "heating-repair.html",
  pageUrl: "https://horizoncomfort.com/heating-repair?utm_source=google",
};
const request = (payload = data) => new Request("https://horizoncomfort.com/.netlify/functions/submit-callback", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload),
});
const forbiddenFetch = async () => { throw new Error("Unexpected upstream request"); };

test("accepted callbacks preserve legacy fields and add compatible name/service aliases", async () => {
  let seen;
  const response = await handleCallback(request(), {
    env,
    fetchImpl: async (url, options) => {
      seen = { url, options, payload: Object.fromEntries(new URLSearchParams(options.body)) };
      return new Response(null, { status: 202 });
    },
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(seen.url, env.GHL_CALLBACK_WEBHOOK_URL);
  assert.equal(seen.options.headers["Content-Type"], "application/x-www-form-urlencoded");
  for (const key of ["name", "phone", "service", "page", "pageUrl"]) assert.equal(seen.payload[key], data[key]);
  assert.equal(seen.payload.firstName, "Alex");
  assert.equal(seen.payload.lastName, "Morgan Smith");
  assert.equal(seen.payload.serviceType, "Heating Repair");
  assert.equal(seen.payload.sourcePage, data.pageUrl);
  assert.equal(seen.options.redirect, "error");
  assert.ok(seen.options.signal instanceof AbortSignal);
});

test("a single-word name is accepted without fabricating a last name", async () => {
  let forwarded;
  const response = await handleCallback(request({ ...data, name: "Alex" }), {
    env,
    fetchImpl: async (_, options) => {
      forwarded = Object.fromEntries(new URLSearchParams(options.body));
      return new Response(null, { status: 200 });
    },
  });
  assert.equal(response.status, 200);
  assert.equal(forwarded.name, "Alex");
  assert.equal(forwarded.firstName, "Alex");
  assert.equal(forwarded.lastName, "");
});

test("native URL-encoded forms receive a readable HTML acknowledgement", async () => {
  let forwarded;
  const form = new Request("https://horizoncomfort.com/.netlify/functions/submit-callback", {
    method: "POST",
    body: new URLSearchParams({ ...data, pageUrl: "" }),
  });
  const response = await handleCallback(form, {
    env,
    fetchImpl: async (_, options) => {
      forwarded = Object.fromEntries(new URLSearchParams(options.body));
      return new Response(null, { status: 204 });
    },
  });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /^text\/html/);
  assert.match(await response.text(), /Your callback request was received/);
  assert.equal(forwarded.page, "heating-repair.html");
  assert.equal(forwarded.pageUrl, "https://horizoncomfort.com/heating-repair");
});

test("missing or blank override preserves the legacy callback route and ignores the quote webhook", async () => {
  for (const override of [undefined, "", "   "]) {
    let seen;
    const response = await handleCallback(request(), {
      env: {
        GHL_CALLBACK_WEBHOOK_URL: override,
        GHL_WEBHOOK_URL: "https://quote.example.test/other-workflow",
      },
      fetchImpl: async (url, options) => {
        seen = { url, payload: Object.fromEntries(new URLSearchParams(options.body)) };
        return new Response(null, { status: 202 });
      },
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
    assert.equal(seen.url, LEGACY_CALLBACK_WEBHOOK_URL);
    for (const key of ["name", "phone", "service", "page"]) assert.equal(seen.payload[key], data[key]);
  }
});

test("an invalid explicit callback override fails without falling back to another destination", async () => {
  for (const override of ["not-a-url", "http://callback.example.test/insecure"]) {
    const response = await handleCallback(request(), {
      env: { GHL_CALLBACK_WEBHOOK_URL: override },
      fetchImpl: forbiddenFetch,
    });
    assert.equal(response.status, 503);
    assert.equal((await response.json()).ok, undefined);
  }
});

test("invalid method and content type are rejected before forwarding", async () => {
  const method = await handleCallback(new Request("https://horizoncomfort.com/"), { env, fetchImpl: forbiddenFetch });
  assert.equal(method.status, 405);
  assert.equal(method.headers.get("allow"), "POST");
  const type = await handleCallback(new Request("https://horizoncomfort.com/", { method: "POST", body: "hello" }), { env, fetchImpl: forbiddenFetch });
  assert.equal(type.status, 415);
});

test("malformed JSON, null, arrays and missing required fields never reach upstream", async () => {
  let calls = 0;
  const fetchImpl = async () => { calls += 1; return new Response(null, { status: 200 }); };
  const malformed = new Request("https://horizoncomfort.com/", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: "{broken",
  });
  assert.equal((await handleCallback(malformed, { env, fetchImpl })).status, 400);
  for (const payload of [null, [], "name", {}, ...["name", "phone", "service", "page"].map((key) => ({ ...data, [key]: "   " })), { ...data, page: "other.html" }]) {
    assert.equal((await handleCallback(request(payload), { env, fetchImpl })).status, 400);
  }
  assert.equal(calls, 0);
});

test("upstream rejection never produces an accepted acknowledgement", async () => {
  const response = await handleCallback(request(), {
    env, fetchImpl: async () => new Response("rejected", { status: 400 }),
  });
  assert.equal(response.status, 502);
  assert.equal((await response.json()).ok, undefined);
});

test("upstream network failure is returned without exposing its message or webhook", async () => {
  const response = await handleCallback(request(), {
    env, fetchImpl: async () => { throw new Error("secret upstream information"); },
  });
  assert.equal(response.status, 502);
  const text = await response.text();
  assert.doesNotMatch(text, /secret|legacy-workflow/);
  assert.match(text, /could not confirm/);
});

test("upstream timeout aborts and returns uncertainty rather than success", async () => {
  let aborted = false;
  const response = await handleCallback(request(), {
    env,
    timeoutMs: 5,
    fetchImpl: (_, { signal }) => new Promise((resolve, reject) => {
      signal.addEventListener("abort", () => { aborted = true; reject(new DOMException("Aborted", "AbortError")); }, { once: true });
    }),
  });
  assert.equal(response.status, 504);
  assert.equal(aborted, true);
  assert.equal((await response.json()).ok, undefined);
});

test("native errors show a phone fallback and no success claim", async () => {
  const form = new Request("https://horizoncomfort.com/.netlify/functions/submit-callback", {
    method: "POST", body: new URLSearchParams(data),
  });
  const response = await handleCallback(form, {
    env: {},
    fetchImpl: async () => new Response("rejected", { status: 400 }),
  });
  assert.equal(response.status, 502);
  const html = await response.text();
  assert.match(html, /tel:\+14014259879/);
  assert.match(html, /couldn't confirm/);
  assert.doesNotMatch(html, /request was received/);
});
