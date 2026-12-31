import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

process.env.WF_HOME = mkdtempSync(join(tmpdir(), 'wf-engine-'));
const store = await import('../lib/store.mjs');
const money = await import('../lib/money.mjs');
const { fit, icp } = await import('../lib/icp.mjs');
const seq = await import('../lib/sequences.mjs');
const { run } = await import('../lib/autopilot.mjs');

store.init({ agency: 'Northlight Marketing', yourName: 'Sam', yourEmail: 'sam@example.com', booking: 'https://cal.example/sam' });
const cfg = () => store.config();
const biz = (over = {}) => ({ id: 'b' + Math.random().toString(36).slice(2, 7), name: 'Sample Roofing', city: 'Kitchener', niche: 'roofer', website: '', email: 'owner@roof.test', phone: '+15195550100', rating: 4.7, reviews: 64, stage: 'New', notes: [], ...over });

test('gaps turn into services you can sell', () => {
  const ops = money.opportunities(biz({ reviews: 12 })).map((o) => o.service);
  assert.ok(ops.includes('website'));
  assert.ok(ops.includes('reviews'));
  assert.ok(ops.includes('google-ads'));
});

test('pipeline value, forecast and recurring revenue', () => {
  const db = { businesses: [
    biz({ stage: 'Meeting', deals: [{ service: 'website', setup: 1500, monthly: 99, status: 'open' }] }),
    biz({ stage: 'Won', deals: [{ service: 'website', setup: 1500, monthly: 99, status: 'won' }, { service: 'google-ads', setup: 0, monthly: 500, status: 'open' }], spent: [{ usd: 1.07 }] }),
  ] };
  const s = money.summary(db);
  assert.equal(s.pipeline, 2688 + 6000);
  assert.equal(s.weighted, Math.round((2688 * 0.4 + 6000 * money.UPSELL_ODDS) * 100) / 100);
  assert.equal(s.mrr, 99);
  assert.equal(s.wonSetup, 1500);
  assert.equal(s.spent, 1.07);
});

test('ideal-client fit favours good businesses with weak websites', () => {
  const rules = icp({ icp: { niches: ['roofer'], cities: ['Kitchener'] } });
  assert.ok(fit(biz(), rules).score >= 90);
  const strong = biz({ website: 'https://x.test', audit: { score: 92, findings: [] } });
  assert.ok(fit(strong, rules).score < fit(biz(), rules).score);
  assert.ok(fit(biz({ niche: 'dentist' }), rules).misses.length > 0);
});

test('sequence text fills in and leaves no placeholders', () => {
  const b = biz({ site: { url: 'https://demo.test/roof' } });
  const s = seq.loadSequence('default');
  for (const step of s.steps) {
    const text = seq.fill((step.subject || '') + step.body, seq.variables(b, cfg()));
    assert.doesNotMatch(text, /\{\{/);
  }
  assert.match(seq.fill(s.steps[0].body, seq.variables(b, cfg())), /https:\/\/demo\.test\/roof/);
  assert.match(seq.fill(s.steps[1].body, seq.variables(b, cfg())), /AI assistant/);
});

test('autopilot off: drafts wait for a yes, nothing is sent', async () => {
  const db = { businesses: [biz()], drafts: [], dnc: [], history: [] };
  seq.enroll(db.businesses[0], seq.loadSequence('default'), new Date('2026-12-14T09:00:00'));
  let sent = 0;
  const r = await run(db, cfg(), { now: new Date('2026-12-14T10:00:00'), send: async () => { sent++; return {}; }, providers: { email: { ready: true } }, checkEmail: async () => '' });
  assert.equal(sent, 0);
  assert.equal(r.actions[0].did, 'drafted');
  assert.equal(db.drafts[0].status, 'pending');
});

test('autopilot on: sends, respects hours, replies and do-not-contact', async () => {
  store.setConfig({ autopilot: { on: true } });
  const ready = { email: { ready: true }, sms: { ready: true }, call: { ready: true } };
  const db = { businesses: [biz(), biz({ stage: 'Replied' }), biz({ email: 'no@roof.test' })], drafts: [], dnc: ['no@roof.test'], history: [] };
  for (const b of db.businesses) seq.enroll(b, seq.loadSequence('default'), new Date('2026-12-14T09:00:00'));
  const calls = [];
  const send = async (d) => { calls.push(d.channel); return { id: 'x1', provider: 'test' }; };

  const night = await run(db, cfg(), { now: new Date('2026-12-14T22:00:00'), send, providers: ready, checkEmail: async () => '' });
  assert.equal(night.skipped, 'Outside working hours');

  const r = await run(db, cfg(), { now: new Date('2026-12-14T10:00:00'), send, providers: ready, checkEmail: async () => '' });
  assert.deepEqual(calls, ['email']);
  assert.deepEqual(r.actions.map((a) => a.did).sort(), ['sent', 'stopped', 'stopped']);
  assert.equal(db.businesses[0].stage, 'Contacted');
  assert.equal(db.businesses[0].sequence.step, 1);

  await run(db, cfg(), { now: new Date('2026-12-15T10:00:00'), send, providers: ready, checkEmail: async () => '' });
  assert.deepEqual(calls, ['email', 'call']);
  store.setConfig({ autopilot: { on: false } });
});

test('an address that cannot receive email is skipped and the sequence goes on', async () => {
  const db = { businesses: [biz()], drafts: [], dnc: [], history: [] };
  seq.enroll(db.businesses[0], seq.loadSequence('default'), new Date('2026-12-14T09:00:00'));
  const r = await run(db, cfg(), { now: new Date('2026-12-14T10:00:00'), providers: {}, checkEmail: async () => 'roof.test does not receive email' });
  assert.equal(r.actions[0].did, 'skipped');
  assert.equal(db.drafts.length, 0);
  assert.equal(db.businesses[0].sequence.step, 1);
});

test('a sequence claims only what is true: no draft site without a link, no gap nobody checked', () => {
  const s = seq.loadSequence('default');
  const text = (b) => s.steps.map((x) => seq.fill((x.subject || '') + ' ' + x.body, seq.variables(b, cfg()))).join('\n');
  assert.doesNotMatch(text(biz()), /I built|made a free draft|made Sample|is still up/);
  assert.match(text(biz({ site: { url: 'https://demo.test/roof' } })), /I built you a free draft/);
  assert.equal(seq.variables(biz({ website: 'https://x.test' }), cfg()).finding, '');
  assert.equal(seq.variables(biz({ website: 'https://x.test', audit: { score: null, unread: true, findings: [] } }), cfg()).finding, '');
  assert.ok(s.steps.every((x) => !/^re:/i.test(x.subject || '')));
});

test('a website nobody could read is not sold as a weak one', () => {
  const unread = biz({ website: 'https://x.test', audit: { score: null, unread: true, findings: [] } });
  assert.ok(!money.opportunities(unread).some((o) => o.service === 'website'));
});

test('a job title is never used as a first name', () => {
  for (const o of ['', undefined, 'Owner', 'owner / manager', 'The Owner', 'N/A', 'General Manager']) assert.equal(seq.firstName(o), 'there', o);
  assert.equal(seq.firstName('Tyler Cross'), 'Tyler');
  assert.equal(seq.firstName('Dr. Khulood Murad'), 'Dr. Murad');
});
