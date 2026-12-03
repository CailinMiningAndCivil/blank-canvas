import { describe, expect, test } from "bun:test";
import { dueReminders, perthDate, testReminder } from "./reminders";
describe("RTO GHL reminders", () => {
  test("June 30 deadline reminders arrive exactly 30, 7 and 1 day before", () => {
    for (const [date, days] of [["2027-05-31", 30], ["2027-06-23", 7], ["2027-06-29", 1]] as const) {
      const event = dueReminders(date).find(e => e.event_type === "deadline_reminder");
      expect(event?.days_before).toBe(days);
      expect(event?.deadline_date).toBe("2027-06-30");
    }
    expect(dueReminders("2027-06-22")).toHaveLength(0);
  });
  test("March is month-only and never claims an exact deadline", () => {
    const event = dueReminders("2027-03-01").find(e => e.event_type === "month_reminder");
    expect(event?.deadline_month).toBe("2027-03");
    expect(event?.deadline_date).toBe("");
    expect(dueReminders("2027-03-02")).toHaveLength(0);
  });
  test("January opening recurs each year", () => {
    for (const year of [2027, 2028]) expect(dueReminders(`${year}-01-01`).filter(e => e.event_type === "submission_window")).toHaveLength(1);
  });
  test("three monthly checks recur on first of every month with unique IDs", () => {
    for (let month = 1; month <= 12; month++) {
      const events = dueReminders(`2027-${String(month).padStart(2, "0")}-01`).filter(e => e.event_type === "monthly_review");
      expect(events.map(e => e.reminder_title)).toEqual(["Review student feedback forms", "Review validation schedules", "Update trainer currency / matrix"]);
      expect(new Set(events.map(e => e.event_id)).size).toBe(3);
    }
  });
  test("notification recipient is Niamh and test payload is explicitly labelled", () => {
    const item = testReminder("2026-12-04");
    expect(item.recipient_email).toBe("niamh@cailintraining.com.au");
    expect(item.is_test).toBe(true);
    expect(item.message.startsWith("TEST — ")).toBe(true);
    expect(item.event_id).toBe(testReminder("2026-12-05").event_id);
  });
  test("scheduler uses Perth calendar date across UTC rollover", () => {
    expect(perthDate(new Date("2026-12-31T16:01:00Z"))).toBe("2027-01-01");
    expect(dueReminders(perthDate(new Date("2026-12-31T16:01:00Z"))).length).toBe(4);
  });
});