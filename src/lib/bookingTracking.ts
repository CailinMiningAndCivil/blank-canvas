/**
 * Preserves ad/campaign attribution (gclid, gbraid, wbraid, utm_*) for the
 * external booking site. Parameters are captured from the landing URL, kept in
 * sessionStorage for internal navigation, and only ever appended to URLs on the
 * approved booking domain. Cross-domain `_gl` decoration is left to Google's
 * tag (it decorates real <a> clicks); we never generate or reuse `_gl`.
 */
export const BOOKING_HOST = "live.cailintraining.com.au";
const STORAGE_KEY = "cmc_attribution_params";
const TRACKED = /^(gclid|gbraid|wbraid|utm_[a-z_]+)$/i;

type Params = Record<string, string>;

/** Honour Google Consent Mode: if the latest consent command denies storage, don't forward. */
export function trackingConsentDenied(): boolean {
  if (typeof window === "undefined") return true;
  const dl = (window as unknown as { dataLayer?: unknown[] }).dataLayer;
  if (!Array.isArray(dl)) return false;
  let denied = false;
  for (const entry of dl) {
    const args = entry as ArrayLike<unknown> | undefined;
    if (args && typeof args === "object" && "length" in args && args[0] === "consent") {
      const s = args[2] as Record<string, string> | undefined;
      if (s && (s.ad_storage || s.analytics_storage)) {
        denied = s.ad_storage === "denied" && s.analytics_storage === "denied" ? true
          : s.ad_storage === "granted" || s.analytics_storage === "granted" ? false : denied;
      }
    }
  }
  return denied;
}

function readStored(): Params {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "{}") as Params;
  } catch {
    return {};
  }
}

/** Call once on app start: stores tracking params found on the current URL. */
export function captureAttributionParams(): void {
  if (typeof window === "undefined") return;
  try {
    const found: Params = {};
    new URLSearchParams(window.location.search).forEach((v, k) => {
      if (TRACKED.test(k) && v) found[k.toLowerCase()] = v;
    });
    if (Object.keys(found).length) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readStored(), ...found }));
    }
  } catch {
    /* storage unavailable */
  }
}

export function getAttributionParams(): Params {
  if (typeof window === "undefined" || trackingConsentDenied()) return {};
  const current: Params = {};
  new URLSearchParams(window.location.search).forEach((v, k) => {
    if (TRACKED.test(k) && v) current[k.toLowerCase()] = v;
  });
  return { ...readStored(), ...current };
}

/** Adds stored tracking params to a booking URL. Non-booking URLs are returned unchanged. */
export function decorateBookingUrl(url: string): string {
  if (typeof window === "undefined") return url;
  try {
    const u = new URL(url, window.location.origin);
    if (u.hostname !== BOOKING_HOST) return url;
    const params = getAttributionParams();
    for (const [k, v] of Object.entries(params)) {
      if (!u.searchParams.has(k)) u.searchParams.set(k, v);
    }
    return u.toString();
  } catch {
    return url;
  }
}

/**
 * For redirects that must stay in JavaScript: navigate via a real anchor click
 * so Google's tag can apply its own fresh `_gl` linker decoration.
 */
export function navigateToBooking(url: string, newTab = false): void {
  const a = document.createElement("a");
  a.href = decorateBookingUrl(url);
  if (newTab) {
    a.target = "_blank";
    a.rel = "noopener";
  }
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => a.remove(), 0);
}
