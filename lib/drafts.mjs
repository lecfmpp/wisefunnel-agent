// Drafts: every message is saved here first and waits for a person's yes.
// The skills write the words; this file only keeps them honest and tracked.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { paths, log, STAGES } from './store.mjs';

export const CHANNELS = ['email', 'sms', 'call'];

export const LIMITS = {
  email: { words: 140 },
  sms: { chars: 320 },
  call: { words: 220 },
};

export function nextDraftId(db) {
  const n = db.drafts.reduce((max, d) => Math.max(max, Number(String(d.id).replace(/\D/g, '')) || 0), 0) + 1;
  return `d${n}`;
}

export function check(draft, cfg = {}) {
  const problems = [];
  const words = draft.body.trim().split(/\s+/).filter(Boolean).length;
  if (draft.channel === 'email') {
    if (!draft.subject) problems.push('Email has no subject line');
    if (words > LIMITS.email.words) problems.push(`Email is ${words} words; keep it under ${LIMITS.email.words}`);
    if (!/unsubscribe|opt out|reply ["“]?stop|not interested/i.test(draft.body)) {
      problems.push('Add a way to opt out (CASL and CAN-SPAM), e.g. "Reply stop and I will not write again."');
    }
    if (cfg.yourName && !draft.body.includes(cfg.yourName)) problems.push('Sign the email with your name');
  }
  if (draft.channel === 'sms') {
    if (draft.body.length > LIMITS.sms.chars) problems.push(`Text is ${draft.body.length} characters; keep it under ${LIMITS.sms.chars}`);
    if (!/stop/i.test(draft.body)) problems.push('Texts need "Reply STOP to opt out"');
  }
  if (draft.channel === 'call' && words > LIMITS.call.words) problems.push(`Call script is ${words} words; keep it under ${LIMITS.call.words}`);
  if (/\{\{|\[(name|business|city)\]|lorem ipsum/i.test(draft.body + (draft.subject || ''))) {
    problems.push('Draft still has a placeholder');
  }
  if (/guarantee(d)? (results|leads|ranking|#1|first page)/i.test(draft.body)) {
    problems.push('Do not promise results you cannot guarantee');
  }
  return problems;
}

export function mailto(to, subject, body) {
  return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject || '')}&body=${encodeURIComponent(body)}`;
}

export function smsLink(to, body) {
  return `sms:${String(to).replace(/[^\d+]/g, '')}?&body=${encodeURIComponent(body)}`;
}

// Creating and sending drafts, shared by the CLI and the autopilot.

export function createDraft(db, b, cfg, { channel, subject = '', body, to, source = 'manual' }) {
  const draft = {
    id: nextDraftId(db), business: b.id, channel, to: to || (channel === 'email' ? b.email : b.phone) || '',
    subject, body: String(body).replace(/\\n/g, '\n').trim(), status: 'pending', source, createdAt: new Date().toISOString(),
  };
  draft.problems = check(draft, cfg);
  if (!draft.to) draft.problems.push(`No ${channel === 'email' ? 'email address' : 'phone number'} for this business yet`);
  db.drafts.push(draft);
  writeFileSync(join(paths().outbox, `${draft.id}-${b.id}-${channel}.txt`), `${draft.subject ? 'Subject: ' + draft.subject + '\n\n' : ''}${draft.body}\n`);
  log(db, 'drafted', { id: draft.id, business: b.id, channel, source });
  return draft;
}

export function markSent(db, d, b, result = {}) {
  d.status = 'sent';
  d.sentAt = new Date().toISOString();
  if (result.id) d.providerId = result.id;
  if (result.provider) d.provider = result.provider;
  if (result.dryRun) d.dryRun = true;
  if (STAGES.indexOf(b.stage) < STAGES.indexOf('Contacted')) b.stage = 'Contacted';
  b.contactedAt = b.contactedAt || d.sentAt;
  b.lastTouchAt = d.sentAt;
  log(db, 'sent', { id: d.id, business: b.id, channel: d.channel, provider: d.provider || 'you', dryRun: Boolean(result.dryRun) });
}
