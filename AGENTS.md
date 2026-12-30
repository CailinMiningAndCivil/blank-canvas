
## Booking links tracking
- External booking buttons (live.cailintraining.com.au) must be real `<a target="_blank">` links using `decorateBookingUrl`, and JS redirects must use `navigateToBooking` from `src/lib/bookingTracking.ts` — so Google's tag can add `_gl` and gclid/gbraid/wbraid/utm params carry through; never use window.open for bookings.

## Standalone RTO workspace
- Keep `/rto-dashboard` outside website navigation, sitemap and prerendering, behind Cloud sign-in limited to `admin` in `user_roles`; the improvement register lives in `rto_actions` (shared), while feedback log and resource links stay browser-local; scheduled regulatory GHL reminders are separate.
- WhatsApp chat imports go through the admin-checked `rto-whatsapp-parse` function and only suggest entries; nothing is saved until an admin approves, so AI output never writes to the register unreviewed.
- Load dashboard Sonner notifications only on browser notification calls; its module-level CSS injection is incompatible with the minimal prerender document shim.
- Default the RTO workspace to its scoped dark theme and persist theme choices separately from sample records, so switching themes cannot affect website styling or dashboard data.
- Derive recurring compliance calendar events for each displayed month separately from sample actions; recurrence must not create duplicate stored records or imply that browser-local reminders send emails.
- Run regulatory GHL reminders through the cron-authenticated server function using a dedicated secret, Perth dates and service-only delivery leases; never let public dashboard edits or buttons trigger notifications. GHL must deduplicate event_id on ambiguous delivery retries.

## Ad landing pages
- Standalone landing pages (e.g. `/starter-bundle-booking`) render without `Layout`, stay out of navigation and the sitemap, and report events through `src/lib/landingTracking.ts`; an enquiry is recorded only on the thank-you page the GHL form redirects to, never on a submit click, so conversions reflect confirmed submissions.

## SEO metadata
- Page titles, descriptions, canonicals and JSON-LD go through `<SEO>` only (never `document.title`/DOM injection in effects), so the prerendered HTML crawlers read matches the browser; the single business entity lives in `index.html` (`#business`) and page schema references it by `@id`.
- A page that duplicates another keeps its route but sets `canonicalPath` on `<SEO>` and is left out of `scripts/generate-sitemap.ts` and `public/llms.txt`; the sitemap lists canonical URLs only, dated from git history or the post, never the build date.
