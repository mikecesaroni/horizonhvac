# Website lead attribution

This change carries campaign evidence from a visitor's landing page into the existing quote and callback webhooks. It does not create a Housecall Pro integration, import Google conversions, add pixels, or change the existing webhook destinations.

## Capture and persistence

The shared first-party module runs on the main website and four standalone callback pages. It keeps one touch in guarded `sessionStorage`, under `horizon.attribution.v1`:

- The first known campaign/click touch survives navigation to a page without campaign parameters.
- A fresh URL containing valid explicit campaign parameters replaces the entire touch. Old UTMs, click IDs and referrer data are not merged into the new campaign.
- A normal internal visit or a referrer-only visit never overwrites an existing touch.
- Reopening the same tagged landing URL preserves its original capture time.
- Without a campaign, the first page and external referrer host provide limited referral/direct evidence. A later explicit campaign replaces that initial evidence.
- Blocked or full storage does not prevent form submission. Current-page capture still works in memory; an earlier page cannot be reconstructed after navigation if storage is unavailable.

Only allowlisted campaign metadata is stored. The module never reads form inputs. Landing URLs exclude unknown query parameters, credentials and fragments; referrers are reduced to external hostnames. Names, phone numbers, email addresses, street addresses, messages and submission IDs are not put in storage.

## Additional webhook fields

| Field | Meaning |
|---|---|
| `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term` | Valid values from the saved touch, up to 200 characters each |
| `gclid`, `gbraid`, `wbraid` | Available Google click identifiers from that same touch, up to 512 characters each |
| `landingUrl` | Original touch URL, restricted to the site and allowlisted campaign query parameters |
| `referrerHost` | External referrer hostname, if available; no path or query |
| `capturedAt` | Touch capture time in UTC ISO format; server time is used when valid browser evidence is absent |
| `leadSubmissionId` | Unique `hzn_...` identifier for this submission request, separate from a person, booked job or sale |
| `marketingSource` | A derived label kept separate from the existing workflow's `source` field |

Missing UTMs, click identifiers and referrers are omitted. Duplicate, oversized, malformed or invalid values are discarded. The server validates the metadata again and ignores a client-supplied marketing label.

`marketingSource` is `Google Ads` when a Google click identifier is present; otherwise it uses `UTM: source / medium`, `Campaign (UTM)`, `Referral: hostname`, or `Direct / unknown`. A referrer alone is not silently classified as a paid or organic conversion. These are attribution clues, not proof that Google charged for a click or that a lead was qualified.

Both handlers add the metadata to their existing accepted-submission flow. Main quote requests retain JSON and `GHL_WEBHOOK_URL`. Callback requests retain the exact existing callback destination, its optional dedicated override, and URL-encoded `name`, `phone`, `service`, and `page` fields. Existing `source`, `sourcePage`, `submittedAt` and all original form values keep their existing behavior.

If the browser helper is unavailable, the server can retain current-page campaign evidence from the existing `pageUrl` and generates a submission identifier. It cannot recover an earlier landing page that was never persisted. No automatic retries or server-side deduplication are introduced; a manual retry is a new request with a new identifier.

## Remaining GoHighLevel / Housecall Pro mapper step

Receiving these fields is not the same as connecting them to a sale. The existing integration/workflow must be inspected and configured to:

1. Save the fields on the appropriate lead/opportunity record when the webhook arrives. Keep the submission identifier with that opportunity; do not overwrite an older job's source merely because an existing customer sends a new inquiry.
2. Carry the same identifier and campaign evidence into the related Housecall Pro estimate/job record using the supported existing connector, custom fields or another reviewed mapping. Normalize `marketingSource` to the intended HCP lead-source option without changing the legacy workflow filters.
3. Reconcile booked appointments, accepted estimates/sold work, completed jobs and revenue using actual HCP record IDs and states. A submitted form or scheduled estimate is not completed revenue.
4. Test the complete mapping with an explicitly authorized isolated test lead before declaring the attribution chain verified. Routine deployment checks must not notify customers or submit test leads into production.

Phone calls, including LSA/PPL leads, need their own native call/lead identifiers and CRM matching. This website-form change does not establish call attribution or retroactively attribute historical jobs. Google offline conversion uploads are not part of this change.

## Validation and release

- `node --test netlify/attribution.test.js netlify/callback.test.js netlify/job-application.test.js`
- `npm run build`
- Read-only preview checks: attribution module present on main/static pages, callback script cache version updated, both function GET routes reachable without submitting a lead.
- Review lost-query navigation, storage denial/quota, malformed metadata, explicit campaign replacement, referrer-only visits, and both existing payload formats with mocked upstream responses.

This is a separate draft PR against `rebuild-astro`. Do not merge until reviewed. Rolling it back removes only the additional attribution capture/fields and retains the previously deployed form acknowledgements, phone-forwarding fix, redirects and service-page changes.
