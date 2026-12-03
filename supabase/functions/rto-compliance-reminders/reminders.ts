export const recipient = "niamh@cailintraining.com.au";
export const timezone = "Australia/Perth";
export interface ReminderPayload {
  event_id: string;
  source: string;
  event_type: string;
  reminder_title: string;
  recipient_email: string;
  email: string;
  notification_email: string;
  deadline_date: string;
  deadline_month: string;
  reminder_date: string;
  days_before: number;
  timezone: string;
  dashboard_url: string;
  message: string;
  is_test: boolean;
}
export function perthDate(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}
function shifted(date: string, days: number) {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}
function payload(title: string, kind: string, date: string, reminderDate: string, daysBefore: number, isTest = false): ReminderPayload {
  const monthOnly = kind === "month_reminder" || kind === "submission_window";
  const deadline = monthOnly ? date.slice(0, 7) : date;
  return {
    event_id: `${kind}:${date}:${daysBefore}:${title}`,
    source: "Cailin Mining & Civil RTO Dashboard", event_type: kind, reminder_title: title,
    recipient_email: recipient, email: recipient, notification_email: recipient,
    deadline_date: monthOnly ? "" : date, deadline_month: date.slice(0, 7),
    reminder_date: reminderDate, days_before: daysBefore, timezone,
    dashboard_url: "https://www.cailinminingcivil.com/rto-dashboard",
    message: `${isTest ? "TEST — " : ""}${title}: ${monthOnly ? "reporting month" : "due"} ${deadline}.${daysBefore ? ` Reminder ${daysBefore} days before.` : ""}`,
    is_test: isTest,
  };
}
export function dueReminders(today: string): ReminderPayload[] {
  const year = Number(today.slice(0, 4));
  const events: ReminderPayload[] = [];
  for (const y of [year, year + 1]) {
    for (const days of [30, 7, 1]) {
      const date = `${y}-06-30`;
      if (shifted(date, -days) === today) events.push(payload("Quality Indicator / Student Feedback report", "deadline_reminder", date, today, days));
    }
    if (today === `${y}-03-01`) events.push(payload("CEO Declaration submission — March", "month_reminder", today, today, 0));
    if (today === `${y}-01-01`) events.push(payload("AVETMISS / VETtrak January submission window", "submission_window", today, today, 0));
  }
  if (today.endsWith("-01")) {
    for (const title of ["Review student feedback forms", "Review validation schedules", "Update trainer currency / matrix"]) {
      events.push(payload(title, "monthly_review", today, today, 0));
    }
  }
  return events;
}
export function testReminder(today: string): ReminderPayload {
  const item = payload("Quality Indicator / Student Feedback report", "deadline_reminder", `${Number(today.slice(0, 4)) + 1}-06-30`, today, 30, true);
  return { ...item, event_id: "rto-ghl-setup-test-v1" };
}