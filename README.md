# russlaggan.com

Next.js site for russlaggan.com. Run `npm run dev`, `npm run build` and `npm test`.
Environment variable names live in `.env.example`. Real values go in Vercel.

## Contact form (`/api/contact`)

A submission is emailed through Resend. `RESEND_API_KEY` is required and is already
set in Vercel Production and Preview. If the key is missing, or Resend does not
accept the message, the response is an error and the dialog says "That did not send.
Try again."

The message goes to the same inboxes as `ops/contact.gs`: `russ@russlaggan.com` and
`brett@brettkmoore.com`. Reply-To is the address the visitor entered, so a reply
goes to them. The sender is `Russ Laggan <russ@send.russlaggan.com>` unless
`EMAIL_FROM` is set. `CONTACT_TO_EMAIL` is an optional comma-separated override of
the inboxes. `CONTACT_WEBHOOK_URL` is no longer read.

The Company field is still a honeypot. A filled honeypot returns success and sends
nothing.

## AI Done post-payment email

When `/api/stripe/webhook` or `/api/stripe-webhook` gets a paid
`checkout.session.completed` or `checkout.session.async_payment_succeeded` for
AI Done, Resend sends two messages: a welcome note to the buyer, and a signup
alert to `russ@russlaggan.com` and `brett@brettkmoore.com`. The sender matches
the contact form (`Russ Laggan <russ@send.russlaggan.com>` unless `EMAIL_FROM`
is set). Reply-To on the buyer note is `russ@russlaggan.com`. A missing key or
a Resend error is logged. The webhook still creates the partnership schedule.

## Webinar registration (`/api/webinar-register`)

Each accepted registration goes to every destination that is configured:

- **SureSend**: `SURESEND_API_KEY` (also enforces the 100-seat cap).
- **Webhook / Google Sheet**: `WEBINAR_WEBHOOK_URL`, optional `WEBINAR_WEBHOOK_SECRET`.
- **GoHighLevel**: `GHL_PRIVATE_INTEGRATION_TOKEN`, optional `GHL_LOCATION_ID`
  (default `sJdwN77dRMcVh5xQgFP0`) and `GHL_API_VERSION` (default `2021-07-28`).

### GoHighLevel sync (`lib/ghl.ts`)

1. `POST /contacts/upsert` creates or updates the contact (name, email, phone, source
   `russlaggan.com webinar`, and the custom fields Webinar Consent Text, Webinar Registration
   Page and Webinar Registered At). It sends no tags, because on an existing contact an upsert
   tag list replaces every tag the contact has.
2. `POST /contacts/{id}/tags` adds the webinar tag. This only adds, so someone who registers
   for both webinars keeps both tags. Adding the tag is what fires the "Tag Added" trigger on
   the reminder workflows.

Tags (HighLevel lowercases them): `webinar dec 14 ai operator registered` and
`webinar dec 14 best known brand registered`.

If the token is missing, GHL is skipped quietly. If GHL fails, the error is logged (status only,
no personal data) and the visitor still sees success as long as another destination saved the
registration. The custom field ids are hard-coded in `lib/ghl.ts` for Russ's sub-account. If
`GHL_LOCATION_ID` points at another sub-account, update those ids.

Do not merge the Resend confirmation-email branch alongside the reminder workflows without
checking first: both would email the registrant.
