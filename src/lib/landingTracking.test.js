import { expect, test } from "bun:test";
import { markLandingVisit, trackBookingClick, trackEnquiryConfirmed } from "./landingTracking";

const memoryStore = () => {
  const data = {};
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); } };
};
const recorder = () => {
  const calls = [];
  return { calls, gtag: (...a) => calls.push(["gtag", ...a]), fbq: (...a) => calls.push(["fbq", ...a]) };
};

test("an enquiry is not recorded unless the visitor came through the landing page", () => {
  const w = recorder();
  expect(trackEnquiryConfirmed("starter-bundle-booking", "Form", w, memoryStore())).toBe(false);
  expect(w.calls).toEqual([]);
});

test("a confirmed enquiry is recorded once per visit", () => {
  const w = recorder();
  const s = memoryStore();
  markLandingVisit("starter-bundle-booking", s);
  expect(trackEnquiryConfirmed("starter-bundle-booking", "Form", w, s)).toBe(true);
  expect(trackEnquiryConfirmed("starter-bundle-booking", "Form", w, s)).toBe(false);
  expect(w.calls.filter((c) => c[0] === "gtag")).toEqual([
    ["gtag", "event", "generate_lead", { landing_page: "starter-bundle-booking", form_name: "Form" }],
  ]);
  expect(w.calls.filter((c) => c[0] === "fbq").length).toBe(1);
});

test("a booking button click is never recorded as a purchase or an enquiry", () => {
  const w = recorder();
  trackBookingClick("starter-bundle-booking", "header", w);
  const names = w.calls.map((c) => c[2]);
  expect(names).toEqual(["booking_button_click", "BookingButtonClick"]);
  expect(JSON.stringify(w.calls)).not.toMatch(/purchase|generate_lead|"Lead"/i);
});
