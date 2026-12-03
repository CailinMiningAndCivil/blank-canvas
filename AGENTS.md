
## Booking links tracking
- External booking buttons (live.cailintraining.com.au) must be real `<a target="_blank">` links using `decorateBookingUrl`, and JS redirects must use `navigateToBooking` from `src/lib/bookingTracking.ts` — so Google's tag can add `_gl` and gclid/gbraid/wbraid/utm params carry through; never use window.open for bookings.
