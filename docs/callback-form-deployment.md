# Callback form deployment

This change replaces the four standalone landing-page forms' hidden-iframe submissions with an acknowledged, same-origin request. It is separate from the phone-forwarding fix.

## Destination and optional configuration

The server's default destination is the **exact existing public callback webhook** used by all four previous production forms. It was copied from the production revision before this migration, after verifying the four actions were identical. Moving that destination out of browser HTML does not create or select a new workflow. No new environment variable is required to preserve current routing.

`GHL_CALLBACK_WEBHOOK_URL` is an optional override for an isolated test destination or a separately approved future workflow move. If provided, it must use HTTPS. An invalid nonempty override returns a clear error rather than silently sending to another workflow. An omitted or blank override retains the original callback destination.

The existing `GHL_WEBHOOK_URL` belongs to the main site's quote forms and is never used as a fallback for these standalone forms. Do not change that working configuration as part of this release.

## Fields and acceptance

The new endpoint preserves the legacy `name`, `phone`, `service`, and `page` fields and the upstream form-encoded request format. It also supplies `firstName`, `lastName`, `serviceType`, `pageUrl`, source information, and submission time. A single-word name keeps an empty last name rather than inventing one.

The browser displays success and records lead events only after an HTTP-success response containing `{ "ok": true }`. The endpoint supplies that response only after the existing upstream accepts the request. This is a submission acknowledgement, not proof of a booked appointment, a qualified lead, or a completed CRM workflow.

The main site's quote endpoint and its environment variable remain separate. Its browser handler now requires the same explicit JSON acknowledgement and prevents analytics failures from changing an accepted result into a visible submission error.

## Validation and release

- Run `npm run build` and `node --test netlify/callback.test.js netlify/job-application.test.js`.
- Confirm the server default exactly matches the four form actions in the previous production revision, and the legacy field names and URL-encoded request format remain unchanged.
- Automated request tests must mock the upstream. Preview page and function-method checks must not submit a lead.
- If an end-to-end workflow test is separately authorized, use an isolated test destination through `GHL_CALLBACK_WEBHOOK_URL` in that preview's Functions environment. Confirm field mapping and URL attribution there. Do not send sample customer leads to production or trigger customer notifications during routine verification.
- Confirm accepted requests produce one lead event and failures produce none. Review upstream rejection, timeout, blocked analytics, and a native submission with JavaScript disabled.
- Merge only after review. The production source branch is `rebuild-astro`; its merges trigger Netlify production builds. No additional callback environment setup is needed to retain the existing destination.

## Rollback

Revert only the callback migration commit and redeploy the previous successful version. The independently reviewed phone-forwarding and canonical fixes can remain in place. Do not change Google Ads conversion labels or remove working quote-form configuration as part of rollback.
