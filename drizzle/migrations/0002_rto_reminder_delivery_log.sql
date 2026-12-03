CREATE TABLE public.rto_reminder_deliveries (
 event_id text PRIMARY KEY,
 payload jsonb NOT NULL,
 status text NOT NULL DEFAULT 'pending',
 claimed_at timestamptz NOT NULL DEFAULT now(),
 sent_at timestamptz,
 attempts integer NOT NULL DEFAULT 1,
 http_status integer
);
GRANT ALL ON public.rto_reminder_deliveries TO service_role;
REVOKE ALL ON public.rto_reminder_deliveries FROM anon, authenticated;
ALTER TABLE public.rto_reminder_deliveries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Reminder service only" ON public.rto_reminder_deliveries FOR ALL TO service_role USING (true) WITH CHECK (true);