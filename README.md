# russlaggan.com

Next.js site for russlaggan.com. Run `npm run dev`, `npm run build` and `npm test`.
Environment variable names live in `.env.example`. Real values go in Vercel.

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
