import { useState } from "react";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { categories } from "./dashboardModel";
import { toast } from "./browserToast";

interface Suggestion { title: string; category: string; due: string; owner: string; notes: string; messageDate: string; keep: boolean }

export function WhatsAppImport({ open, onOpenChange, theme, today, onSaved }: { open: boolean; onOpenChange: (v: boolean) => void; theme: string; today: string; onSaved: () => void }) {
  const [items, setItems] = useState<Suggestion[]>([]);
  const [busy, setBusy] = useState<"" | "reading" | "saving">("");
  const [error, setError] = useState("");

  async function readFile(file: File) {
    setError(""); setItems([]);
    if (file.size > 600_000) { setError("That file is too large. Export a shorter date range."); return; }
    setBusy("reading");
    const text = await file.text();
    const { data, error } = await supabase.functions.invoke("rto-whatsapp-parse", { body: { text, today } });
    setBusy("");
    if (error) {
      let msg = "The chat could not be read.";
      if (error instanceof FunctionsHttpError) { try { msg = (await error.context.json()).error || msg; } catch { /* keep default */ } }
      setError(typeof msg === "string" ? msg : "The chat could not be read."); return;
    }
    const valid = (data?.items || []).filter((i: Suggestion) => i.title && /^\d{4}-\d{2}-\d{2}$/.test(i.due));
    setItems(valid.map((i: Suggestion) => ({ ...i, category: categories.includes(i.category as never) ? i.category : "Improvement", keep: true })));
    if (valid.length === 0) setError("No register items were found in this chat.");
  }

  async function save() {
    const chosen = items.filter(i => i.keep);
    if (!chosen.length) return;
    setBusy("saving");
    const { data: u } = await supabase.auth.getUser();
    const { error } = await supabase.from("rto_actions").insert(chosen.map(i => ({
      title: i.title.slice(0, 300), category: i.category, due: i.due, owner: i.owner.slice(0, 200),
      notes: `${i.notes}\nSource: WhatsApp trainers group, ${i.messageDate}`.slice(0, 5000), source: "whatsapp", status: "Open", created_by: u.user?.id,
    })));
    setBusy("");
    if (error) { toast.error("Entries could not be saved."); return; }
    toast.success(`${chosen.length} entries added to the register.`);
    setItems([]); onSaved(); onOpenChange(false);
  }

  const update = (idx: number, patch: Partial<Suggestion>) => setItems(list => list.map((i, n) => n === idx ? { ...i, ...patch } : i));

  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className={`${theme} max-h-[90vh] max-w-3xl overflow-y-auto`}>
    <DialogHeader><DialogTitle>Import WhatsApp chat</DialogTitle><DialogDescription>Upload the trainers' group export (.txt). AI suggests register entries — review them before adding.</DialogDescription></DialogHeader>
    <label className="block space-y-2 text-xs font-medium">Chat export file
      <input type="file" accept=".txt,.md,text/plain" disabled={!!busy} className="block w-full text-xs" onChange={e => { const f = e.target.files?.[0]; if (f) readFile(f); e.target.value = ""; }} />
    </label>
    {busy === "reading" && <p className="text-sm text-muted-foreground">Reading the chat… this can take a minute or two.</p>}
    {error && <p className="text-sm text-destructive">{error}</p>}
    {items.length > 0 && <>
      <p className="text-xs text-muted-foreground">{items.filter(i => i.keep).length} of {items.length} selected</p>
      <div className="divide-y rounded-md border">{items.map((i, idx) => <div key={idx} className="flex gap-3 p-3">
        <Checkbox aria-label={`Include ${i.title}`} checked={i.keep} onCheckedChange={v => update(idx, { keep: v === true })} className="mt-1" />
        <div className="min-w-0 flex-1 space-y-2">
          <input className="w-full bg-transparent text-sm font-medium" value={i.title} maxLength={300} onChange={e => update(idx, { title: e.target.value })} aria-label="Title" />
          <div className="flex flex-wrap gap-2 text-xs">
            <select value={i.category} onChange={e => update(idx, { category: e.target.value })} aria-label="Category">{categories.map(c => <option key={c}>{c}</option>)}</select>
            <input type="date" value={i.due} onChange={e => update(idx, { due: e.target.value })} aria-label="Due date" />
            {i.owner && <span className="text-muted-foreground">Owner: {i.owner}</span>}
          </div>
          <p className="text-[11px] text-muted-foreground">{i.notes}</p>
        </div>
      </div>)}</div>
      <div className="flex justify-end gap-2 border-t pt-4"><Button variant="secondary" onClick={() => onOpenChange(false)}>Cancel</Button><Button disabled={busy === "saving" || !items.some(i => i.keep)} onClick={save}>Add selected to register</Button></div>
    </>}
  </DialogContent></Dialog>;
}
