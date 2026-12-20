# Callback form deployment

This change replaces the four standalone landing-page forms' hidden-iframe submissions with an acknowledged, same-origin request. It is separate from the phone-forwarding fix and must remain a draft until its destination is configured.

## Required configuration

1. In the connected Netlify site's environment settings, configure **`GHL_CALLBACK_WEBHOOK_URL`** for the **Functions** scope in the intended deployment context.
2. Use the exact existing callback workflow destination from the previous production revision of the standalone forms. Transfer it directly into the secure environment field; do not paste it into chat, documentation, source, or a pull request comment.
3. Verify that the destination is the correct GoHighLevel workflow for these four pages. The existing `GHL_WEBHOOK_URL` belongs to the main site's quote forms and must not be assumed equivalent. The new endpoint deliberately has no fallback to it.
4. If testing a deploy preview, configure an isolated test destination for that context. Do not send sample customer leads to the production workflow or trigger customer notifications during verification.

If this environment variable is missing, the endpoint returns a clear failure and the visitor retains a call option. That is a safe failure, but it is **not a reason to deploy an unconfigured form**.

## Fields and acceptance

The new endpoint preserves the legacy `name`, `phone`, `service`, and `page` fields and the upstream form-encoded request format. It also supplies `firstName`, `lastName`, `serviceType`, `pageUrl`, source information, and submission time. A single-word name keeps an empty last name rather than inventing one.

The browser displays success and records lead events only after an HTTP-success response containing `{ "ok": true }`. The endpoint supplies that response only after the configured upstream accepts the request. This is a submission acknowledgement, not proof of a booked appointment, a qualified lead, or a completed CRM workflow.

The main site's quote endpoint and its environment variable remain separate. Its browser handler now requires the same explicit JSON acknowledgement and prevents analytics failures from changing an accepted result into a visible submission error.

## Validation before release

- Run `npm run build` and `node --test netlify/callback.test.js netlify/job-application.test.js`.
- Confirm that the callback destination and the existing workflow's field mapping are correct.
- On an isolated preview, check successful acknowledgement, an upstream rejection, a timeout, a blocked analytics script, and a native submission with JavaScript disabled.
- Confirm name, phone, selected service, source page, and URL attribution in the isolated destination.
- Verify that accepted requests produce one lead event, while failures produce none.
- Deploy only after these configuration checks are complete. The intended production source branch is `rebuild-astro`; verify the Netlify site's actual production-branch setting before publishing.

## Rollback

Revert only the callback migration commit and redeploy the previous successful version. The independently reviewed phone-forwarding and canonical fixes can remain in place. Do not change Google Ads conversion labels or remove working quote-form configuration as part of rollback.
