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
import { CHANNELS, mailto, smsLink, createDraft, markSent } from '../lib/drafts.mjs';
import * as money from '../lib/money.mjs';
import * as providers from '../lib/providers.mjs';
import { icp as icpRules, fit, fitLabel } from '../lib/icp.mjs';
import { listSequences, loadSequence, enroll, stop as stopSequence } from '../lib/sequences.mjs';
import { run as runAutopilot, settings as autopilotSettings } from '../lib/autopilot.mjs';
import { searchPlaces } from '../lib/find.mjs';
import { dashboard } from '../lib/dashboard.mjs';

// Public sites built with WiseFunnel, to show what is possible. Sample businesses.
const WISEFUNNEL_GALLERY = [
  { name: 'Clearlane Power Washing (scroll film)', url: 'https://wiseform.io/s/clearlane-power-washing' },
  { name: 'How a scroll-film site is made', url: 'https://wisefunnel.io/templates/scroll-film' },
  { name: 'Power washing template breakdown', url: 'https://wisefunnel.io/templates/scroll-film-power-washing' },
  { name: 'Detailing template breakdown', url: 'https://wisefunnel.io/templates/scroll-film-detailing' },
  { name: 'All templates', url: 'https://wisefunnel.io/templates' },
];

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const VERSION = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version;

// Where each agent reads personal skills. ~/.agents/skills is the shared Agent Skills folder:
// one copy there serves every agent below except Claude Code.
const SHARED_SKILLS = ['.agents', 'skills'];
const SKILL_HOSTS = { claude: ['.claude', 'skills'], codex: SHARED_SKILLS, cursor: SHARED_SKILLS, antigravity: SHARED_SKILLS, gemini: SHARED_SKILLS };
// Folders that builds from before the launch wrote to. The agents may still read them, so a leftover copy can show every skill twice.
const OLD_SKILL_DIRS = { codex: ['.codex', 'skills'], cursor: ['.cursor', 'skills'], gemini: ['.gemini', 'skills'] };
const SKILLS_USAGE = `wf skills install [--host ${Object.keys(SKILL_HOSTS).join('|')}] [--dir path]`;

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
    out(`${c.orange('◆')} ${c.bold('WiseFunnel Agent')} ${c.dim('v' + VERSION)} — your marketing agency, run by your AI

${c.bold('Start')}
  wf init --agency "Name" --name "You" --email you@x.com [--booking https://cal.com/you]
  wf status        Is everything ready?        wf providers     Which senders are set up

${c.bold('1 · Find the right businesses')}
  wf icp [set --niches "roofer, plumber" --cities "Kitchener" --min-reviews 20]
  wf find --niche roofer --city "Kitchener, ON"             Google Places (your key)
  wf add --name "Biz" --city "Town" --niche plumber [--website --phone --email …]
  wf import leads.csv      wf audit <id|all|url>      wf fit [all]

${c.bold('2 · Reach out on autopilot')}
  wf sequences                                               Email, AI call and text steps
  wf enroll <id|all> [--min-fit 60]                          Start a sequence
  wf run [--dry-run]                                         Do everything that is due now
  wf autopilot on --accept-responsibility | off | set --hours 9-17 --cap-call 15
  wf outbox    wf approve <draft> [--send]    wf send <draft>    wf reject <draft>
  wf draft <id> --channel email|sms|call --body "…" [--subject "…"]

${c.bold('3 · Book, build, close')}
  wf reply <id> --intent interested|question|not-now|stop    Stops the sequence
  wf meeting <id> --at "2026-12-18 10:00"                    Calendar file in your outbox
  wf calls sync                                              Read back AI call results
  wf templates    wf build <id> [--template trades]          Demo site to impress them
  wf offer <id> <service…> | --suggest    wf won <id>    wf lost <id>

${c.bold('4 · Money and pipeline')}
  wf services [set website --setup 1500 --monthly 99]        What you sell
  wf costs [set call 0.60]                                   What each action costs you
  wf report      wf dashboard      wf list [--stage New]      wf show <id>
  wf stage <id> <stage>    wf note <id> "…"    wf due    wf dnc <email|phone>
  wf showcase    wf update <id> --site-url https://… --owner "First Last" …

${c.bold('Agents')}
  ${SKILLS_USAGE}

Add --json to any command for machine-readable output.
Workspace: ${store.home()}  ${c.dim('(set WF_HOME to move it)')}`);
  },

  version() { out(VERSION); },

  init() {
    const { paths, config } = store.init({
      agency: args.agency, yourName: args.name, yourEmail: args.email, yourPhone: args.phone,
      offer: args.offer, priceFrom: args.price, country: args.country, booking: args.booking,
      showcase: typeof args.showcase === 'string' ? args.showcase.split(',').map((x) => x.trim()).filter(Boolean) : undefined,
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
    const skillsAt = [...Object.values(SKILL_HOSTS), ...Object.values(OLD_SKILL_DIRS)].map((d) => join(homedir(), ...d, 'wf-quick-start'));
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
    emit(b, () => out(`${c.green('+')} ${c.bold(b.name)} ${c.dim(b.id)}  ${b.website ? b.website : c.yellow('no website saved: look them up before you tell them they have none')}`));
  },

  update() {
    const db = store.load();
    const b = store.find(db, need(args._[1], 'wf update <id> --phone "…" --services "a, b" …'));
    const fields = { name: 'name', niche: 'niche', city: 'city', address: 'address', website: 'website', phone: 'phone', email: 'email', rating: 'rating', reviews: 'reviews', services: 'services', hours: 'hours', about: 'about', tagline: 'tagline', maps: 'mapsUrl', owner: 'owner' };
    const changed = [];
    for (const [flag, key] of Object.entries(fields)) {
      if (args[flag] === undefined) continue;
      const v = args[flag] === true ? '' : args[flag];
      b[key] = ['rating', 'reviews'].includes(key) && v !== '' ? Number(v) : v;
      changed.push(key);
    }
    if (typeof args['site-url'] === 'string') { b.site = { ...(b.site || {}), url: args['site-url'] }; changed.push('site.url'); }
    if (!changed.length) throw new Error(`Nothing to change. Flags: --${Object.keys(fields).join(' --')} --site-url`);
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
        const s = b.audit ? pad(String(b.audit.score ?? '?'), 7) : pad('–', 7);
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
        out(b.audit.unread ? `\n  Website ${b.audit.summary.toLowerCase()}` : `\n  Website score ${scoreColor(b.audit.score)}/100 (${grade(b.audit.score)}) — ${b.audit.summary}`);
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
    const targets = ref === 'all' ? db.businesses.filter((b) => !b.audit || b.audit.unread) : [store.find(db, ref)];
    const results = [];
    for (const b of targets) {
      if (!json) out(c.dim(`Checking ${b.name}${b.website ? ' — ' + b.website : ''} …`));
      b.audit = await auditUrl(b.website);
      if (b.website) money.addCost(b, 'audit', store.config());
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
    b.site = { ...(b.site || {}), template, path: file, builtAt: new Date().toISOString() };
    money.addCost(b, 'build', cfg);
    if (['New', 'Audited'].includes(b.stage)) b.stage = 'Demo built';
    store.log(db, 'built', { id: b.id, template });
    store.save(db);
    emit(b.site, () => {
      out(`${c.green('✓')} Demo site for ${c.bold(b.name)} (${template})`);
      out(`  ${file}`);
      out(c.dim(`  Open it: open "${file}"   ·   Host it free: drag the folder onto app.netlify.com/drop`));
      out(c.dim(`  Hosted it? wf update ${b.id} --site-url https://…  (messages then link to it)`));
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
    const draft = createDraft(db, b, cfg, { channel, subject: args.subject === true ? '' : (args.subject || ''), body, to });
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

  async approve() {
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
    if (args.send) {
      const r = await providers.send(d, b, store.config(), { dryRun: Boolean(args['dry-run']) });
      markSent(db, d, b, r);
      if (!r.dryRun) money.addCost(b, d.channel, store.config());
      store.save(db);
      return emit({ ...d, result: r }, () => out(`${c.green('↗')} Approved and ${r.dryRun ? 'dry-run sent' : 'sent'} ${d.id} via ${r.provider}`));
    }
    store.save(db);
    emit({ ...d, link }, () => {
      out(`${c.green('✓')} Approved ${d.id}. Send it from your own ${d.channel === 'call' ? 'phone' : d.channel === 'sms' ? 'phone' : 'mailbox'}:`);
      if (link) out(`  ${c.cyan(link.slice(0, 160))}${link.length > 160 ? '…' : ''}`);
      out(c.dim(`  Then: wf sent ${d.id}   ·   Or send it through your provider: wf send ${d.id}`));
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
    const b = store.find(db, d.business);
    markSent(db, d, b);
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
    const scored = db.businesses.filter((b) => b.audit?.score != null);
    const avg = scored.length ? Math.round(scored.reduce((a, b) => a + b.audit.score, 0) / scored.length) : null;
    const sent = db.drafts.filter((d) => d.status === 'sent').length;
    const replied = by.Replied + by.Meeting + by.Proposal + by.Won;
    const m = money.summary(db);
    const data = { money: m, stages: by, businesses: db.businesses.length, averageScore: avg, sent, replyRate: sent ? Math.round((replied / Math.max(1, by.Contacted + replied + by.Lost)) * 100) : null, won: by.Won };
    emit(data, () => {
      out(c.bold('Pipeline'));
      for (const s of store.STAGES) out(`  ${pad(s, 12)}${'█'.repeat(by[s])}${by[s] ? ' ' + by[s] : c.dim(' 0')}`);
      out(`\n  Average website score ${avg ?? '–'}  ·  Messages sent ${sent}  ·  Won ${by.Won}`);
      out(c.bold('\nMoney'));
      out(`  Open pipeline     ${money.usd(m.pipeline)}  ${c.dim('(' + m.openDeals + ' offers, first-year value)')}`);
      out(`  Weighted forecast ${money.usd(m.weighted)}`);
      out(`  Recurring         ${c.orange(money.usd(m.mrr) + '/mo')}  ${c.dim('+ ' + money.usd(m.wonSetup) + ' setup fees won')}`);
      out(`  Spent             ${money.usd(m.spent)}${m.returnOnSpend ? c.dim('  → ' + m.returnOnSpend.toLocaleString('en-US') + '× return') : ''}`);
      out(c.dim('  See it all: wf dashboard'));
    });
  },

  async find() {
    const niche = need(args.niche, 'wf find --niche "roofer" --city "Kitchener, ON" [--limit 20]');
    const city = need(args.city, 'wf find --niche "roofer" --city "Kitchener, ON" [--limit 20]');
    const limit = Math.min(60, Number(args.limit) || 20);
    const found = await searchPlaces({ niche, city, limit, key: providers.env().GOOGLE_PLACES_API_KEY });
    const db = store.load();
    const cfg = store.config();
    const added = [];
    for (const p of found) {
      if (!p.name || db.businesses.some((x) => (x.placeId && x.placeId === p.placeId) || (x.name.toLowerCase() === p.name.toLowerCase() && (x.city || '').toLowerCase() === city.toLowerCase()))) continue;
      const b = { id: store.uniqueId(db, p.name, city), ...p, email: '', services: '', hours: '', about: '', source: 'google-places', stage: 'New', notes: [], createdAt: new Date().toISOString() };
      db.businesses.push(b);
      added.push(b);
    }
    if (added[0]) money.addCost(added[0], 'search', cfg, Math.ceil(found.length / 20));
    store.log(db, 'found', { niche, city, found: found.length, added: added.length });
    store.save(db);
    emit({ found: found.length, added }, () => {
      out(`${c.green('+')} ${added.length} new of ${found.length} found for "${niche}" in ${city}`);
      for (const b of added) out(`  ${pad(b.name, 34)}${b.rating ? b.rating + '★ ' + pad('(' + b.reviews + ')', 7) : pad('', 10)}${b.website || c.yellow('no website')}`);
      out(c.dim('  Next: wf audit all, then wf fit'));
    });
  },

  icp() {
    const cfg = store.config();
    if (args._[1] === 'set') {
      const list = (v) => String(v).split(',').map((x) => x.trim()).filter(Boolean);
      const next = { ...(cfg.icp || {}) };
      if (args.niches) next.niches = list(args.niches);
      if (args.cities) next.cities = list(args.cities);
      if (args['min-rating']) next.minRating = Number(args['min-rating']);
      if (args['min-reviews']) next.minReviews = Number(args['min-reviews']);
      if (args['max-score']) next.maxWebsiteScore = Number(args['max-score']);
      store.setConfig({ icp: next });
    }
    const rules = icpRules(store.config());
    emit(rules, () => {
      out(c.bold('Your ideal client'));
      out(`  Niches        ${rules.niches.join(', ') || c.dim('any')}`);
      out(`  Cities        ${rules.cities.join(', ') || c.dim('any')}`);
      out(`  Google        ${rules.minRating}★ or better, ${rules.minReviews}+ reviews`);
      out(`  Website       scores ${rules.maxWebsiteScore}/100 or less (or none)`);
      out(c.dim('  Change it: wf icp set --niches "roofer, plumber" --cities "Kitchener" --min-reviews 20'));
    });
  },

  fit() {
    const db = store.load();
    const rules = icpRules(store.config());
    const targets = !args._[1] || args._[1] === 'all' ? db.businesses : [store.find(db, args._[1])];
    for (const b of targets) b.fit = { ...fit(b, rules), at: new Date().toISOString() };
    store.save(db);
    const rows = targets.map((b) => ({ id: b.id, name: b.name, fit: b.fit.score, label: fitLabel(b.fit.score), reasons: b.fit.reasons, misses: b.fit.misses, offers: money.opportunities(b).map((o) => o.service) })).sort((a, b) => b.fit - a.fit);
    emit(rows, () => {
      for (const r of rows) out(`${pad(r.fit, 5)}${pad(r.label, 7)}${pad(r.name, 32)}${c.dim(r.reasons.join(' · '))}${r.misses.length ? c.yellow('  ✗ ' + r.misses.join(' · ')) : ''}`);
      out(c.dim('\n  60+ is a good fit. Next: wf enroll all --min-fit 60'));
    });
  },

  services() {
    if (args._[1] === 'set') {
      const key = need(args._[2], 'wf services set <key> --setup 1500 --monthly 99 [--label "…" --pitch "…"]');
      const cfg = store.config();
      const cur = { ...(cfg.services || {}) };
      cur[key] = { ...(cur[key] || {}), ...(args.setup !== undefined ? { setup: Number(args.setup) } : {}), ...(args.monthly !== undefined ? { monthly: Number(args.monthly) } : {}), ...(typeof args.label === 'string' ? { label: args.label } : {}), ...(typeof args.pitch === 'string' ? { pitch: args.pitch } : {}) };
      store.setConfig({ services: cur });
    }
    const all = money.services(store.config());
    emit(all, () => {
      out(c.bold('What you sell') + c.dim('  (example prices until you set yours)'));
      for (const [k, s] of Object.entries(all)) out(`  ${pad(k, 12)}${pad(s.label, 26)}${pad(s.setup ? money.usd(s.setup) + ' setup' : '', 14)}${money.usd(s.monthly)}/mo`);
      out(c.dim('  Change one: wf services set website --setup 2000 --monthly 129'));
    });
  },

  costs() {
    if (args._[1] === 'set') {
      const action = need(args._[2], 'wf costs set <action> <usd>');
      const cfg = store.config();
      store.setConfig({ costs: { ...(cfg.costs || {}), [action]: Number(need(args._[3], 'wf costs set <action> <usd>')) } });
    }
    const all = money.costs(store.config());
    emit(all, () => {
      out(c.bold('What each action costs you'));
      for (const [k, v] of Object.entries(all)) out(`  ${pad(k, 10)}${money.usd(v)}`);
      const one = all.audit + all.contact + all.build + 3 * all.email + all.sms + 2 * all.call;
      out(`\n  One business, full sequence: about ${c.orange(money.usd(one))}`);
    });
  },

  offer() {
    const db = store.load();
    const cfg = store.config();
    const b = store.find(db, need(args._[1], 'wf offer <id> <service> [--setup 1500 --monthly 99]   or   wf offer <id> --suggest'));
    const all = money.services(cfg);
    const wanted = args.suggest ? money.opportunities(b).map((o) => o.service) : args._.slice(2);
    if (!wanted.length) throw new Error(`Which service? ${Object.keys(all).join(', ')}`);
    b.deals ||= [];
    for (const s of wanted) {
      if (!all[s]) throw new Error(`Unknown service "${s}". Services: ${Object.keys(all).join(', ')} (add one: wf services set ${s} --monthly 0)`);
      const existing = b.deals.find((d) => d.service === s && d.status !== 'lost');
      const deal = existing || { service: s, status: 'open', createdAt: new Date().toISOString() };
      deal.setup = args.setup !== undefined && wanted.length === 1 ? Number(args.setup) : deal.setup ?? all[s].setup;
      deal.monthly = args.monthly !== undefined && wanted.length === 1 ? Number(args.monthly) : deal.monthly ?? all[s].monthly;
      if (!existing) b.deals.push(deal);
    }
    store.log(db, 'offer', { id: b.id, services: wanted });
    store.save(db);
    emit(b.deals, () => {
      for (const d of b.deals) out(`  ${pad(d.status, 6)}${pad(all[d.service]?.label || d.service, 26)}${d.setup ? money.usd(d.setup) + ' + ' : ''}${money.usd(d.monthly)}/mo  ${c.dim('= ' + money.usd(money.yearValue(d)) + ' first year')}`);
    });
  },

  won() { closeDeal('won'); },
  lost() { closeDeal('lost'); },

  sequences() {
    const list = listSequences();
    emit(list, () => {
      for (const s of list) {
        out(`${c.bold(s.name)}  ${c.dim(s.description || '')}`);
        out('  ' + s.steps.map((x) => `day ${x.day} ${x.channel}`).join('  →  '));
      }
      out(c.dim(`\n  Your own: copy one into ${join(store.paths().root, 'sequences')} and edit it`));
    });
  },

  enroll() {
    const db = store.load();
    const seq = loadSequence(args.sequence || 'default');
    const ref = need(args._[1], 'wf enroll <id|all> [--sequence default] [--min-fit 60] [--start 2026-12-16]');
    const start = args.start ? new Date(args.start) : new Date();
    const minFit = args['min-fit'] ? Number(args['min-fit']) : null;
    const pool = ref === 'all' ? db.businesses.filter((b) => !['Replied', 'Meeting', 'Proposal', 'Won', 'Lost'].includes(b.stage) && b.sequence?.status !== 'active') : [store.find(db, ref)];
    const enrolled = [];
    const skipped = [];
    for (const b of pool) {
      if (store.isBlocked(db, b.email, b.phone)) { skipped.push({ id: b.id, why: 'Do not contact' }); continue; }
      if (minFit !== null && (b.fit?.score ?? 0) < minFit) { skipped.push({ id: b.id, why: `Fit ${b.fit?.score ?? 'not scored'} under ${minFit}` }); continue; }
      if (!b.email && !b.phone) { skipped.push({ id: b.id, why: 'No email or phone' }); continue; }
      enroll(b, seq, start);
      enrolled.push(b.id);
    }
    store.log(db, 'enrolled', { sequence: seq.name, count: enrolled.length });
    store.save(db);
    emit({ sequence: seq.name, enrolled, skipped }, () => {
      out(`${c.green('✓')} ${enrolled.length} in "${seq.name}" (${seq.steps.length} touches over ${seq.steps.at(-1).day} days)`);
      for (const s of skipped) out(c.dim(`  skipped ${s.id}: ${s.why}`));
      out(c.dim('  Next: wf run   (autopilot ' + (autopilotSettings(store.config()).on ? 'ON: sends by itself' : 'OFF: every message waits for your yes') + ')'));
    });
  },

  async run() {
    const db = store.load();
    const cfg = store.config();
    const now = args.now ? new Date(args.now) : new Date();
    const result = await runAutopilot(db, cfg, { now, dryRun: Boolean(args['dry-run']), ignoreHours: Boolean(args['any-time']) });
    store.save(db);
    emit(result, () => {
      if (result.skipped) return out(c.dim(`${result.skipped}. Nothing done. (Use --any-time to ignore working hours.)`));
      if (!result.actions.length) return out(c.dim('Nothing due right now.'));
      const icon = { sent: c.green('↗'), 'would send': c.cyan('↗'), drafted: c.orange('✋'), stopped: c.dim('■'), skipped: c.dim('·'), waiting: c.dim('…'), held: c.yellow('‖'), failed: c.red('✗') };
      for (const a of result.actions) {
        const b = db.businesses.find((x) => x.id === a.business);
        out(`${icon[a.did] || '·'} ${pad(a.did, 11)}${pad(a.channel || '', 6)}${pad(b?.name, 30)}${c.dim(a.why || a.draft || '')}`);
      }
      const drafted = result.actions.filter((a) => a.did === 'drafted').length;
      if (drafted) out(c.dim(`\n  ${drafted} waiting for your yes: wf outbox`));
    });
  },

  autopilot() {
    const cfg = store.config();
    const sub = args._[1] || 'status';
    const cur = autopilotSettings(cfg);
    if (sub === 'on') {
      if (!args['accept-responsibility']) {
        throw new Error('Autopilot sends email, texts and AI calls without asking you first.\nYou are responsible for following the law where you and they are (CASL, CAN-SPAM, TCPA, call-recording and AI-disclosure rules).\nTurn it on with: wf autopilot on --accept-responsibility');
      }
      store.setConfig({ autopilot: { ...(cfg.autopilot || {}), on: true, acceptedAt: new Date().toISOString() } });
    } else if (sub === 'off') store.setConfig({ autopilot: { ...(cfg.autopilot || {}), on: false } });
    else if (sub === 'set') {
      const next = { ...(cfg.autopilot || {}) };
      if (args.hours) { const [s, e] = String(args.hours).split('-').map(Number); next.hours = { ...cur.hours, start: s, end: e }; }
      for (const ch of ['email', 'sms', 'call']) if (args[`cap-${ch}`]) next.caps = { ...cur.caps, ...(next.caps || {}), [ch]: Number(args[`cap-${ch}`]) };
      store.setConfig({ autopilot: next });
    }
    const ap = autopilotSettings(store.config());
    emit(ap, () => {
      out(`Autopilot ${ap.on ? c.green('ON') + ': due messages go out by themselves' : c.yellow('OFF') + ': every message waits in your outbox'}`);
      out(`  Hours   ${ap.hours.start}:00–${ap.hours.end}:00, ${ap.hours.days.map((d) => 'SMTWTFS'[d]).join('')}`);
      out(`  Limits  ${ap.caps.email} emails · ${ap.caps.sms} texts · ${ap.caps.call} calls a day`);
      out(c.dim('  Always: stops on reply, skips do-not-contact, checks every draft first'));
    });
  },

  providers() {
    const st = providers.status();
    const e = providers.env();
    emit({ ...st, places: { ready: Boolean(e.GOOGLE_PLACES_API_KEY) } }, () => {
      for (const [ch, s] of Object.entries(st)) out(`${s.ready ? c.green('✓') : c.dim('○')} ${pad(ch, 7)}${pad(s.provider, 22)}${s.ready ? '' : c.dim('missing ' + s.missing.join(', '))}`);
      out(`${e.GOOGLE_PLACES_API_KEY ? c.green('✓') : c.dim('○')} ${pad('find', 7)}${pad('Google Places', 22)}${e.GOOGLE_PLACES_API_KEY ? '' : c.dim('missing GOOGLE_PLACES_API_KEY')}`);
      out(c.dim(`\n  Put keys in ${join(store.paths().root, '.env')} or your environment. Without them you send from your own mailbox and phone.`));
      out(c.dim('  Or skip keys: the WiseFunnel connector finds businesses, builds sites and sends email from Claude (wisefunnel.io/api/mcp).'));
    });
  },

  async send() {
    const db = store.load();
    const cfg = store.config();
    const d = findDraft(db);
    if (d.status !== 'approved') throw new Error(`Draft ${d.id} is ${d.status}. Approve it first: wf approve ${d.id}`);
    const b = store.find(db, d.business);
    if (store.isBlocked(db, d.to, b.email, b.phone)) throw new Error(`${b.name} is on your do-not-contact list`);
    const r = await providers.send(d, b, cfg, { dryRun: Boolean(args['dry-run']) });
    markSent(db, d, b, r);
    if (!r.dryRun) money.addCost(b, d.channel, cfg);
    store.save(db);
    emit({ ...d, result: r }, () => out(`${c.green('↗')} ${r.dryRun ? 'Dry run: would send' : 'Sent'} ${d.channel} to ${b.name} via ${r.provider}${r.id ? c.dim(' (' + r.id + ')') : ''}`));
  },

  reply() {
    const db = store.load();
    const b = store.find(db, need(args._[1], 'wf reply <id> --intent interested|question|not-now|stop [--text "what they said"]'));
    const intent = String(args.intent || 'interested');
    const text = typeof args.text === 'string' ? args.text : '';
    (b.replies ||= []).push({ at: new Date().toISOString(), intent, text });
    stopSequence(b, `Replied (${intent})`);
    if (intent === 'stop') {
      for (const x of [b.email, b.phone]) if (x && !db.dnc.includes(x)) db.dnc.push(x);
      b.stage = 'Lost';
    } else if (intent === 'not-now') b.stage = 'Lost';
    else if (store.STAGES.indexOf(b.stage) < store.STAGES.indexOf('Replied')) b.stage = 'Replied';
    b.lastTouchAt = new Date().toISOString();
    store.log(db, 'reply', { id: b.id, intent });
    store.save(db);
    emit(b, () => out(`${c.green('✓')} ${b.name} → ${c.orange(b.stage)}. Sequence stopped.${intent === 'stop' ? ' Added to do-not-contact.' : intent === 'interested' || intent === 'question' ? c.dim(' Next: wf meeting ' + b.id + ' --at "2026-12-18 10:00"') : ''}`));
  },

  meeting() {
    const db = store.load();
    const cfg = store.config();
    const b = store.find(db, need(args._[1], 'wf meeting <id> --at "2026-12-18 10:00" [--minutes 30]'));
    const at = new Date(need(args.at, 'When? --at "2026-12-18 10:00"'));
    if (Number.isNaN(at.getTime())) throw new Error('Could not read --at. Use "YYYY-MM-DD HH:MM".');
    const minutes = Number(args.minutes) || 30;
    b.meeting = { at: at.toISOString(), minutes };
    b.stage = 'Meeting';
    stopSequence(b, 'Meeting booked');
    const stamp = (dt) => dt.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//WiseFunnel Agent//EN', 'BEGIN:VEVENT', `UID:${b.id}-${stamp(at)}@wisefunnel-agent`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(at)}`, `DTEND:${stamp(new Date(at.getTime() + minutes * 60000))}`, `SUMMARY:${b.name} × ${cfg.agency || 'you'}`, `DESCRIPTION:${[b.phone, b.email, b.site?.url].filter(Boolean).join(' · ')}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const file = join(store.paths().outbox, `meeting-${b.id}.ics`);
    writeFileSync(file, ics + '\r\n');
    store.log(db, 'meeting', { id: b.id, at: b.meeting.at });
    store.save(db);
    emit({ ...b.meeting, ics: file }, () => {
      out(`${c.green('✓')} Meeting with ${c.bold(b.name)} ${at.toLocaleString()} (${minutes} min)`);
      out(c.dim(`  Calendar file: ${file}`));
      out(c.dim(`  Before it: wf offer ${b.id} --suggest   ·   wf build ${b.id}`));
    });
  },

  async calls() {
    if (args._[1] !== 'sync') throw new Error('wf calls sync');
    const db = store.load();
    const pending = db.drafts.filter((d) => d.channel === 'call' && d.status === 'sent' && d.providerId && !d.callResult);
    const done = [];
    for (const d of pending) {
      const r = await providers.callResult(d.providerId);
      if (!['done', 'failed'].includes(r.status)) continue;
      d.callResult = r;
      done.push({ draft: d.id, business: d.business, ...r });
    }
    store.save(db);
    emit(done, () => {
      if (!done.length) return out(c.dim('No finished calls to read yet.'));
      for (const x of done) out(`${c.bold(x.business)} ${c.dim(x.seconds + 's · ' + x.success)}\n  ${x.summary}`);
      out(c.dim('\n  Interested? wf reply <id> --intent interested'));
    });
  },

  dashboard() {
    const db = store.load();
    const file = join(store.paths().root, 'dashboard.html');
    writeFileSync(file, dashboard(db, store.config()));
    emit({ file }, () => {
      out(`${c.green('✓')} Pipeline dashboard: ${file}`);
      out(c.dim(`  Open it: open "${file}"`));
    });
  },

  showcase() {
    const cfg = store.config();
    const mine = cfg.showcase || [];
    emit({ yours: mine, wisefunnel: WISEFUNNEL_GALLERY }, () => {
      out(c.bold('Your work') + c.dim('  (what {{showcase}} links to in your messages)'));
      if (mine.length) for (const s of mine) out(`  ${s}`); else out(c.dim('  None yet. Add your best sites: wf init --showcase "https://…, https://…"'));
      out(c.bold('\nMade with WiseFunnel') + c.dim('  (ideas for what you can build; not your portfolio)'));
      for (const g of WISEFUNNEL_GALLERY) out(`  ${pad(g.name, 34)}${g.url}`);
    });
  },

  skills() {
    if (args._[1] !== 'install') throw new Error(SKILLS_USAGE);
    const host = String(args.host || 'claude');
    if (!args.dir && !Object.hasOwn(SKILL_HOSTS, host)) throw new Error(`Unknown host "${host}". Use --dir for any other agent.`);
    const target = args.dir ? resolve(args.dir) : join(homedir(), ...SKILL_HOSTS[host]);
    mkdirSync(target, { recursive: true });
    const names = readdirSync(join(ROOT, 'skills'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
    for (const n of names) cpSync(join(ROOT, 'skills', n), join(target, n), { recursive: true });
    const oldCopies = args.dir ? [] : Object.values(OLD_SKILL_DIRS).map((d) => join(homedir(), ...d)).filter((d) => names.some((n) => existsSync(join(d, n))));
    emit({ target, skills: names, oldCopies }, () => {
      out(`${c.green('✓')} ${names.length} skills copied to ${target}`);
      for (const d of oldCopies) out(c.yellow(`  Older copies are still in ${d}. Delete the wf-* folders there so no skill shows twice.`));
      out(c.dim('  Restart your agent, then ask: "start WiseFunnel quick start"'));
    });
  },
};

// ---------- helpers ----------
function closeDeal(status) {
  const db = store.load();
  const b = store.find(db, need(args._[1], `wf ${status} <id> [service …]`));
  const pick = args._.slice(2);
  const deals = (b.deals || []).filter((d) => d.status === 'open' && (!pick.length || pick.includes(d.service)));
  if (!deals.length && status === 'won') throw new Error(`No open offer to close. First: wf offer ${b.id} website`);
  for (const d of deals) { d.status = status; d.closedAt = new Date().toISOString(); }
  if (status === 'won') b.stage = 'Won';
  else if (!(b.deals || []).some((d) => d.status === 'open' || d.status === 'won')) b.stage = 'Lost';
  stopSequence(b, status === 'won' ? 'Client' : 'Lost');
  store.log(db, status, { id: b.id, services: deals.map((d) => d.service) });
  store.save(db);
  const all = money.services(store.config());
  emit(b, () => {
    for (const d of deals) out(`${status === 'won' ? c.green('★') : c.dim('✗')} ${b.name}: ${all[d.service]?.label || d.service} ${status}${status === 'won' ? ` (${d.setup ? money.usd(d.setup) + ' + ' : ''}${money.usd(d.monthly)}/mo)` : ''}`);
    if (status === 'won') {
      const more = money.opportunities(b).filter((o) => !(b.deals || []).some((d) => d.service === o.service));
      if (more.length) out(c.dim(`  Same client, more to offer: ${more.map((o) => all[o.service]?.label || o.service).join(', ')}  →  wf offer ${b.id} ${more.map((o) => o.service).join(' ')}`));
    }
  });
}

function pad(s, n) { s = String(s ?? ''); return s.length >= n ? s.slice(0, n - 2) + '… ' : s + ' '.repeat(n - s.length); }

function findDraft(db) {
  const id = need(args._[1], 'Give a draft id, e.g. d1 (see: wf outbox)');
  const d = db.drafts.find((x) => x.id === id);
  if (!d) throw new Error(`No draft "${id}". See: wf outbox`);
  return d;
}

function printAudit(name, r) {
  if (r.unread) return out(`${c.bold(name)}  ${c.yellow('?')} ${r.summary}`);
  out(`${c.bold(name)}  ${scoreColor(r.score)}/100 ${c.dim('grade ' + grade(r.score))}  ${r.summary || ''}`);
  for (const f of r.findings) out(`  ${f.unsure ? c.yellow('?') : f.ok ? c.green('✓') : c.red('✗')} ${f.text}${f.ok ? '' : c.dim(`  (−${f.of - f.points})`)}`);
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
