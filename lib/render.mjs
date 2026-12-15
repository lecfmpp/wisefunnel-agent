// A tiny template engine with no dependencies.
//   {{key}}            escaped value (dots allowed: {{audit.score}})
//   {{{key}}}          raw value
//   {{#key}}…{{/key}}  shown when key is truthy; repeated for arrays ({{.}} is the item)
//   {{^key}}…{{/key}}  shown when key is empty
// Sections whose data is missing simply disappear, so a template never
// shows invented reviews, prices or photos.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const TEMPLATES_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'templates');

const esc = (v) => String(v ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

function lookup(stack, key) {
  if (key === '.') return stack[stack.length - 1];
  for (let i = stack.length - 1; i >= 0; i--) {
    const ctx = stack[i];
    if (ctx && typeof ctx === 'object') {
      const value = key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), ctx);
      if (value !== undefined) return value;
    }
  }
  return undefined;
}

const empty = (v) => v == null || v === false || v === '' || (Array.isArray(v) && v.length === 0);

export function render(tpl, data) {
  return renderWith(tpl, [data]);
}

function renderWith(tpl, stack) {
  let out = '';
  let i = 0;
  const open = /\{\{([#^])\s*([\w.]+)\s*\}\}/g;
  while (i < tpl.length) {
    open.lastIndex = i;
    const m = open.exec(tpl);
    if (!m) { out += vars(tpl.slice(i), stack); break; }
    out += vars(tpl.slice(i, m.index), stack);
    const [tag, kind, key] = m;
    const end = findClose(tpl, key, m.index + tag.length);
    const inner = tpl.slice(m.index + tag.length, end.start);
    const value = lookup(stack, key);
    if (kind === '^') {
      if (empty(value)) out += renderWith(inner, stack);
    } else if (Array.isArray(value)) {
      for (const item of value) out += renderWith(inner, [...stack, item]);
    } else if (!empty(value)) {
      out += renderWith(inner, typeof value === 'object' ? [...stack, value] : stack);
    }
    i = end.end;
  }
  return out;
}

function findClose(tpl, key, from) {
  const re = new RegExp(`\\{\\{([#^/])\\s*${key.replace(/\./g, '\\.')}\\s*\\}\\}`, 'g');
  re.lastIndex = from;
  let depth = 1;
  let m;
  while ((m = re.exec(tpl))) {
    depth += m[1] === '/' ? -1 : 1;
    if (depth === 0) return { start: m.index, end: m.index + m[0].length };
  }
  throw new Error(`Template section {{#${key}}} is never closed`);
}

function vars(text, stack) {
  return text
    .replace(/\{\{\{\s*([\w.]+)\s*\}\}\}/g, (_, k) => String(lookup(stack, k) ?? ''))
    .replace(/\{\{\s*([\w.]+|\.)\s*\}\}/g, (_, k) => esc(lookup(stack, k)));
}

export function listTemplates() {
  if (!existsSync(TEMPLATES_DIR)) return [];
  return readdirSync(TEMPLATES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(TEMPLATES_DIR, d.name, 'template.json')))
    .map((d) => ({ name: d.name, ...JSON.parse(readFileSync(join(TEMPLATES_DIR, d.name, 'template.json'), 'utf8')) }));
}

export function pickTemplate(niche = '') {
  const n = niche.toLowerCase();
  const all = listTemplates();
  return (all.find((t) => (t.niches || []).some((x) => n.includes(x))) || all.find((t) => t.name === 'trades') || all[0])?.name;
}

export function loadTemplate(name) {
  const file = join(TEMPLATES_DIR, name, 'index.html');
  if (!existsSync(file)) throw new Error(`No template "${name}". Run: wf templates`);
  return readFileSync(file, 'utf8');
}

// Turn a business record into what templates read. Only real fields.
export function siteData(b, cfg = {}) {
  const services = Array.isArray(b.services) ? b.services : String(b.services || '').split(/\s*[,;]\s*/).filter(Boolean);
  const phoneDigits = String(b.phone || '').replace(/[^\d+]/g, '');
  return {
    name: b.name,
    niche: b.niche || '',
    city: b.city || '',
    address: b.address || '',
    phone: b.phone || '',
    phoneHref: phoneDigits ? `tel:${phoneDigits}` : '',
    email: b.email || '',
    hours: b.hours || '',
    tagline: b.tagline || '',
    about: b.about || '',
    services: services.map((s) => ({ title: s })),
    hasServices: services.length > 0,
    rating: b.rating || '',
    reviews: b.reviews || '',
    hasRating: Boolean(b.rating && b.reviews),
    mapsUrl: b.mapsUrl || (b.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${b.name} ${b.address}`)}` : ''),
    year: new Date().getFullYear(),
    agency: cfg.agency || '',
    demo: true,
  };
}
