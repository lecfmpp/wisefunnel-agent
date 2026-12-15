#!/usr/bin/env node
// wf — the WiseFunnel Agent command line.
// Your AI agent (Claude Code, Codex, Cursor…) runs these commands through the
// skills in /skills. You can run every one of them yourself too.
import { readFileSync, writeFileSync, mkdirSync, existsSync, cpSync, readdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import * as store from '../lib/store.mjs';
import { auditUrl, grade } from '../lib/audit.mjs';
import { render, listTemplates, pickTemplate, loadTemplate, siteData } from '../lib/render.mjs';
import { CHANNELS, nextDraftId, check, mailto, smsLink } from '../lib/drafts.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const VERSION = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version;

// ---------- output ----------
const useColor = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code) => (s) => (useColor ? `\x1b[${code}m${s}\x1b[0m` : String(s));
const c = { bold: paint(1), dim: paint(2), orange: paint('38;5;208'), green: paint(32), red: paint(31), yellow: paint(33), cyan: paint(36) };
const out = (s = '') => process.stdout.write(s + '\n');

function parse(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [k, inline] = a.slice(2).split('=');
      const next = argv[i + 1];
      if (inline !== undefined) args[k] = inline;
      else if (next === undefined || next.startsWith('--')) args[k] = true;
      else { args[k] = next; i++; }
    } else args._.push(a);
  }
  return args;
}

const args = parse(process.argv.slice(2));
const json = Boolean(args.json);
const emit = (data, human) => (json ? out(JSON.stringify(data, null, 2)) : human());

function scoreColor(score) {
  if (score >= 70) return c.green(score);
  if (score >= 45) return c.yellow(score);
  return c.red(score);
}

function need(value, message) {
  if (value === undefined || value === true || value === '') throw new Error(message);
  return value;
}

// ---------- commands ----------
const commands = {
  help() {
    out(`${c.orange('◆')} ${c.bold('WiseFunnel Agent')} ${c.dim('v' + VERSION)} — your web agency, run by your AI

${c.bold('Start')}
  wf init [--agency "Name" --name "You" --email you@x.com]   Make your workspace
  wf status                                                  Is everything ready?

${c.bold('Find and check')}
  wf add --name "Biz" --city "Town" --niche plumber [--website --phone --email --address --rating --reviews --services "a, b"]
  wf import leads.csv                                        Add many from a CSV
  wf list [--stage New]                                      Your pipeline
  wf show <id>                                               One business
  wf update <id> --services "a, b" --hours "…" …             Fix or add details
  wf audit <id|all|url>                                      Score their website 0–100

${c.bold('Build and write')}
  wf templates                                               Site templates
  wf build <id> [--template trades]                          One-file demo website
  wf draft <id> --channel email|sms|call --body "…" [--subject "…"]
  wf outbox                                                  Messages waiting for your yes
  wf approve <draft>    wf reject <draft>    wf sent <draft>

${c.bold('Follow through')}
  wf stage <id> <${store.STAGES.join('|')}>
  wf note <id> "text"      wf due      wf report
  wf dnc <email|phone>                                       Never contact again

${c.bold('Agents')}
  wf skills install [--host claude|codex|cursor|gemini] [--dir path]

Add --json to any command for machine-readable output.
Workspace: ${store.home()}  ${c.dim('(set WF_HOME to move it)')}`);
  },

  version() { out(VERSION); },

  init() {
    const { paths, config } = store.init({
      agency: args.agency, yourName: args.name, yourEmail: args.email, yourPhone: args.phone,
      offer: args.offer, priceFrom: args.price, country: args.country,
    });
    emit({ ok: true, paths, config }, () => {
      out(`${c.green('✓')} Workspace ready at ${c.bold(paths.root)}`);
      out(`  pipeline  ${paths.db}`);
      out(`  sites     ${paths.sites}`);
      out(`  outbox    ${paths.outbox}`);
      const missing = ['agency', 'yourName', 'yourEmail'].filter((k) => !config[k]);
      if (missing.length) out(c.yellow(`  Still to fill: ${missing.join(', ')} — wf init --agency "…" --name "…" --email "…"`));
    });
  },

  status() {
    const node = Number(process.versions.node.split('.')[0]);
    const checks = [
      { name: 'Node 18 or newer', ok: node >= 18, fix: 'Install Node 18+ from nodejs.org' },
      { name: 'Workspace', ok: store.isReady(), fix: 'wf init' },
    ];
    const cfg = store.config();
    checks.push({ name: 'Your agency name and email', ok: Boolean(cfg.agency && cfg.yourEmail), fix: 'wf init --agency "…" --name "…" --email "…"' });
    checks.push({ name: 'Site templates', ok: listTemplates().length > 0, fix: 'Reinstall: templates/ is missing' });
    const skillsAt = [join(homedir(), '.claude', 'skills', 'wf-quick-start'), join(homedir(), '.codex', 'skills', 'wf-quick-start')];
    const plugin = Boolean(process.env.CLAUDE_PLUGIN_ROOT);
    checks.push({ name: 'Skills where your agent reads them', ok: plugin || skillsAt.some(existsSync), fix: 'wf skills install', optional: true });
    const ready = checks.filter((x) => !x.optional).every((x) => x.ok);
    emit({ ready, checks }, () => {
      for (const x of checks) out(`${x.ok ? c.green('✓') : x.optional ? c.yellow('○') : c.red('✗')} ${x.name}${x.ok ? '' : c.dim('  → ' + x.fix)}`);
      out(ready ? c.green('\nReady. Ask your agent: "start WiseFunnel quick start".') : c.red('\nNot ready yet: run the commands above.'));
    });
  },

  add() {
    const db = store.load();
    const name = need(args.name, 'Give a name: wf add --name "Business" --city "Town" --niche "plumber"');
    const b = {
      id: store.uniqueId(db, name, args.city),
      name,
      niche: args.niche || '',
      city: args.city || '',
      address: args.address || '',
      website: args.website === true ? '' : (args.website || ''),
      phone: args.phone || '',
      email: args.email || '',
      rating: args.rating ? Number(args.rating) : '',
      reviews: args.reviews ? Number(args.reviews) : '',
      services: args.services || '',
      hours: args.hours || '',
      about: args.about || '',
      mapsUrl: args.maps || '',
      source: args.source || 'manual',
      stage: 'New',
      notes: [],
      createdAt: new Date().toISOString(),
    };
    if (db.businesses.some((x) => x.name.toLowerCase() === name.toLowerCase() && (x.city || '').toLowerCase() === (b.city || '').toLowerCase())) {
      throw new Error(`"${name}" in ${b.city || 'that city'} is already in your pipeline`);
    }
    db.businesses.push(b);
    store.log(db, 'added', { id: b.id, source: b.source });
    store.save(db);
    emit(b, () => out(`${c.green('+')} ${c.bold(b.name)} ${c.dim(b.id)}  ${b.website ? b.website : c.yellow('no website')}`));
  },

  update() {
    const db = store.load();
    const b = store.find(db, need(args._[1], 'wf update <id> --phone "…" --services "a, b" …'));
    const fields = { name: 'name', niche: 'niche', city: 'city', address: 'address', website: 'website', phone: 'phone', email: 'email', rating: 'rating', reviews: 'reviews', services: 'services', hours: 'hours', about: 'about', tagline: 'tagline', maps: 'mapsUrl' };
    const changed = [];
    for (const [flag, key] of Object.entries(fields)) {
      if (args[flag] === undefined) continue;
      const v = args[flag] === true ? '' : args[flag];
      b[key] = ['rating', 'reviews'].includes(key) && v !== '' ? Number(v) : v;
      changed.push(key);
    }
    if (!changed.length) throw new Error(`Nothing to change. Flags: --${Object.keys(fields).join(' --')}`);
    b.updatedAt = new Date().toISOString();
    store.log(db, 'updated', { id: b.id, fields: changed });
    store.save(db);
    emit(b, () => out(`${c.green('✓')} ${b.name}: ${changed.join(', ')} updated`));
  },

  import() {
    const file = need(args._[1], 'Give a CSV: wf import leads.csv');
    const rows = parseCsv(readFileSync(resolve(file), 'utf8'));
    const db = store.load();
    let added = 0, skipped = 0;
    for (const r of rows) {
      const name = r.name || r.business || r.title;
      if (!name || db.businesses.some((x) => x.name.toLowerCase() === name.toLowerCase())) { skipped++; continue; }
      db.businesses.push({
        id: store.uniqueId(db, name, r.city), name,
        niche: r.niche || r.category || '', city: r.city || '', address: r.address || '',
        website: r.website || r.url || '', phone: r.phone || '', email: r.email || '',
        rating: r.rating ? Number(r.rating) : '', reviews: r.reviews ? Number(r.reviews) : '',
        services: r.services || '', hours: r.hours || '', about: '', mapsUrl: r.maps || r.mapsurl || '',
        source: `csv:${file}`, stage: 'New', notes: [], createdAt: new Date().toISOString(),
      });
      added++;
    }
    store.log(db, 'imported', { file, added, skipped });
    store.save(db);
    emit({ added, skipped }, () => out(`${c.green('+')} ${added} added, ${skipped} skipped (duplicates or no name)`));
  },

  list() {
    const db = store.load();
    let items = db.businesses;
    if (args.stage) items = items.filter((b) => b.stage.toLowerCase() === String(args.stage).toLowerCase());
    emit(items, () => {
      if (!items.length) return out(c.dim('Nothing here yet. Ask your agent to find businesses, or: wf add --name …'));
      out(c.dim(pad('ID', 30) + pad('BUSINESS', 30) + pad('SCORE', 7) + pad('STAGE', 12) + 'WEBSITE'));
      for (const b of items) {
        const s = b.audit ? pad(String(b.audit.score), 7) : pad('–', 7);
        out(pad(b.id, 30) + pad(b.name, 30) + (b.audit ? scoreColor(s) : c.dim(s)) + pad(b.stage, 12) + (b.website || c.yellow('none')));
      }
      out(c.dim(`\n${items.length} business${items.length === 1 ? '' : 'es'}`));
    });
  },

  show() {
    const db = store.load();
    const b = store.find(db, need(args._[1], 'wf show <id>'));
    emit(b, () => {
      out(`${c.bold(b.name)}  ${c.dim(b.id)}  ${c.orange(b.stage)}`);
      for (const k of ['niche', 'city', 'address', 'website', 'phone', 'email', 'rating', 'reviews', 'services']) if (b[k]) out(`  ${pad(k, 10)}${b[k]}`);
      if (b.audit) {
        out(`\n  Website score ${scoreColor(b.audit.score)}/100 (${grade(b.audit.score)}) — ${b.audit.summary}`);
        for (const f of b.audit.findings.filter((x) => !x.ok)) out(`   ${c.red('✗')} ${f.text}`);
      }
      if (b.site) out(`\n  Demo site  ${b.site.path}`);
      for (const n of b.notes || []) out(`  ${c.dim(n.at.slice(0, 10))} ${n.text}`);
    });
  },

  async audit() {
    const ref = need(args._[1], 'wf audit <id|all|https://site.com>');
    if (/^https?:\/\//.test(ref) || (ref.includes('.') && !store.isReady())) {
      const r = await auditUrl(ref);
      return emit(r, () => printAudit(ref, r));
    }
    const db = store.load();
    const targets = ref === 'all' ? db.businesses.filter((b) => !b.audit) : [store.find(db, ref)];
    const results = [];
    for (const b of targets) {
      if (!json) out(c.dim(`Checking ${b.name}${b.website ? ' — ' + b.website : ''} …`));
      b.audit = await auditUrl(b.website);
      if (b.stage === 'New') b.stage = 'Audited';
      store.log(db, 'audited', { id: b.id, score: b.audit.score });
      results.push({ id: b.id, name: b.name, ...b.audit });
      if (!json) printAudit(b.name, b.audit);
    }
    store.save(db);
    if (json) out(JSON.stringify(results, null, 2));
  },

  templates() {
    const t = listTemplates();
    emit(t, () => { for (const x of t) out(`${c.bold(pad(x.name, 10))}${x.description}  ${c.dim('(' + x.niches.slice(0, 6).join(', ') + '…)')}`); });
  },

  build() {
    const db = store.load();
    const cfg = store.config();
    const b = store.find(db, need(args._[1], 'wf build <id> [--template trades]'));
    const template = args.template || pickTemplate(b.niche);
    const html = render(loadTemplate(template), siteData(b, cfg));
    const dir = join(store.paths().sites, b.id);
    mkdirSync(dir, { recursive: true });
    const file = join(dir, 'index.html');
    writeFileSync(file, html);
    b.site = { template, path: file, builtAt: new Date().toISOString() };
    if (['New', 'Audited'].includes(b.stage)) b.stage = 'Demo built';
    store.log(db, 'built', { id: b.id, template });
    store.save(db);
    emit(b.site, () => {
      out(`${c.green('✓')} Demo site for ${c.bold(b.name)} (${template})`);
      out(`  ${file}`);
      out(c.dim(`  Open it: open "${file}"   ·   Host it free: drag the folder onto app.netlify.com/drop`));
    });
  },

  draft() {
    const db = store.load();
    const cfg = store.config();
    const b = store.find(db, need(args._[1], 'wf draft <id> --channel email --subject "…" --body "…"'));
    const channel = String(args.channel || 'email');
    if (!CHANNELS.includes(channel)) throw new Error(`--channel must be one of ${CHANNELS.join(', ')}`);
    let body = args.body === true ? '' : args.body;
    if (args['body-file']) body = readFileSync(resolve(args['body-file']), 'utf8');
    need(body, 'Give the message: --body "…" or --body-file draft.txt');
    const to = args.to || (channel === 'email' ? b.email : b.phone);
    if (store.isBlocked(db, to, b.email, b.phone)) throw new Error(`${b.name} is on your do-not-contact list`);
    const draft = {
      id: nextDraftId(db), business: b.id, channel, to: to || '', subject: args.subject === true ? '' : (args.subject || ''),
      body: String(body).replace(/\\n/g, '\n').trim(), status: 'pending', createdAt: new Date().toISOString(),
    };
    draft.problems = check(draft, cfg);
    if (!draft.to && channel !== 'call') draft.problems.push(`No ${channel === 'email' ? 'email address' : 'phone number'} for this business yet`);
    db.drafts.push(draft);
    writeFileSync(join(store.paths().outbox, `${draft.id}-${b.id}-${channel}.txt`), `${draft.subject ? 'Subject: ' + draft.subject + '\n\n' : ''}${draft.body}\n`);
    store.log(db, 'drafted', { id: draft.id, business: b.id, channel });
    store.save(db);
    emit(draft, () => {
      out(`${c.orange('✋')} Draft ${c.bold(draft.id)} for ${b.name} is waiting for your yes`);
      printDraft(draft);
      out(c.dim(`  Approve: wf approve ${draft.id}   ·   Change it: tell your agent what to fix`));
    });
  },

  outbox() {
    const db = store.load();
    const items = db.drafts.filter((d) => (args.all ? true : d.status === 'pending' || d.status === 'approved'));
    emit(items, () => {
      if (!items.length) return out(c.dim('Outbox is empty.'));
      for (const d of items) {
        const b = db.businesses.find((x) => x.id === d.business);
        out(`${c.bold(d.id)} ${pad(d.status, 9)} ${pad(d.channel, 6)} ${b?.name || d.business}`);
        printDraft(d);
      }
    });
  },

  approve() {
    const db = store.load();
    const d = findDraft(db);
    if (d.problems?.length && !args.force) {
      throw new Error(`Draft ${d.id} has problems to fix first:\n  - ${d.problems.join('\n  - ')}\n(Use --force only if you are sure.)`);
    }
    const b = store.find(db, d.business);
    if (store.isBlocked(db, d.to, b.email, b.phone)) throw new Error(`${b.name} is on your do-not-contact list`);
    d.status = 'approved';
    d.approvedAt = new Date().toISOString();
    d.approvedBy = args.by || process.env.USER || 'you';
    const link = d.channel === 'email' ? mailto(d.to, d.subject, d.body) : d.channel === 'sms' ? smsLink(d.to, d.body) : '';
    store.log(db, 'approved', { id: d.id, by: d.approvedBy });
    store.save(db);
    emit({ ...d, link }, () => {
      out(`${c.green('✓')} Approved ${d.id}. Send it from your own ${d.channel === 'call' ? 'phone' : d.channel === 'sms' ? 'phone' : 'mailbox'}:`);
      if (link) out(`  ${c.cyan(link.slice(0, 160))}${link.length > 160 ? '…' : ''}`);
      out(c.dim(`  Then: wf sent ${d.id}`));
    });
  },

  reject() {
    const db = store.load();
    const d = findDraft(db);
    d.status = 'rejected';
    d.reason = args._.slice(2).join(' ') || args.reason || '';
    store.log(db, 'rejected', { id: d.id, reason: d.reason });
    store.save(db);
    emit(d, () => out(`${c.red('✗')} Rejected ${d.id}${d.reason ? ': ' + d.reason : ''}`));
  },

  sent() {
    const db = store.load();
    const d = findDraft(db);
    if (d.status !== 'approved') throw new Error(`Draft ${d.id} is ${d.status}. Only approved drafts can be marked sent.`);
    d.status = 'sent';
    d.sentAt = new Date().toISOString();
    const b = store.find(db, d.business);
    if (store.STAGES.indexOf(b.stage) < store.STAGES.indexOf('Contacted')) b.stage = 'Contacted';
    b.contactedAt = b.contactedAt || d.sentAt;
    b.lastTouchAt = d.sentAt;
    store.log(db, 'sent', { id: d.id, business: b.id, channel: d.channel });
    store.save(db);
    emit(d, () => out(`${c.green('✓')} ${b.name} → Contacted. Follow-up due in 3 days (wf due).`));
  },

  stage() {
    const db = store.load();
    const b = store.find(db, need(args._[1], 'wf stage <id> <stage>'));
    const want = need(args._.slice(2).join(' '), `Stages: ${store.STAGES.join(', ')}`);
    const stage = store.STAGES.find((s) => s.toLowerCase() === want.toLowerCase());
    if (!stage) throw new Error(`Unknown stage "${want}". Stages: ${store.STAGES.join(', ')}`);
    b.stage = stage;
    b.lastTouchAt = new Date().toISOString();
    store.log(db, 'stage', { id: b.id, stage });
    store.save(db);
    emit(b, () => out(`${c.green('✓')} ${b.name} → ${c.orange(stage)}`));
  },

  note() {
    const db = store.load();
    const b = store.find(db, need(args._[1], 'wf note <id> "text"'));
    const text = need(args._.slice(2).join(' '), 'wf note <id> "text"');
    (b.notes ||= []).push({ at: new Date().toISOString(), text });
    store.save(db);
    emit(b.notes, () => out(`${c.green('✓')} Note saved on ${b.name}`));
  },

  due() {
    const db = store.load();
    const now = Date.now();
    const day = 86400000;
    const due = db.businesses
      .filter((b) => ['Contacted', 'Proposal'].includes(b.stage) && b.lastTouchAt)
      .map((b) => {
        const touches = db.drafts.filter((d) => d.business === b.id && d.status === 'sent').length;
        const wait = [3, 4, 7][Math.min(touches - 1, 2)] ?? 3;
        return { id: b.id, name: b.name, stage: b.stage, touches, dueAt: new Date(Date.parse(b.lastTouchAt) + wait * day).toISOString() };
      })
      .filter((x) => x.touches < 4 && Date.parse(x.dueAt) <= now + (args.days ? Number(args.days) * day : 0));
    emit(due, () => {
      if (!due.length) return out(c.dim('No follow-ups due. After 4 touches with no reply, move a business to Lost.'));
      for (const x of due) out(`${c.yellow('●')} ${pad(x.name, 30)} touch ${x.touches + 1} of 4  ${c.dim(x.stage)}`);
    });
  },

  dnc() {
    const db = store.load();
    const contact = need(args._[1], 'wf dnc <email|phone>');
    if (!db.dnc.includes(contact)) db.dnc.push(contact);
    for (const d of db.drafts) if (d.status === 'pending' && d.to === contact) d.status = 'rejected';
    store.log(db, 'dnc', { contact });
    store.save(db);
    emit(db.dnc, () => out(`${c.green('✓')} ${contact} will never be contacted again.`));
  },

  report() {
    const db = store.load();
    const by = Object.fromEntries(store.STAGES.map((s) => [s, db.businesses.filter((b) => b.stage === s).length]));
    const scored = db.businesses.filter((b) => b.audit);
    const avg = scored.length ? Math.round(scored.reduce((a, b) => a + b.audit.score, 0) / scored.length) : null;
    const sent = db.drafts.filter((d) => d.status === 'sent').length;
    const replied = by.Replied + by.Meeting + by.Proposal + by.Won;
    const data = { stages: by, businesses: db.businesses.length, averageScore: avg, sent, replyRate: sent ? Math.round((replied / Math.max(1, by.Contacted + replied + by.Lost)) * 100) : null, won: by.Won };
    emit(data, () => {
      out(c.bold('Pipeline'));
      for (const s of store.STAGES) out(`  ${pad(s, 12)}${'█'.repeat(by[s])}${by[s] ? ' ' + by[s] : c.dim(' 0')}`);
      out(`\n  Average website score ${avg ?? '–'}  ·  Messages sent ${sent}  ·  Won ${by.Won}`);
    });
  },

  skills() {
    if (args._[1] !== 'install') throw new Error('wf skills install [--host claude|codex|cursor|gemini] [--dir path]');
    const host = String(args.host || 'claude');
    const dirs = { claude: ['.claude', 'skills'], codex: ['.codex', 'skills'], cursor: ['.cursor', 'skills'], gemini: ['.gemini', 'skills'] };
    if (!args.dir && !dirs[host]) throw new Error(`Unknown host "${host}". Use --dir for any other agent.`);
    const target = args.dir ? resolve(args.dir) : join(homedir(), ...dirs[host]);
    mkdirSync(target, { recursive: true });
    const names = readdirSync(join(ROOT, 'skills'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
    for (const n of names) cpSync(join(ROOT, 'skills', n), join(target, n), { recursive: true });
    emit({ target, skills: names }, () => {
      out(`${c.green('✓')} ${names.length} skills copied to ${target}`);
      out(c.dim('  Restart your agent, then ask: "start WiseFunnel quick start"'));
    });
  },
};

// ---------- helpers ----------
function pad(s, n) { s = String(s ?? ''); return s.length >= n ? s.slice(0, n - 2) + '… ' : s + ' '.repeat(n - s.length); }

function findDraft(db) {
  const id = need(args._[1], 'Give a draft id, e.g. d1 (see: wf outbox)');
  const d = db.drafts.find((x) => x.id === id);
  if (!d) throw new Error(`No draft "${id}". See: wf outbox`);
  return d;
}

function printAudit(name, r) {
  out(`${c.bold(name)}  ${scoreColor(r.score)}/100 ${c.dim('grade ' + grade(r.score))}  ${r.summary || ''}`);
  for (const f of r.findings) out(`  ${f.ok ? c.green('✓') : c.red('✗')} ${f.text}${f.ok ? '' : c.dim(`  (−${f.of - f.points})`)}`);
  if (r.ms) out(c.dim(`  loaded in ${(r.ms / 1000).toFixed(1)}s`));
}

function printDraft(d) {
  out(c.dim(`  to: ${d.to || '—'}`));
  if (d.subject) out(`  ${c.bold('Subject:')} ${d.subject}`);
  for (const line of d.body.split('\n')) out(`  │ ${line}`);
  for (const p of d.problems || []) out(`  ${c.yellow('!')} ${p}`);
}

function parseCsv(text) {
  const rows = [];
  let row = [], field = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') q = false;
      else field += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((x) => x !== '')) rows.push(row);
      row = [];
    } else field += ch;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows;
  const keys = head.map((h) => h.trim().toLowerCase().replace(/\s+/g, ''));
  return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] || '').trim()])));
}

// ---------- run ----------
const name = args._[0] || (args.version ? 'version' : 'help');
const cmd = commands[name];
try {
  if (!cmd) throw new Error(`Unknown command "${name}". Run: wf help`);
  await cmd();
} catch (err) {
  if (json) out(JSON.stringify({ error: err.message }));
  else process.stderr.write(`${c.red('✗')} ${err.message}\n`);
  process.exit(1);
}
