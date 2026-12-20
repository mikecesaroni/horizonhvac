// First known campaign touch for this browser tab. A new explicit campaign
// replaces the whole touch; ordinary navigation never mixes in another click ID.
export const CAMPAIGN_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "gbraid", "wbraid"];
export const ATTRIBUTION_KEYS = [...CAMPAIGN_KEYS, "landingUrl", "referrerHost", "capturedAt", "leadSubmissionId", "marketingSource"];
export const STORAGE_KEY = "horizon.attribution.v1";
const OWN_HOSTS = ["horizoncomfort.com", "www.horizoncomfort.com", "horizonhvacinc.com", "www.horizonhvacinc.com"];

function cleanValue(key, value) {
  if (typeof value !== "string") return "";
  const text = value.trim();
  if (!text || text.length > (key.startsWith("utm_") ? 200 : 512) || /[\u0000-\u001f\u007f<>\ufffd]/.test(text)) return "";
  if (!key.startsWith("utm_") && !/^[A-Za-z0-9._~-]+$/.test(text)) return "";
  return text;
}

export function campaignFields(input) {
  const fields = {};
  for (const key of CAMPAIGN_KEYS) {
    const value = input instanceof URLSearchParams
      ? (input.getAll(key).length === 1 ? input.get(key) : "")
      : input && Object.hasOwn(input, key) ? input[key] : "";
    const cleaned = cleanValue(key, value);
    if (cleaned) fields[key] = cleaned;
  }
  return fields;
}

export function safeLandingUrl(value, allowedOrigins) {
  try {
    if (typeof value !== "string" || value.length > 8192) return "";
    const url = new URL(value);
    if (!/^https?:$/.test(url.protocol) || url.username || url.password || !allowedOrigins.includes(url.origin) || url.pathname.length > 1024) return "";
    const query = new URLSearchParams(campaignFields(url.searchParams)).toString();
    // No fragment, unknown query parameter, email, phone or token is stored.
    return url.origin + url.pathname + (query ? "?" + query : "");
  } catch { return ""; }
}

export function safeReferrerHost(value, ownHost) {
  if (typeof value !== "string") return "";
  const host = value.trim().toLowerCase().replace(/\.$/, "");
  if (!/^[a-z0-9](?:[a-z0-9.-]{0,251}[a-z0-9])?$/.test(host) || host.includes("..") || OWN_HOSTS.includes(host) || host === ownHost) return "";
  return host;
}

export function validCapturedAt(value) {
  if (typeof value !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(value)) return false;
  try { return new Date(value).toISOString() === value; } catch { return false; }
}

export function validSubmissionId(value) {
  return typeof value === "string" && /^hzn_[A-Za-z0-9_-]{16,80}$/.test(value);
}

export function newSubmissionId() {
  try { return "hzn_" + globalThis.crypto.randomUUID(); } catch {
    // An identifier for joining records, never an authentication token.
    return "hzn_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2).padEnd(24, "0");
  }
}

export function marketingSource(fields) {
  if (fields.gclid || fields.gbraid || fields.wbraid) return "Google Ads";
  if (fields.utm_source) return "UTM: " + fields.utm_source + (fields.utm_medium ? " / " + fields.utm_medium : "");
  if (CAMPAIGN_KEYS.some(key => fields[key])) return "Campaign (UTM)";
  if (fields.referrerHost) return "Referral: " + fields.referrerHost;
  return "Direct / unknown";
}

export function createAttributionTracker({ getUrl, getReferrer = () => "", getStorage = () => undefined, now = () => new Date().toISOString() }) {
  let touch;
  let lastStoredSignature;
  let lastObservedUrl;

  function restore(origin, ownHost) {
    try {
      const saved = JSON.parse(getStorage()?.getItem(STORAGE_KEY) || "null");
      if (!saved || saved.version !== 1 || !validCapturedAt(saved.capturedAt)) return;
      const landingUrl = safeLandingUrl(saved.landingUrl, [origin]);
      if (!landingUrl) return;
      const restored = { ...campaignFields(saved), landingUrl, capturedAt: saved.capturedAt };
      const referrerHost = safeReferrerHost(saved.referrerHost, ownHost);
      if (referrerHost) restored.referrerHost = referrerHost;
      return restored;
    } catch { /* Blocked, full or malformed storage must not block forms. */ }
  }

  function refresh() {
    let url;
    try { url = new URL(getUrl()); } catch { return touch || {}; }
    const restored = restore(url.origin, url.hostname);
    if (restored) {
      const signature = JSON.stringify(restored);
      if (signature !== lastStoredSignature) {
        // A page kept in the back/forward cache must see a newer touch captured
        // elsewhere in this tab. A failed write must not restore the unchanged,
        // older stored record over the page's newer in-memory capture.
        if (!touch || lastStoredSignature !== undefined || restored.capturedAt >= touch.capturedAt) touch = restored;
        lastStoredSignature = signature;
      }
    }
    const explicit = campaignFields(url.searchParams);
    const landingUrl = safeLandingUrl(url.href, [url.origin]);
    const hasCampaign = Object.keys(explicit).length > 0;
    const freshCampaign = hasCampaign && landingUrl !== lastObservedUrl;
    lastObservedUrl = landingUrl;
    if (landingUrl && (!touch || freshCampaign)) {
      const sameTouch = touch && touch.landingUrl === landingUrl && JSON.stringify(campaignFields(touch)) === JSON.stringify(explicit);
      if (!sameTouch) {
        let referrerHost = "";
        try { referrerHost = safeReferrerHost(new URL(getReferrer()).hostname, url.hostname); } catch { /* No referrer. */ }
        touch = { ...explicit, landingUrl, capturedAt: now() };
        if (referrerHost) touch.referrerHost = referrerHost;
        try {
          const storage = getStorage();
          if (storage) {
            storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, ...touch }));
            lastStoredSignature = JSON.stringify(touch);
          }
        } catch { /* In-memory capture still works. */ }
      }
    }
    return touch || {};
  }

  refresh();
  return {
    getFields() {
      const fields = { ...refresh() };
      return { ...fields, marketingSource: marketingSource(fields), leadSubmissionId: newSubmissionId() };
    },
  };
}

if (typeof window !== "undefined" && window.document) {
  window.horizonAttribution = createAttributionTracker({
    getUrl: () => window.location.href,
    getReferrer: () => document.referrer,
    getStorage: () => window.sessionStorage,
  });
}
