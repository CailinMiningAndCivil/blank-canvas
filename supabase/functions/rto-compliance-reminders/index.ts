import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { authenticateCronRequest } from "../_shared/cron-auth.ts";
import { dueReminders, perthDate, testReminder, type ReminderPayload } from "./reminders.ts";

Deno.serve(async request => {
  const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const denied = authenticateCronRequest(request);
  if (denied) return json({ error: "Unauthorized" }, denied.status);
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  let mode: "scheduled" | "test";
  try {
    const body = await request.json();
    if (!body || !["scheduled", "test"].includes(body.mode) || Object.keys(body).some(key => key !== "mode")) return json({ error: "Invalid request" }, 400);
    mode = body.mode;
  } catch { return json({ error: "Invalid request" }, 400); }
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const destination = Deno.env.get("RTO_GHL_WEBHOOK_URL");
  if (!url || !key || !destination) return json({ error: "Reminder service is not configured" }, 503);
  try {
    const webhook = new URL(destination);
    if (webhook.protocol !== "https:" || webhook.hostname !== "services.leadconnectorhq.com" || !webhook.pathname.startsWith("/hooks/") || webhook.username || webhook.password) return json({ error: "Invalid destination configuration" }, 503);
    const db = createClient(url, key);
    const today = perthDate(new Date());
    const items = mode === "test" ? [testReminder(today)] : dueReminders(today);
    // Retry failed/incomplete deliveries during the daily check, bounded to five attempts and seven days.
    if (mode === "scheduled") {
      const { data, error } = await db.from("rto_reminder_deliveries").select("payload").neq("status", "sent").lt("attempts", 5).gte("claimed_at", new Date(Date.now() - 7 * 86400000).toISOString()).limit(50);
      if (error) throw new Error("Unable to load retries");
      for (const row of data ?? []) {
        const item = row.payload as ReminderPayload;
        if (!item.is_test && !items.some(e => e.event_id === item.event_id)) items.push(item);
      }
    }
    let sent = 0, skipped = 0, failed = 0;
    for (const item of items) {
      const claimedAt = new Date().toISOString();
      const { error: insertError } = await db.from("rto_reminder_deliveries").insert({ event_id: item.event_id, payload: item, claimed_at: claimedAt });
      if (insertError) {
        if (insertError.code !== "23505") throw new Error("Unable to claim delivery");
        const { data: existing, error } = await db.from("rto_reminder_deliveries").select("status, claimed_at, attempts").eq("event_id", item.event_id).single();
        if (error) throw new Error("Unable to read delivery");
        if (existing.status === "sent" || existing.attempts >= 5 || (existing.status === "pending" && Date.now() - Date.parse(existing.claimed_at) < 10 * 60000)) { skipped++; continue; }
        const { data: claim, error: claimError } = await db.from("rto_reminder_deliveries").update({ status: "pending", claimed_at: claimedAt, attempts: existing.attempts + 1 }).eq("event_id", item.event_id).eq("claimed_at", existing.claimed_at).neq("status", "sent").select("event_id");
        if (claimError) throw new Error("Unable to reclaim delivery");
        if (!claim?.length) { skipped++; continue; }
      }
      let httpStatus: number | null = null;
      try {
        const response = await fetch(destination, { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": item.event_id }, body: JSON.stringify(item), redirect: "error", signal: AbortSignal.timeout(15000) });
        httpStatus = response.status;
        await response.body?.cancel();
        if (!response.ok) throw new Error("GHL rejected delivery");
        const { error } = await db.from("rto_reminder_deliveries").update({ status: "sent", sent_at: new Date().toISOString(), http_status: httpStatus }).eq("event_id", item.event_id);
        if (error) throw new Error("Unable to record delivery");
        sent++;
      } catch {
        const { error } = await db.from("rto_reminder_deliveries").update({ status: "failed", http_status: httpStatus }).eq("event_id", item.event_id);
        if (error) throw new Error("Unable to record failure");
        failed++;
      }
    }
    return json({ mode, date: today, found: items.length, sent, skipped, failed }, failed ? 502 : 200);
  } catch {
    console.error("RTO reminder processing failed");
    return json({ error: "Reminder processing failed" }, 500);
  }
});