// Sequences: the touches a business gets, in order, until it replies.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { paths } from './store.mjs';
import { services, opportunities } from './money.mjs';

const BUILT_IN = join(dirname(fileURLToPath(import.meta.url)), '..', 'sequences');
const DAY = 86400000;

function dirs() { return [join(paths().root, 'sequences'), BUILT_IN]; }

export function listSequences() {
  const seen = new Map();
  for (const dir of dirs()) {
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
      const name = f.replace(/\.json$/, '');
      if (!seen.has(name)) seen.set(name, { ...JSON.parse(readFileSync(join(dir, f), 'utf8')), name, file: join(dir, f) });
    }
  }
  return [...seen.values()];
}

export function loadSequence(name = 'default') {
  const s = listSequences().find((x) => x.name === name);
  if (!s) throw new Error(`No sequence "${name}". Sequences: ${listSequences().map((x) => x.name).join(', ')}`);
  return s;
}

// Plain-text fill: {{key}}, {{#key}}…{{/key}} when set, {{^key}}…{{/key}} when empty.
export function fill(text, vars) {
  const blank = (v) => v == null || v === '' || v === false;
  let s = String(text);
  for (let i = 0; i < 5; i++) {
    s = s.replace(/\{\{([#^])(\w+)\}\}([\s\S]*?)\{\{\/\2\}\}/g, (_, kind, key, inner) => ((kind === '#') !== blank(vars[key]) ? inner : ''));
  }
  return s.replace(/\{\{(\w+)\}\}/g, (_, key) => (blank(vars[key]) ? '' : String(vars[key])));
}

// What each audit gap means to an owner, as a full sentence without its full stop.
const OWNER_WORDS = {
  https: 'Browsers show a "Not secure" warning before your website opens',
  speed: 'Your website takes a while to load',
  mobile: 'Your website is hard to read on a phone',
  title: 'Your website has no clear title for Google to show',
  description: 'Google has no description of your business to show in its results',
  call: 'There is no button to tap and call you on your home page',
  lead: 'I could not find a form or online booking on your home page',
  h1: 'Your home page does not say clearly what you do',
  schema: 'Your website does not give Google your business details',
  fresh: 'The year at the bottom of your website is out of date',
  website: 'Your website did not open when I tried it',
};

// Lists often say "Owner" or "Manager" where a name should be: nobody is greeted with their job title.
const NOT_A_NAME = /^(?:the )?(?:(?:co-?)?(?:owner|founder)s?|(?:business|shop|store) owner|(?:general |office )?managers?|director|president|ceo|operator|proprietor|principal|admin(?:istrator)?|info|contact|team|staff|office|sales|support|reception|there|n\/?a|none|null|undefined|unknown|not found|no name|-+)$/i;
export function firstName(owner) {
  const name = String(owner ?? '').trim().replace(/\s+/g, ' ');
  if (!name || NOT_A_NAME.test(name) || name.split(/\s*[/&,]\s*|\s+and\s+/i).every((x) => NOT_A_NAME.test(x))) return 'there';
  const words = name.split(' ');
  return /^dr\.?$/i.test(words[0]) && words.length > 1 ? `Dr. ${words.at(-1)}` : words[0];
}

export function variables(b, cfg = {}) {
  const miss = (b.audit?.findings || []).find((f) => !f.ok);
  // Only what was checked. Nothing found, or a site nobody could read: say nothing about it.
  const finding = !b.website ? `I could not find a website for ${b.name}` : miss ? OWNER_WORDS[miss.check] || '' : '';
  const all = services(cfg);
  const ops = opportunities(b).map((o) => o.service).filter((s) => s !== 'website' && all[s]);
  const upsell = ops.slice(0, 2).map((s) => all[s].label.replace(/ management| growth/i, '').toLowerCase()).join(' and ') || 'more Google reviews';
  return {
    name: b.name, city: b.city, niche: b.niche,
    greeting: firstName(b.owner),
    finding, upsell,
    siteUrl: b.site?.url || '',
    booking: cfg.booking || '',
    yourName: cfg.yourName || '', agency: cfg.agency || '',
  };
}

export function enroll(b, seq, start = new Date()) {
  b.sequence = { name: seq.name, step: 0, startedAt: start.toISOString(), nextAt: new Date(start.getTime() + seq.steps[0].day * DAY).toISOString(), status: 'active' };
  return b.sequence;
}

export function advance(b, seq) {
  const s = b.sequence;
  s.step += 1;
  if (s.step >= seq.steps.length) { s.status = 'done'; s.nextAt = null; return s; }
  s.nextAt = new Date(Date.parse(s.startedAt) + seq.steps[s.step].day * DAY).toISOString();
  return s;
}

export function stop(b, reason) {
  if (b.sequence && b.sequence.status === 'active') Object.assign(b.sequence, { status: 'stopped', reason, nextAt: null });
}
