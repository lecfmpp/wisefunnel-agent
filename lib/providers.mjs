// Providers: how a message actually leaves your machine.
// Bring your own keys. Nothing is sent without one, and --dry-run never sends.
//   email  Resend       RESEND_API_KEY, WF_FROM_EMAIL ("Sam <sam@yourdomain.com>")
//   sms    Twilio       TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM
//   call   ElevenLabs   ELEVENLABS_API_KEY, ELEVENLABS_AGENT_ID, ELEVENLABS_PHONE_NUMBER_ID
// Keys come from your environment or from ~/WiseFunnel/.env (never commit it).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { paths } from './store.mjs';
import { emailProblem } from './emailcheck.mjs';

export const NEEDS = {
  email: ['RESEND_API_KEY', 'WF_FROM_EMAIL'],
  sms: ['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_FROM'],
  call: ['ELEVENLABS_API_KEY', 'ELEVENLABS_AGENT_ID', 'ELEVENLABS_PHONE_NUMBER_ID'],
};
export const NAMES = { email: 'Resend', sms: 'Twilio', call: 'ElevenLabs AI calls' };

export function env() {
  const file = join(paths().root, '.env');
  const fromFile = {};
  if (existsSync(file)) {
    for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (m) fromFile[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
  return { ...fromFile, ...process.env };
}

export function status(e = env()) {
  return Object.fromEntries(Object.entries(NEEDS).map(([ch, keys]) => {
    const missing = keys.filter((k) => !e[k]);
    return [ch, { provider: NAMES[ch], ready: missing.length === 0, missing }];
  }));
}

async function call(url, init) {
  const res = await fetch(url, init);
  const text = await res.text();
  let body;
  try { body = JSON.parse(text); } catch { body = { text }; }
  if (!res.ok) throw new Error(`${new URL(url).host} said ${res.status}: ${body.message || body.detail?.message || body.detail || text.slice(0, 200)}`);
  return body;
}

// Sends one approved draft. Returns { id, provider } or { dryRun: true }.
export async function send(draft, b, cfg, { dryRun = false, e = env() } = {}) {
  const st = status(e)[draft.channel];
  if (!st.ready) throw new Error(`${NAMES[draft.channel]} is not set up. Missing: ${st.missing.join(', ')} (see: wf providers)`);
  if (dryRun || e.WF_DRY_RUN) return { dryRun: true, provider: NAMES[draft.channel] };

  if (draft.channel === 'email') {
    const why = await emailProblem(draft.to);
    if (why) throw new Error(`Not sent: ${why}. Find the right address: wf update ${b.id} --email …`);
    const r = await call('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${e.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: e.WF_FROM_EMAIL, to: [draft.to], subject: draft.subject, text: draft.body, reply_to: cfg.yourEmail || undefined }),
    });
    return { id: r.id, provider: 'Resend' };
  }

  if (draft.channel === 'sms') {
    const r = await call(`https://api.twilio.com/2010-04-01/Accounts/${e.TWILIO_ACCOUNT_SID}/Messages.json`, {
      method: 'POST',
      headers: { Authorization: 'Basic ' + Buffer.from(`${e.TWILIO_ACCOUNT_SID}:${e.TWILIO_AUTH_TOKEN}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ To: draft.to, From: e.TWILIO_FROM, Body: draft.body }),
    });
    return { id: r.sid, provider: 'Twilio' };
  }

  // AI call: your ElevenLabs agent dials and reads these variables.
  const r = await call('https://api.elevenlabs.io/v1/convai/twilio/outbound-call', {
    method: 'POST',
    headers: { 'xi-api-key': e.ELEVENLABS_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      agent_id: e.ELEVENLABS_AGENT_ID,
      agent_phone_number_id: e.ELEVENLABS_PHONE_NUMBER_ID,
      to_number: draft.to,
      conversation_initiation_client_data: {
        dynamic_variables: {
          business_name: b.name, agency: cfg.agency || '', your_name: cfg.yourName || '',
          booking_url: cfg.booking || '', call_brief: draft.body,
        },
      },
    }),
  });
  return { id: r.conversation_id || r.callSid || '', provider: 'ElevenLabs' };
}

// Reads back what happened on an AI call.
export async function callResult(conversationId, e = env()) {
  const r = await call(`https://api.elevenlabs.io/v1/convai/conversations/${encodeURIComponent(conversationId)}`, {
    headers: { 'xi-api-key': e.ELEVENLABS_API_KEY },
  });
  return {
    status: r.status,
    seconds: r.metadata?.call_duration_secs ?? null,
    summary: r.analysis?.transcript_summary || '',
    success: r.analysis?.call_successful || '',
  };
}
