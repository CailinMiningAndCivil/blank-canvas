import { addDays, differenceInCalendarDays, format, startOfDay } from "date-fns";

export const categories = ["Validation", "Marketing review", "Trainer currency", "Student feedback", "Audit", "Improvement"] as const;
export type Category = typeof categories[number];
export type ActionStatus = "Open" | "In progress" | "Completed";
export interface ActionItem {
  id: string;
  title: string;
  category: Category;
  due: string;
  owner: string;
  status: ActionStatus;
  notes: string;
  emailReminder: boolean;
}
export interface FeedbackItem {
  id: string;
  received: string;
  student: string;
  checked: boolean;
  action: string;
  actionId: string | null;
}
export interface Resource { name: string; detail: string; url: string }
export interface DashboardData {
  actions: ActionItem[];
  feedback: FeedbackItem[];
  resources: Resource[];
  reminders: boolean;
  frequency: "Daily" | "Weekly" | "Monthly";
}
export function actionState(action: ActionItem, now: Date) {
  if (action.status === "Completed") return "Completed";
  const days = differenceInCalendarDays(new Date(`${action.due}T00:00:00`), startOfDay(now));
  if (days < 0) return "Overdue";
  if (days <= 7) return "Due soon";
  return "Upcoming";
}
export function createDemoData(now: Date): DashboardData {
  const date = (offset: number) => format(addDays(now, offset), "yyyy-MM-dd");
  const templates: [string, Category, number, string, ActionStatus][] = [
    ["Review assessment validation plan", "Validation", -2, "Compliance lead", "Open"],
    ["Update industry currency evidence", "Trainer currency", 2, "Demo trainer A", "In progress"],
    ["Monthly student feedback review", "Student feedback", 5, "Training coordinator", "Open"],
    ["Review course marketing materials", "Marketing review", 8, "Compliance lead", "Open"],
    ["Validate practical assessment tools", "Validation", 12, "Validation panel", "Open"],
    ["Quarterly internal audit", "Audit", 18, "Compliance lead", "In progress"],
    ["Update trainer professional development file", "Trainer currency", 23, "Demo trainer B", "Open"],
    ["Improve student induction checklist", "Improvement", -5, "Training coordinator", "Completed"],
  ];
  return {
    actions: templates.map(([title, category, offset, owner, status], i) => ({ id: `demo-${i}`, title, category, due: date(offset), owner, status, notes: "", emailReminder: true })),
    feedback: [
      { id: "feedback-1", received: date(-1), student: "DEMO-001", checked: false, action: "Review clarity of pre-course information", actionId: null },
      { id: "feedback-2", received: date(-3), student: "DEMO-002", checked: false, action: "Review practical session scheduling", actionId: null },
      { id: "feedback-3", received: date(-4), student: "DEMO-003", checked: true, action: "No action required", actionId: null },
      { id: "feedback-4", received: date(-6), student: "DEMO-004", checked: true, action: "Improve student induction checklist", actionId: "demo-7" },
    ],
    resources: [
      { name: "VETtrak", detail: "Student management & AVETMISS reporting (NCVER AVS)", url: "https://avs.ncver.edu.au/" },
      { name: "RTO Data Cloud", detail: "Training records & compliance", url: "https://cailin.rtodata.com.au/" },
      { name: "Team SharePoint", detail: "Policies, evidence & team folders", url: "https://netorgft9995933.sharepoint.com/:f:/s/CailinManagementSystem/IgChKSlY3upeQJTXJHavgIhKAZsn1g_o3K3hRRWm7tA6Nhc?e=SLR6oR" },
    ],
    reminders: false,
    frequency: "Weekly",
  };
}

export function reportingMilestones(now: Date) {
  const year = now.getFullYear();
  const nextWindow = (month: number, day: number) => {
    const current = new Date(year, month, day);
    return current >= startOfDay(now) ? current : new Date(year + 1, month, day);
  };
  return [
    { title: "CEO Declaration", date: nextWindow(2, 1), label: "March", isWindow: true },
    { title: "Quality Indicator Report", date: nextWindow(5, 30), label: "30 June", isWindow: false },
    { title: "AVETMISS / VETtrak", date: nextWindow(0, 1), label: "January opening", isWindow: true },
  ];
}

export interface ComplianceEvent {
  id: string;
  title: string;
  date: string;
  detail: string;
  kind: "Deadline" | "Window" | "Monthly review";
}
// Derived per displayed month, never saved as duplicate sample actions.
export function complianceEvents(month: Date): ComplianceEvent[] {
  const year = month.getFullYear();
  const index = month.getMonth();
  const date = (day: number) => format(new Date(year, index, day), "yyyy-MM-dd");
  const reviews = ["Review student feedback forms", "Review validation schedules", "Update trainer currency / matrix"];
  const events: ComplianceEvent[] = reviews.map((title, i) => ({
    id: `monthly-${date(1)}-${i}`, title, date: date(1), kind: "Monthly review",
    detail: "Monthly compliance check. Scheduled on the first day of each month; review and record any follow-up actions in the improvement register.",
  }));
  if (index === 0) events.push({ id: `avetmiss-${year}`, title: "AVETMISS / VETtrak window opens", date: date(1), kind: "Window", detail: "Annual January submission window opening. Confirm the exact opening and closing dates with NCVER before submitting." });
  if (index === 2) events.push({ id: `ceo-${year}`, title: "CEO Declaration — March", date: date(1), kind: "Window", detail: "March deadline reminder. The exact submission day is awaiting confirmation; 1 March is a month marker, not the submission deadline." });
  if (index === 5) events.push({ id: `quality-${year}`, title: "Quality Indicator / Student Feedback report due", date: date(30), kind: "Deadline", detail: "Annual submission deadline: 30 June. Complete the Quality Indicator / Student Feedback report and retain submission evidence." });
  return events;
}

export function safePortalUrl(value: string) {
  try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password; } catch { return false; }
}
// Browser-saved links win, but a link the workspace left empty picks up the shipped default.
export function mergeResources(defaults: Resource[], saved: Resource[]): Resource[] {
  const byName = new Map(saved.map(r => [r.name, r]));
  return defaults.map(d => {
    const s = byName.get(d.name);
    if (!s) return { ...d };
    return { ...s, detail: s.detail || d.detail, url: s.url.trim() ? s.url : d.url };
  });
}
export function csvCell(value: string) {
  const safe = /^[=+@\-\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}