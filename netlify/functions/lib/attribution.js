import {
  ATTRIBUTION_KEYS, campaignFields, marketingSource, newSubmissionId,
  safeLandingUrl, safeReferrerHost, validCapturedAt, validSubmissionId,
} from "../../../public/horizon-attribution.js";

// Keep the established payload/source contract. Only the new attribution fields
// are replaced by allowlisted values; arbitrary client labels are not trusted.
export function withoutAttribution(payload) {
  return Object.fromEntries(Object.entries(payload).filter(([key]) => !ATTRIBUTION_KEYS.includes(key)));
}

export function leadAttribution(payload, pageUrl, requestUrl) {
  const origin = new URL(requestUrl).origin;
  const ownHost = new URL(requestUrl).hostname;
  const allowedOrigins = [origin, "https://horizoncomfort.com", "https://www.horizoncomfort.com", "https://horizonhvacinc.com", "https://www.horizonhvacinc.com"];
  let fields = campaignFields(payload);
  let landingUrl = safeLandingUrl(payload.landingUrl, allowedOrigins);
  if (!landingUrl && Object.keys(fields).length === 0) {
    // Native forms or a blocked attribution script retain current-page evidence.
    // Never merge current-page query values into a supplied previous touch.
    const currentUrl = safeLandingUrl(pageUrl, allowedOrigins);
    if (currentUrl) fields = campaignFields(new URL(currentUrl).searchParams);
  }
  landingUrl ||= safeLandingUrl(pageUrl, allowedOrigins);
  const referrerHost = safeReferrerHost(payload.referrerHost, ownHost);
  if (landingUrl) fields.landingUrl = landingUrl;
  if (referrerHost) fields.referrerHost = referrerHost;
  fields.capturedAt = validCapturedAt(payload.capturedAt) ? payload.capturedAt : new Date().toISOString();
  fields.leadSubmissionId = validSubmissionId(payload.leadSubmissionId) ? payload.leadSubmissionId : newSubmissionId();
  fields.marketingSource = marketingSource(fields);
  return fields;
}
