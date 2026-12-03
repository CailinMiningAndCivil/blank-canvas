import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { addMonths, differenceInCalendarDays, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, startOfMonth, startOfWeek } from "date-fns";
import { Activity, ArrowDownToLine, ArrowRight, Bell, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, ClipboardCheck, ExternalLink, FileCheck2, FolderOpen, LayoutDashboard, ListChecks, Menu, MessageSquare, Moon, Plus, Search, Settings2, ShieldCheck, Sun, Users, X } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "@/features/rto/browserToast";
import cailinLogo from "@/assets/cailin-logo.svg";
import { actionState, categories, complianceEvents, createDemoData, csvCell, mergeResources, reportingMilestones, safePortalUrl, type ActionItem, type ComplianceEvent, type DashboardData, type FeedbackItem } from "@/features/rto/dashboardModel";
import "@/features/rto/dashboard.css";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { RtoAuthGate } from "@/features/rto/RtoAuthGate";
import { WhatsAppImport } from "@/features/rto/WhatsAppImport";

const storageKey = "cailin-rto-dashboard-demo-v1";
const themeStorageKey = "cailin-rto-dashboard-theme";
const storedSchema = z.object({
  actions: z.array(z.object({ id: z.string(), title: z.string(), category: z.enum(categories), due: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v => !Number.isNaN(new Date(`${v}T00:00:00`).getTime())), owner: z.string(), status: z.enum(["Open", "In progress", "Completed"]), notes: z.string(), emailReminder: z.boolean() })),
  feedback: z.array(z.object({ id: z.string(), received: z.string(), student: z.string(), checked: z.boolean(), action: z.string(), actionId: z.string().nullable() })),
  resources: z.array(z.object({ name: z.string(), detail: z.string(), url: z.string() })),
  reminders: z.boolean(), frequency: z.enum(["Daily", "Weekly", "Monthly"]),
});
const navigation = [
  { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
  { id: "register", label: "Improvement Register", icon: ListChecks },
  { id: "calendar", label: "Compliance Calendar", icon: CalendarDays },
  { id: "validation", label: "Validation & Reviews", icon: ClipboardCheck },
  { id: "trainers", label: "Trainer Currency", icon: Users },
  { id: "feedback", label: "Student Feedback & Audits", icon: MessageSquare },
  { id: "resources", label: "Systems & Resources", icon: FolderOpen },
];
function Status({ value }: { value: string }) { return <span className="rto-status" data-status={value}>{value}</span>; }
function SectionTitle({ title, caption, children }: { title: string; caption?: string; children?: React.ReactNode }) {
  return <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-base font-semibold">{title}</h2>{caption && <p className="mt-1 text-xs text-muted-foreground">{caption}</p>}</div>{children}</div>;
}

export default function RtoDashboard() {
  return <RtoAuthGate>{user => <RtoWorkspace user={user} />}</RtoAuthGate>;
}

function RtoWorkspace({ user }: { user: User }) {
  const [today] = useState(() => new Date());
  const [data, setData] = useState<DashboardData>(() => ({ ...createDemoData(today), actions: [] }));
  const [ready, setReady] = useState(false);
  const [dark, setDark] = useState(true);
  const [view, setView] = useState("overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All statuses");
  const [category, setCategory] = useState("All categories");
  const [month, setMonth] = useState(() => startOfMonth(today));
  const [editing, setEditing] = useState<ActionItem | null>(null);
  const [feedbackSource, setFeedbackSource] = useState<string | null>(null);
  const [settings, setSettings] = useState(false);
  const [resourceEditor, setResourceEditor] = useState(false);
  const [resourceDrafts, setResourceDrafts] = useState(data.resources);
  const [reminderPreview, setReminderPreview] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<ComplianceEvent | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  async function loadActions() {
    const { data: rows, error } = await supabase.from("rto_actions").select("*").order("due");
    if (error) { toast.error("The shared register could not be loaded."); return; }
    setData(d => ({ ...d, actions: (rows || []).map(row => ({ id: row.id, title: row.title, category: (categories as readonly string[]).includes(row.category) ? row.category as ActionItem["category"] : "Improvement", due: row.due, owner: row.owner, status: row.status as ActionItem["status"], notes: row.notes, emailReminder: true })) }));
  }
  useEffect(() => { loadActions(); }, []);

  useEffect(() => {
    try { setDark(localStorage.getItem(themeStorageKey) !== "light"); } catch { /* Keep dark mode when storage is unavailable. */ }
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) { const parsed = storedSchema.safeParse(JSON.parse(saved)); if (parsed.success) { const restored = parsed.data as DashboardData; setData(d => ({ ...restored, actions: d.actions, resources: mergeResources(createDemoData(today).resources, restored.resources) })); } }
    } catch { toast.error("Saved sample records could not be loaded."); }
    setReady(true);
    const style = document.createElement("style");
    style.textContent = "chat-widget, lc-chat-widget, #chat-widget-container { display: none !important; }";
    document.head.appendChild(style);
    return () => style.remove();
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(storageKey, JSON.stringify({ ...data, actions: [] })); } catch { toast.error("Browser storage is unavailable. Changes will not survive a reload."); }
  }, [data, ready]);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(themeStorageKey, dark ? "dark" : "light"); } catch { /* Theme switching remains available without storage. */ }
  }, [dark, ready]);

  const theme = `rto-workspace ${dark ? "rto-dark" : ""}`;
  const milestones = reportingMilestones(today);
  const nextDeadline = milestones.find(m => !m.isWindow);
  const pending = data.actions.filter(a => a.status !== "Completed");
  const urgent = pending.filter(a => actionState(a, today) === "Overdue");
  const matchingActions = useMemo(() => data.actions.filter(a => {
    const relevant = view === "validation" ? ["Validation", "Marketing review"].includes(a.category) : view === "trainers" ? a.category === "Trainer currency" : view === "feedback" ? a.category === "Audit" : true;
    return relevant && (filter === "All statuses" || actionState(a, today) === filter) && (category === "All categories" || a.category === category) && `${a.title} ${a.owner} ${a.notes} ${a.category}`.toLowerCase().includes(search.toLowerCase());
  }), [data.actions, view, filter, category, search, today]);
  const visibleFeedback = data.feedback.filter(f => `${f.student} ${f.action}`.toLowerCase().includes(search.toLowerCase()) && (filter === "All statuses" || (filter === "Completed" ? f.checked : !f.checked)));
  const calendarDays = eachDayOfInterval({ start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }), end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }) });
  const scheduledEvents = useMemo(() => complianceEvents(month), [month]);
  const title = navigation.find(n => n.id === view)?.label || "Dashboard Overview";

  function navigate(id: string) { setView(id); setFilter("All statuses"); setCategory("All categories"); setSearch(""); setMobileNav(false); }
  function newAction(due = format(today, "yyyy-MM-dd"), source?: FeedbackItem) {
    setFeedbackSource(source?.id || null);
    setEditing({ id: crypto.randomUUID(), title: source?.action || "", category: source ? "Student feedback" : "Improvement", due, owner: "", status: "Open", notes: source ? `Feedback reference: ${source.student}` : "", emailReminder: true });
  }
  async function saveAction(e: React.FormEvent) {
    e.preventDefault();
    if (!editing || !editing.title.trim() || !editing.owner.trim()) return;
    const saved = { ...editing, title: editing.title.trim(), owner: editing.owner.trim() };
    const { error } = await supabase.from("rto_actions").upsert({ id: saved.id, title: saved.title, category: saved.category, due: saved.due, owner: saved.owner, status: saved.status, notes: saved.notes, created_by: user.id });
    if (error) { toast.error("The action could not be saved."); return; }
    setData(d => ({ ...d, actions: d.actions.some(a => a.id === saved.id) ? d.actions.map(a => a.id === saved.id ? saved : a) : [...d.actions, saved], feedback: feedbackSource ? d.feedback.map(f => f.id === feedbackSource ? { ...f, actionId: saved.id } : f) : d.feedback }));
    setEditing(null); setFeedbackSource(null); toast.success("Action saved to the shared register.");
  }
  function exportRegister() {
    const rows = [["Action", "Category", "Due", "Owner", "Status", "Notes"], ...matchingActions.map(a => [a.title, a.category, a.due, a.owner, a.status, a.notes])];
    const url = URL.createObjectURL(new Blob([rows.map(row => row.map(csvCell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a"); link.href = url; link.download = `cailin-ci-register-${format(today, "yyyy-MM-dd")}.csv`; link.click(); URL.revokeObjectURL(url);
  }
  function openResourceEditor() { setResourceDrafts(data.resources.map(r => ({ ...r }))); setResourceEditor(true); }
  function actionTable(items = matchingActions) {
    return <div className="overflow-x-auto rounded-md border bg-card"><table className="rto-table min-w-[680px]"><thead><tr><th>Action / review</th><th>Owner</th><th>Due date</th><th>Status</th><th><span className="sr-only">Edit action</span></th></tr></thead><tbody>{items.map(a => <tr key={a.id}><td><span className="block font-medium">{a.title}</span><span className="mt-1 block text-[11px] text-muted-foreground">{a.category}</span></td><td>{a.owner}</td><td className="whitespace-nowrap">{format(new Date(`${a.due}T00:00:00`), "d MMM yyyy")}</td><td><Status value={actionState(a, today)} /></td><td><Button variant="ghost" size="icon" aria-label={`Edit ${a.title}`} title="Open action" onClick={() => { setFeedbackSource(null); setEditing({ ...a }); }}><ChevronRight /></Button></td></tr>)}</tbody></table>{items.length === 0 && <p className="p-10 text-center text-sm text-muted-foreground">No matching actions.</p>}</div>;
  }
  function feedbackTable(limit?: number) {
    const items = limit ? visibleFeedback.slice(0, limit) : visibleFeedback;
    return <div className="overflow-x-auto rounded-md border bg-card"><table className="rto-table min-w-[800px]"><thead><tr><th>Received</th><th>Student identifier</th><th>Review status</th><th>Action required</th><th>CI logged</th><th>Review</th></tr></thead><tbody>{items.map(f => <tr key={f.id}><td className="whitespace-nowrap">{format(new Date(`${f.received}T00:00:00`), "d MMM")}</td><td className="font-medium">{f.student}</td><td><Status value={f.checked ? "Checked" : "Pending review"} /></td><td className="max-w-[240px]">{f.action}</td><td>{f.actionId ? <Button variant="link" className="h-auto p-0 text-xs" onClick={() => { const a = data.actions.find(a => a.id === f.actionId); if (a) { setFeedbackSource(null); setEditing({ ...a }); } }}>Yes <ArrowRight /></Button> : <Button variant="link" className="h-auto p-0 text-xs" onClick={() => newAction(undefined, f)}>Log action <Plus /></Button>}</td><td><Checkbox aria-label={`Mark ${f.student} checked`} checked={f.checked} onCheckedChange={value => setData(d => ({ ...d, feedback: d.feedback.map(item => item.id === f.id ? { ...item, checked: value === true } : item) }))} /></td></tr>)}</tbody></table>{items.length === 0 && <p className="p-10 text-center text-sm text-muted-foreground">No matching feedback records.</p>}</div>;
  }
  function resourcesGrid() {
    return <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{data.resources.filter(r => `${r.name} ${r.detail}`.toLowerCase().includes(search.toLowerCase())).map(r => <div key={r.name} className="rounded-md border bg-card p-5"><FolderOpen className="mb-5 h-5 w-5 text-primary" /><h3 className="text-sm font-semibold">{r.name}</h3><p className="mt-1 min-h-8 text-xs text-muted-foreground">{r.detail}</p>{safePortalUrl(r.url) ? <Button asChild variant="link" className="mt-3 h-auto p-0 text-xs"><a href={r.url} target="_blank" rel="noopener noreferrer">Open portal <ExternalLink /></a></Button> : <Button variant="link" className="mt-3 h-auto p-0 text-xs" onClick={openResourceEditor}>Add portal link <Plus /></Button>}</div>)}</div>;
  }

  return <div className={`${theme} min-h-screen`}>
    <Helmet><title>RTO Dashboard | Cailin Mining &amp; Civil</title><meta name="description" content="Cailin Mining & Civil RTO compliance, continuous improvement and operations dashboard." /><meta name="robots" content="noindex, nofollow" /><meta property="og:title" content="RTO Dashboard | Cailin Mining & Civil" /><meta property="og:description" content="RTO compliance and continuous improvement dashboard." /><meta property="og:type" content="website" /><meta name="twitter:card" content="summary" /></Helmet>
    <header className="rto-header flex min-h-20 items-center justify-between gap-4 border-b border-border/20 px-4 lg:px-6">
      <div className="flex items-center gap-4"><Button variant="ghost" size="icon" className="lg:hidden" aria-label="Toggle dashboard menu" onClick={() => setMobileNav(!mobileNav)}>{mobileNav ? <X /> : <Menu />}</Button><img src={cailinLogo} alt="Cailin Mining & Civil" className="h-12 w-36 object-contain" /><span className="hidden border-l border-border pl-5 text-xs font-medium text-primary md:block">RTO OPERATIONS</span></div>
      <div className="flex items-center gap-2"><Button variant="ghost" size="icon" title={dark ? "Light mode" : "Dark mode"} aria-label={dark ? "Light mode" : "Dark mode"} onClick={() => setDark(!dark)}>{dark ? <Sun /> : <Moon />}</Button><Button variant="ghost" size="icon" title="Reminder settings" aria-label="Reminder settings" onClick={() => setSettings(true)}><Bell /></Button><DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" className="gap-2 px-2"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">CM</span><span className="hidden text-xs sm:block">RTO workspace</span><ChevronDown /></Button></DropdownMenuTrigger><DropdownMenuContent className={theme} align="end"><DropdownMenuLabel>{user.email}</DropdownMenuLabel><DropdownMenuSeparator /><DropdownMenuItem onSelect={() => setSettings(true)}>Reminder preferences</DropdownMenuItem><DropdownMenuItem onSelect={openResourceEditor}>Manage resource links</DropdownMenuItem><DropdownMenuItem onSelect={() => supabase.auth.signOut()}>Sign out</DropdownMenuItem></DropdownMenuContent></DropdownMenu></div>
    </header>
    <div className="flex min-h-[calc(100vh-80px)]">
      <aside className={`${mobileNav ? "block" : "hidden"} rto-header fixed inset-x-0 bottom-0 top-20 z-30 w-full overflow-y-auto border-r border-border/20 p-4 lg:sticky lg:top-0 lg:block lg:w-[230px] lg:shrink-0 lg:self-start lg:min-h-[calc(100vh-80px)]`}>
        <p className="mb-4 mt-3 px-3 text-[10px] font-semibold text-muted-foreground">WORKSPACE</p><nav aria-label="Dashboard navigation" className="space-y-1">{navigation.map(n => <Button key={n.id} variant={view === n.id ? "secondary" : "ghost"} className={`h-auto min-h-11 w-full justify-start whitespace-normal px-3 py-3 text-left text-xs ${view === n.id ? "border-l-2 border-primary bg-primary/15 text-primary" : ""}`} aria-current={view === n.id ? "page" : undefined} onClick={() => navigate(n.id)}><n.icon />{n.label}</Button>)}</nav>
        <div className="mt-10 border-t border-border/30 pt-5"><Button variant="ghost" className="w-full justify-start text-xs" onClick={() => setSettings(true)}><Settings2 />Reminder settings</Button><div className="mt-8 flex items-center gap-2 px-3 text-[11px] text-muted-foreground"><ShieldCheck className="h-4 w-4 text-primary" />Cailin Mining & Civil</div><p className="mt-2 px-3 text-[10px] text-muted-foreground">Compliance & continuous improvement</p></div>
      </aside>
      <main className="min-w-0 flex-1">
        <div className="grid border-b bg-card sm:grid-cols-3">{milestones.map((m, i) => <div key={m.title} className="flex items-center gap-3 border-b px-5 py-4 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary"><FileCheck2 className="h-4 w-4" /></span><div className="min-w-0"><p className="text-[11px] font-medium text-muted-foreground">{m.title}</p><p className="mt-1 text-xs font-semibold">{m.label} {m.date.getFullYear()} <span className="ml-1 font-normal text-muted-foreground">{i === 1 ? "· Reporting deadline" : "· Reporting window"}</span></p></div></div>)}</div>
        <div className="px-4 py-7 sm:px-7 xl:px-9">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4"><div><div className="mb-2 flex items-center gap-2 text-[11px] text-muted-foreground"><span>RTO Workspace</span><ChevronRight className="h-3 w-3" /><span>{view === "overview" ? "Overview" : title}</span></div><h1 className="text-2xl font-semibold">{view === "overview" ? "Compliance at a glance" : title}</h1><p className="mt-2 text-xs text-muted-foreground">{format(today, "EEEE, d MMMM yyyy")}</p></div><div className="flex gap-2"><Button variant="secondary" className="text-xs" onClick={exportRegister}><ArrowDownToLine />Export register</Button><Button variant="secondary" className="text-xs" onClick={() => setImportOpen(true)}><MessageSquare />Import WhatsApp</Button><Button className="text-xs" onClick={() => newAction()}><Plus />New action</Button></div></div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-y border-primary/20 bg-primary/5 px-4 py-3"><span className="text-xs"><span className="font-semibold text-primary">Signed in as {user.email}</span><span className="ml-2 text-muted-foreground">Improvement register is shared · Feedback log and links are saved in this browser · Regulatory reminders via GHL</span></span><span className="flex items-center gap-1.5 text-[10px] text-muted-foreground"><Activity className="h-3 w-3" />{ready ? "Saved in this browser" : "Loading"}</span></div>
          <div className="mb-6 flex flex-wrap gap-3"><div className="relative min-w-0 flex-1 basis-56"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input className="bg-card pl-10 text-xs" placeholder="Search actions, owners, feedback…" aria-label="Search dashboard" value={search} onChange={e => setSearch(e.target.value)} /></div>{!["resources", "calendar"].includes(view) && <select aria-label="Filter status" value={filter} onChange={e => setFilter(e.target.value)}>{["All statuses", "Overdue", "Due soon", "Upcoming", "Completed"].map(s => <option key={s}>{s}</option>)}</select>}{view === "register" && <select aria-label="Filter category" value={category} onChange={e => setCategory(e.target.value)}><option>All categories</option>{categories.map(c => <option key={c}>{c}</option>)}</select>}</div>

          {view === "overview" && <>
            <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[
              { label: "Pending validations", value: pending.filter(a => a.category === "Validation").length, note: "Assessment & review actions", icon: ClipboardCheck, target: "validation" },
              { label: "Unchecked feedback", value: data.feedback.filter(f => !f.checked).length, note: "Awaiting team review", icon: MessageSquare, target: "feedback" },
              { label: "Overdue actions", value: urgent.length, note: "Require attention", icon: Bell, target: "register" },
              { label: "Days to reporting deadline", value: nextDeadline ? differenceInCalendarDays(nextDeadline.date, today) : "—", note: "Quality indicators · 30 June", icon: CalendarDays, target: "calendar" },
            ].map(metric => <div className="rounded-md border bg-card p-5" key={metric.label}><div className="flex items-center justify-between gap-2"><span className="text-xs text-muted-foreground">{metric.label}</span><metric.icon className="h-4 w-4 text-primary" /></div><div className="mt-4 flex items-end justify-between"><strong className="text-3xl font-semibold">{metric.value}</strong><Button size="icon" variant="ghost" aria-label={`View ${metric.label}`} title={`View ${metric.label}`} onClick={() => { navigate(metric.target); if (metric.label === "Overdue actions") setFilter("Overdue"); if (metric.target === "calendar" && nextDeadline) setMonth(startOfMonth(nextDeadline.date)); }}><ArrowRight /></Button></div><p className="mt-2 text-[10px] text-muted-foreground">{metric.note}</p></div>)}</div>
            <div className="mb-8 grid gap-8 xl:grid-cols-[1.4fr_1fr]">
              <section className="min-w-0"><SectionTitle title="Alerts & reminders" caption={`${pending.length} open actions across your workspace`}><Button variant="link" className="h-auto p-0 text-xs" onClick={() => navigate("register")}>View register <ArrowRight /></Button></SectionTitle><div className="divide-y rounded-md border bg-card">{matchingActions.filter(a => a.status !== "Completed").sort((a,b) => a.due.localeCompare(b.due)).slice(0,4).map(a => <div key={a.id} className="flex items-start gap-3 p-4"><span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted"><Bell className="h-4 w-4 text-primary" /></span><div className="min-w-0 flex-1"><Button variant="link" className="h-auto justify-start whitespace-normal p-0 text-left text-xs text-foreground" onClick={() => { setFeedbackSource(null); setEditing({ ...a }); }}>{a.title}</Button><p className="mt-1.5 text-[10px] text-muted-foreground">{a.owner} · {format(new Date(`${a.due}T00:00:00`), "d MMM")}</p></div><Status value={actionState(a,today)} /></div>)}{matchingActions.filter(a => a.status !== "Completed").length === 0 && <p className="p-8 text-center text-xs text-muted-foreground">No matching reminders.</p>}</div></section>
              <section><SectionTitle title="Upcoming schedule" caption={format(month, "MMMM yyyy")}><Button variant="link" className="h-auto p-0 text-xs" onClick={() => navigate("calendar")}>Calendar <ArrowRight /></Button></SectionTitle><div className="divide-y rounded-md border bg-card">{matchingActions.filter(a => a.status !== "Completed" && a.due >= format(today,"yyyy-MM-dd")).sort((a,b) => a.due.localeCompare(b.due)).slice(0,4).map(a => <div className="flex gap-4 p-4" key={a.id}><div className="w-10 shrink-0 border-r pr-3 text-center"><p className="text-[9px] uppercase text-muted-foreground">{format(new Date(`${a.due}T00:00:00`), "MMM")}</p><p className="mt-1 text-lg font-semibold">{format(new Date(`${a.due}T00:00:00`), "d")}</p></div><div className="min-w-0"><Button variant="link" className="h-auto whitespace-normal p-0 text-left text-xs text-foreground" onClick={() => { setFeedbackSource(null); setEditing({ ...a }); }}>{a.title}</Button><p className="mt-2 text-[10px] text-muted-foreground">{a.category}</p></div></div>)}{matchingActions.filter(a => a.status !== "Completed" && a.due >= format(today,"yyyy-MM-dd")).length === 0 && <p className="p-8 text-xs text-muted-foreground">No upcoming actions.</p>}</div></section>
            </div>
            <section className="mb-8"><SectionTitle title="Student feedback review log"><Button variant="link" className="h-auto p-0 text-xs" onClick={() => navigate("feedback")}>All feedback <ArrowRight /></Button></SectionTitle>{feedbackTable(3)}</section>
            <section><SectionTitle title="Quick access" caption="Operational portals & team resources"><Button variant="ghost" size="icon" aria-label="Manage resource links" title="Manage resource links" onClick={openResourceEditor}><Settings2 /></Button></SectionTitle>{resourcesGrid()}</section>
          </>}
          {["register", "validation"].includes(view) && <section><SectionTitle title={view === "validation" ? "Assessment validations & material reviews" : "Master continuous improvement register"} caption={`${matchingActions.length} matching actions`} />{actionTable()}</section>}
          {view === "calendar" && <section><SectionTitle title={format(month, "MMMM yyyy")}><div className="flex items-center gap-1"><Button variant="ghost" size="icon" aria-label="Previous month" title="Previous month" onClick={() => setMonth(addMonths(month,-1))}><ChevronLeft /></Button><Button variant="secondary" size="sm" onClick={() => setMonth(startOfMonth(today))}>Today</Button><Button variant="ghost" size="icon" aria-label="Next month" title="Next month" onClick={() => setMonth(addMonths(month,1))}><ChevronRight /></Button></div></SectionTitle><p className="mb-4 border-l-2 border-primary pl-3 text-xs text-muted-foreground">GHL regulatory reminders · Daily check at 9am Perth · Dated deadlines: 30, 7 and 1 day before · Monthly checks: first of the month</p><div className="overflow-x-auto rounded-md border bg-card"><div className="min-w-[650px]"><div className="grid grid-cols-7 border-b bg-muted/50">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d => <span key={d} className="p-3 text-center text-xs text-muted-foreground">{d}</span>)}</div><div className="grid grid-cols-7">{calendarDays.map(day => <div key={day.toISOString()} className={`min-h-28 border-b border-r p-2 ${isSameMonth(day,month) ? "" : "bg-muted/50 text-muted-foreground"}`}><Button variant={isSameDay(day,today) ? "default" : "ghost"} size="sm" className="mb-1 h-7 w-7 p-0 text-xs" aria-label={`Add action on ${format(day,"d MMMM yyyy")}`} title="Add action" onClick={() => newAction(format(day,"yyyy-MM-dd"))}>{format(day,"d")}</Button>{scheduledEvents.filter(e => e.date === format(day,"yyyy-MM-dd") && `${e.title} ${e.detail}`.toLowerCase().includes(search.toLowerCase())).map(e => <Button key={e.id} variant="secondary" className="mb-1 h-auto w-full justify-start whitespace-normal rounded-sm border-l-2 border-primary bg-primary/10 px-2 py-1.5 text-left text-[10px]" onClick={() => setSelectedEvent(e)}><span><span className="block text-primary">{e.kind}</span>{e.title}</span></Button>)}{matchingActions.filter(a => a.due === format(day,"yyyy-MM-dd")).map(a => <Button key={a.id} variant="secondary" className="mb-1 h-auto w-full justify-start whitespace-normal rounded-sm border-l-2 border-primary px-2 py-1.5 text-left text-[10px]" onClick={() => { setFeedbackSource(null); setEditing({ ...a }); }}>{a.status === "Completed" && <Check className="h-3 w-3" />}{a.title}</Button>)}</div>)}</div></div></div><div className="mt-5 flex flex-wrap gap-3">{["Overdue","Due soon","Upcoming","Completed"].map(s => <Status key={s} value={s} />)}</div></section>}
          {view === "trainers" && <section><SectionTitle title="Trainer & assessor currency matrix" caption="Sample VET professional development and industry currency records" /><div className="mb-8 overflow-x-auto rounded-md border bg-card"><table className="rto-table min-w-[640px]"><thead><tr><th>Trainer</th><th>VET professional development</th><th>Industry currency</th><th>File update</th></tr></thead><tbody>{["Demo trainer A","Demo trainer B"].filter(name => !search || name.toLowerCase().includes(search.toLowerCase()) || matchingActions.some(a => a.owner === name)).map((name,i) => <tr key={name}><td className="font-medium">{name}</td><td><Status value={i === 0 ? "Completed" : "Due soon"} /></td><td><Status value={i === 0 ? "Due soon" : "Completed"} /></td><td><Button variant="link" className="h-auto p-0 text-xs" onClick={() => { const a = data.actions.find(a => a.owner === name); if (a) { setFeedbackSource(null); setEditing({ ...a }); } }}>Review file <ArrowRight /></Button></td></tr>)}</tbody></table></div><SectionTitle title="Currency update actions" />{actionTable()}</section>}
          {view === "feedback" && <><section className="mb-8"><SectionTitle title="Student feedback review log" caption={`${data.feedback.filter(f => !f.checked).length} unchecked sample entries`} />{feedbackTable()}</section><section><SectionTitle title="Audit action log" />{actionTable()}</section></>}
          {view === "resources" && <section><SectionTitle title="System logins & external resources"><Button variant="secondary" className="text-xs" onClick={openResourceEditor}><Settings2 />Manage links</Button></SectionTitle>{resourcesGrid()}</section>}
          <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t pt-5 text-[10px] text-muted-foreground"><span>Cailin Mining & Civil · RTO Operations</span><span>Reporting dates must be confirmed against current regulatory requirements.</span></footer>
        </div>
      </main>
    </div>

    <WhatsAppImport open={importOpen} onOpenChange={setImportOpen} theme={theme} today={format(today, "yyyy-MM-dd")} onSaved={loadActions} />
    <Dialog open={!!selectedEvent} onOpenChange={open => { if (!open) setSelectedEvent(null); }}><DialogContent className={theme}><DialogHeader><DialogTitle>{selectedEvent?.title}</DialogTitle><DialogDescription>{selectedEvent?.kind} · {selectedEvent?.date}</DialogDescription></DialogHeader><p className="text-sm">{selectedEvent?.detail}</p><p className="text-xs text-muted-foreground">Regulatory reminder payloads are sent to GHL for internal notification to Niamh.</p><Button variant="secondary" onClick={() => setSelectedEvent(null)}>Close</Button></DialogContent></Dialog>
    <Dialog open={!!editing} onOpenChange={open => { if (!open) { setEditing(null); setFeedbackSource(null); } }}><DialogContent className={`${theme} max-h-[90vh] overflow-y-auto`}><DialogHeader><DialogTitle>Continuous improvement action</DialogTitle><DialogDescription>Shared register entry</DialogDescription></DialogHeader>{editing && <form onSubmit={saveAction} className="space-y-4"><label className="block space-y-2 text-xs font-medium">Action title<Input required maxLength={200} value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} /></label><div className="grid gap-4 sm:grid-cols-2"><label className="block space-y-2 text-xs font-medium">Category<select className="block w-full" value={editing.category} onChange={e => setEditing({ ...editing, category: e.target.value as ActionItem["category"] })}>{categories.map(c => <option key={c}>{c}</option>)}</select></label><label className="block space-y-2 text-xs font-medium">Due date<Input type="date" required value={editing.due} onChange={e => setEditing({ ...editing, due: e.target.value })} /></label></div><label className="block space-y-2 text-xs font-medium">Responsible person<Input required maxLength={100} value={editing.owner} onChange={e => setEditing({ ...editing, owner: e.target.value })} /></label><label className="block space-y-2 text-xs font-medium">Progress<select className="block w-full" value={editing.status} onChange={e => setEditing({ ...editing, status: e.target.value as ActionItem["status"] })}>{["Open","In progress","Completed"].map(s => <option key={s}>{s}</option>)}</select></label><label className="block space-y-2 text-xs font-medium">Improvement notes / evidence<Textarea rows={4} maxLength={3000} value={editing.notes} onChange={e => setEditing({ ...editing, notes: e.target.value })} /></label><label className="flex items-center gap-3 text-xs"><Checkbox checked={editing.emailReminder} onCheckedChange={value => setEditing({ ...editing, emailReminder: value === true })} />Include in reminder simulation</label><div className="flex justify-end gap-2 border-t pt-4"><Button variant="secondary" type="button" onClick={() => setEditing(null)}>Cancel</Button><Button type="submit"><Check />Save action</Button></div></form>}</DialogContent></Dialog>
    <Dialog open={settings} onOpenChange={setSettings}><DialogContent className={theme}><DialogHeader><DialogTitle>Reminder preferences</DialogTitle><DialogDescription>GHL regulatory checks run daily at 9am Perth, separately from these local sample reminders.</DialogDescription></DialogHeader><label className="flex items-center justify-between gap-4 rounded-md border p-4 text-sm">Enable reminder simulation<Checkbox checked={data.reminders} onCheckedChange={value => setData(d => ({ ...d, reminders: value === true }))} /></label><label className="space-y-2 text-xs font-medium">Sample preview frequency<select className="block w-full" value={data.frequency} onChange={e => setData(d => ({ ...d, frequency: e.target.value as DashboardData["frequency"] }))}>{["Daily","Weekly","Monthly"].map(f => <option key={f}>{f}</option>)}</select></label><div className="border-t pt-4"><Button disabled={!data.reminders} variant="secondary" onClick={() => { setSettings(false); setReminderPreview(true); }}><Bell />Preview reminder</Button></div></DialogContent></Dialog>
    <Dialog open={reminderPreview} onOpenChange={setReminderPreview}><DialogContent className={`${theme} max-h-[85vh] overflow-y-auto`}><DialogHeader><DialogTitle>Reminder preview</DialogTitle><DialogDescription>{data.frequency} sample digest · Not sent</DialogDescription></DialogHeader><p className="text-sm font-medium">Cailin Mining & Civil — upcoming compliance actions</p><div className="divide-y">{pending.filter(a => a.emailReminder).map(a => <div className="py-3 text-xs" key={a.id}><strong className="font-medium">{a.title}</strong><p className="mt-1 text-muted-foreground">{a.owner} · {a.due} · {actionState(a,today)}</p></div>)}</div>{pending.filter(a => a.emailReminder).length === 0 && <p className="text-sm text-muted-foreground">No open actions with reminders enabled.</p>}</DialogContent></Dialog>
    <Dialog open={resourceEditor} onOpenChange={setResourceEditor}><DialogContent className={`${theme} max-h-[85vh] overflow-y-auto`}><DialogHeader><DialogTitle>Operational portal links</DialogTitle><DialogDescription>Links are saved only in this browser. Do not include credentials or private access tokens.</DialogDescription></DialogHeader><form className="space-y-4" onSubmit={e => { e.preventDefault(); if (resourceDrafts.some(r => r.url && !safePortalUrl(r.url))) { toast.error("Use valid HTTPS links without credentials."); return; } setData(d => ({ ...d, resources: resourceDrafts })); setResourceEditor(false); toast.success("Resource links saved in this browser."); }}>{resourceDrafts.map((r,i) => <label key={r.name} className="block space-y-2 text-xs font-medium">{r.name}<Input type="url" placeholder="https://" value={r.url} onChange={e => setResourceDrafts(rs => rs.map((item,index) => index === i ? { ...item, url: e.target.value.trim() } : item))} /></label>)}<div className="flex justify-end border-t pt-4"><Button type="submit"><Check />Save links</Button></div></form></DialogContent></Dialog>
  </div>;
}