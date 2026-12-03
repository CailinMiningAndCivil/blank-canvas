import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { z } from 'npm:zod@3';
import { GatewayError, streamResponse } from 'npm:@lovable.dev/ai-gateway@0.1.21';
import type {} from '../_shared/ai-gateway/models.d.ts';

const categories = ['Validation', 'Marketing review', 'Trainer currency', 'Student feedback', 'Audit', 'Improvement'];
const Body = z.object({ text: z.string().min(20).max(600_000), today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) });
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

const schema = {
  type: 'object', additionalProperties: false, required: ['items'],
  properties: { items: { type: 'array', items: { type: 'object', additionalProperties: false,
    required: ['title', 'category', 'due', 'owner', 'notes', 'messageDate'],
    properties: {
      title: { type: 'string' }, category: { type: 'string', enum: categories },
      due: { type: 'string', description: 'YYYY-MM-DD' }, owner: { type: 'string' },
      notes: { type: 'string' }, messageDate: { type: 'string', description: 'YYYY-MM-DD of source message' },
    } } } },
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  const auth = req.headers.get('Authorization') ?? '';
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } });
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) return json({ error: 'Sign in required' }, 401);
  const { data: isAdmin } = await supabase.rpc('has_role', { _user_id: userData.user.id, _role: 'admin' });
  if (!isAdmin) return json({ error: 'Admin access required' }, 403);

  let parsed;
  try { parsed = Body.safeParse(await req.json()); } catch { return json({ error: 'Invalid JSON' }, 400); }
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
  const { text, today } = parsed.data;

  const instructions = `You review an exported WhatsApp group chat from the trainers of Cailin Mining & Civil, a Western Australian RTO running heavy machinery training.
Extract items worth recording in the RTO Continuous Improvement Register: operational updates and process changes, equipment faults/repairs, student form or practical assessment form issues, practical assessment corrections or rule changes, booking/scheduling problems, student safety or conduct incidents, and trainer currency/access matters.
Skip greetings, banter, routine roster chatter, student progress videos and anything with no follow-up value. Merge repeated messages about the same issue into one item.
For each item: title = short action-oriented description (max 120 chars); category = best fit; notes = what happened plus the sender and message date, max 400 chars; owner = person or phone number who should act if clear, else empty string; due = a date the chat states, else 14 days after the message date; messageDate = source message date. Chat dates are M/D/YY. Today is ${today}. Never invent facts not in the chat.`;

  try {
    const stream = await streamResponse({
      model: 'openai/gpt-6-astra',
      instructions,
      input: [{ role: 'user', content: text }],
      text: { format: { type: 'json_schema', name: 'register_items', schema, strict: true } },
    });
    let out = '';
    for await (const event of stream) {
      if (event.type === 'response.output_text.delta') out += event.delta;
    }
    const result = JSON.parse(out) as { items: unknown[] };
    return json(result);
  } catch (e) {
    if (e instanceof GatewayError) {
      console.error('AI gateway error', e.code, e.httpStatus, e.ids);
      const status = e.httpStatus === 402 ? 402 : e.httpStatus === 429 ? 429 : 502;
      return json({ error: status === 402 ? 'AI credits are used up.' : status === 429 ? 'Too many requests, try again shortly.' : 'The AI could not read this chat.' }, status);
    }
    console.error('parse failed', e);
    return json({ error: 'The AI could not read this chat.' }, 500);
  }
});
