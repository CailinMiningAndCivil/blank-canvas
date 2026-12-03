
## Booking links tracking
- External booking buttons (live.cailintraining.com.au) must be real `<a target="_blank">` links using `decorateBookingUrl`, and JS redirects must use `navigateToBooking` from `src/lib/bookingTracking.ts` — so Google's tag can add `_gl` and gclid/gbraid/wbraid/utm params carry through; never use window.open for bookings.

## Standalone RTO workspace
- Keep `/rto-dashboard` outside website navigation, sitemap and prerendering, with scoped theme tokens and validated browser-local sample records; it is a direct-link prototype, not a private operational system; scheduled regulatory GHL reminders are separate from browser-local sample records.
- Load dashboard Sonner notifications only on browser notification calls; its module-level CSS injection is incompatible with the minimal prerender document shim.
- Default the RTO workspace to its scoped dark theme and persist theme choices separately from sample records, so switching themes cannot affect website styling or dashboard data.
- Derive recurring compliance calendar events for each displayed month separately from sample actions; recurrence must not create duplicate stored records or imply that browser-local reminders send emails.
- Run regulatory GHL reminders through the cron-authenticated server function using a dedicated secret, Perth dates and service-only delivery leases; never let public dashboard edits or buttons trigger notifications. GHL must deduplicate event_id on ambiguous delivery retries.
