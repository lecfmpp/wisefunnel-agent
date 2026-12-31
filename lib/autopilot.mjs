// Autopilot: one tick of the agency. Run it by hand (wf run), from a schedule,
// or let your agent run it. It only ever does what your settings allow.
import { isBlocked, log } from './store.mjs';
import { loadSequence, fill, variables, advance, stop } from './sequences.mjs';
import { createDraft, markSent } from './drafts.mjs';
import { addCost } from './money.mjs';
import { emailProblem } from './emailcheck.mjs';
import { status as providerStatus, send as providerSend } from './providers.mjs';

export const DEFAULT_AUTOPILOT = {
  on: false, // false = every message waits in the outbox for your yes
  hours: { start: 9, end: 17, days: [1, 2, 3, 4, 5] }, // their working hours, your clock
  caps: { email: 40, sms: 20, call: 15 }, // most per day, per channel
};

export const STOP_STAGES = ['Replied', 'Meeting', 'Proposal', 'Won', 'Lost'];

export function settings(cfg = {}) {
  const a = cfg.autopilot || {};
  return { ...DEFAULT_AUTOPILOT, ...a, hours: { ...DEFAULT_AUTOPILOT.hours, ...(a.hours || {}) }, caps: { ...DEFAULT_AUTOPILOT.caps, ...(a.caps || {}) } };
}

export function inHours(now, hours) {
  return hours.days.includes(now.getDay()) && now.getHours() >= hours.start && now.getHours() < hours.end;
}

function sentToday(db, now) {
  const day = now.toISOString().slice(0, 10);
  const count = { email: 0, sms: 0, call: 0 };
  for (const h of db.history) if (h.event === 'sent' && h.at.slice(0, 10) === day && count[h.channel] !== undefined) count[h.channel]++;
  return count;
}

export async function run(db, cfg, { now = new Date(), dryRun = false, send = providerSend, providers = providerStatus(), ignoreHours = false, checkEmail = emailProblem } = {}) {
  const ap = settings(cfg);
  const actions = [];
  if (!ignoreHours && !inHours(now, ap.hours)) return { actions, skipped: 'Outside working hours', autopilot: ap.on };
  const used = sentToday(db, now);

  for (const b of db.businesses) {
    const s = b.sequence;
    if (!s || s.status !== 'active' || Date.parse(s.nextAt) > now.getTime()) continue;
    if (STOP_STAGES.includes(b.stage)) { stop(b, `Stage is ${b.stage}`); actions.push({ business: b.id, did: 'stopped', why: `Stage is ${b.stage}` }); continue; }
    if (isBlocked(db, b.email, b.phone)) { stop(b, 'Do not contact'); actions.push({ business: b.id, did: 'stopped', why: 'Do not contact' }); continue; }
    if (db.drafts.some((d) => d.business === b.id && d.status === 'pending')) { actions.push({ business: b.id, did: 'waiting', why: 'A draft is waiting for your yes' }); continue; }

    const seq = loadSequence(s.name);
    const step = seq.steps[s.step];
    const to = step.channel === 'email' ? b.email : b.phone;
    if (!to) { advance(b, seq); actions.push({ business: b.id, did: 'skipped', channel: step.channel, why: `No ${step.channel === 'email' ? 'email' : 'phone'}` }); continue; }
    if (step.channel === 'email' && !dryRun) {
      const why = await checkEmail(to);
      if (why) { advance(b, seq); actions.push({ business: b.id, did: 'skipped', channel: 'email', why }); continue; }
    }
    if (used[step.channel] >= ap.caps[step.channel]) { actions.push({ business: b.id, did: 'held', channel: step.channel, why: `Daily ${step.channel} limit reached` }); continue; }

    const vars = variables(b, cfg);
    const d = createDraft(db, b, cfg, { channel: step.channel, subject: step.subject ? fill(step.subject, vars) : '', body: fill(step.body, vars), to, source: `sequence:${seq.name}:${s.step + 1}` });
    advance(b, seq);

    const ready = dryRun || providers[step.channel]?.ready;
    if (ap.on && !d.problems.length && ready) {
      try {
        const r = await send(d, b, cfg, { dryRun });
        d.approvedAt = new Date().toISOString();
        d.approvedBy = 'autopilot';
        markSent(db, d, b, r);
        if (!r.dryRun) addCost(b, step.channel, cfg);
        used[step.channel]++;
        actions.push({ business: b.id, did: r.dryRun ? 'would send' : 'sent', channel: step.channel, draft: d.id });
      } catch (err) {
        d.problems.push(err.message);
        actions.push({ business: b.id, did: 'failed', channel: step.channel, draft: d.id, why: err.message });
      }
    } else {
      const why = d.problems.length ? d.problems[0] : !ap.on ? 'Autopilot is off: waiting for your yes' : `${step.channel} provider not set up`;
      actions.push({ business: b.id, did: 'drafted', channel: step.channel, draft: d.id, why });
    }
  }
  log(db, 'run', { actions: actions.length, dryRun });
  return { actions, autopilot: ap.on };
}
