
## Booking links tracking
- External booking buttons (live.cailintraining.com.au) must be real `<a target="_blank">` links using `decorateBookingUrl`, and JS redirects must use `navigateToBooking` from `src/lib/bookingTracking.ts` — so Google's tag can add `_gl` and gclid/gbraid/wbraid/utm params carry through; never use window.open for bookings.

## Standalone RTO workspace
- Keep `/rto-dashboard` outside website navigation, sitemap and prerendering, with scoped theme tokens and validated browser-local sample records; it is a direct-link prototype, not a private operational system or email integration.
