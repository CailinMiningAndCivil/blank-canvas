/**
 * Per-landing-page analytics events, sent through the tags already loaded in
 * index.html (GA4 / Google Ads gtag and the Meta Pixel). Nothing here loads or
 * reconfigures a tag.
 *
 * - Booking button clicks are reported as clicks only, never as purchases.
 * - An enquiry is reported only from the thank-you page the form redirects to
 *   after a successful submission, once per visit, and only when the visitor
 *   came through the landing page in the same tab.
 */
type Tag = (...args: unknown[]) => void;
type TagWindow = { gtag?: Tag; fbq?: Tag };
type Store = Pick<Storage, "getItem" | "setItem">;

const visitKey = (landing: string) => `cmc_lp_visit:${landing}`;
const sentKey = (landing: string) => `cmc_lp_enquiry_sent:${landing}`;

function tags(): TagWindow {
  return typeof window === "undefined" ? {} : (window as unknown as TagWindow);
}

function store(): Store | null {
  try {
    return typeof sessionStorage === "undefined" ? null : sessionStorage;
  } catch {
    return null;
  }
}

/** Call when the landing page is shown, so a later thank-you view can be trusted. */
export function markLandingVisit(landing: string, s: Store | null = store()): void {
  try {
    s?.setItem(visitKey(landing), "1");
  } catch {
    /* storage unavailable */
  }
}

/** A "View Dates & Book" click. This is interest, not a completed booking. */
export function trackBookingClick(landing: string, placement: string, w: TagWindow = tags()): void {
  w.gtag?.("event", "booking_button_click", { landing_page: landing, button_location: placement });
  w.fbq?.("trackCustom", "BookingButtonClick", { landing_page: landing, button_location: placement });
}

/**
 * Report a confirmed enquiry from the post-submission thank-you page.
 * Returns true when the event was sent.
 */
export function trackEnquiryConfirmed(
  landing: string,
  formName: string,
  w: TagWindow = tags(),
  s: Store | null = store(),
): boolean {
  if (!s) return false;
  try {
    if (s.getItem(visitKey(landing)) !== "1" || s.getItem(sentKey(landing)) === "1") return false;
    s.setItem(sentKey(landing), "1");
  } catch {
    return false;
  }
  w.gtag?.("event", "generate_lead", { landing_page: landing, form_name: formName });
  w.fbq?.("track", "Lead", { content_name: formName, landing_page: landing });
  return true;
}
