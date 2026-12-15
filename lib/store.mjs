// Local-first storage: one JSON file in your WiseFunnel folder.
// Nothing leaves your machine unless you send it yourself.
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const STAGES = ['New', 'Audited', 'Demo built', 'Contacted', 'Replied', 'Meeting', 'Proposal', 'Won', 'Lost'];

export function home() {
  return process.env.WF_HOME || join(homedir(), 'WiseFunnel');
}

export function paths() {
  const root = home();
  return {
    root,
    db: join(root, 'pipeline.json'),
    config: join(root, 'config.json'),
    sites: join(root, 'sites'),
    outbox: join(root, 'outbox'),
  };
}

const EMPTY = () => ({ version: 1, businesses: [], drafts: [], dnc: [], history: [] });

export function isReady() {
  return existsSync(paths().db);
}

export function init(config = {}) {
  const p = paths();
  for (const dir of [p.root, p.sites, p.outbox]) mkdirSync(dir, { recursive: true });
  if (!existsSync(p.db)) save(EMPTY());
  const current = existsSync(p.config) ? JSON.parse(readFileSync(p.config, 'utf8')) : {};
  const merged = {
    agency: '',
    yourName: '',
    yourEmail: '',
    yourPhone: '',
    offer: 'A new website that turns visitors into calls and bookings',
    booking: '',
    showcase: [],
    priceFrom: '',
    country: 'CA',
    ...current,
    ...Object.fromEntries(Object.entries(config).filter(([, v]) => v !== undefined && v !== '')),
  };
  writeAtomic(p.config, JSON.stringify(merged, null, 2) + '\n');
  return { paths: p, config: merged };
}

export function config() {
  const p = paths();
  return existsSync(p.config) ? JSON.parse(readFileSync(p.config, 'utf8')) : {};
}

export function load() {
  const p = paths();
  if (!existsSync(p.db)) {
    throw new Error(`No WiseFunnel workspace yet. Run: wf init`);
  }
  return JSON.parse(readFileSync(p.db, 'utf8'));
}

export function save(db) {
  writeAtomic(paths().db, JSON.stringify(db, null, 2) + '\n');
}

function writeAtomic(file, text) {
  const tmp = file + '.tmp';
  writeFileSync(tmp, text);
  renameSync(tmp, file);
}

export function log(db, event, data = {}) {
  db.history.push({ at: new Date().toISOString(), event, ...data });
}

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function uniqueId(db, name, city) {
  const base = slugify([name, city].filter(Boolean).join(' ')) || 'business';
  let id = base;
  let n = 2;
  while (db.businesses.some((b) => b.id === id)) id = `${base}-${n++}`;
  return id;
}

export function find(db, ref) {
  const b = db.businesses.find((x) => x.id === ref) || db.businesses.find((x) => x.id.startsWith(ref));
  if (!b) throw new Error(`No business "${ref}". Run: wf list`);
  return b;
}

export function isBlocked(db, ...contacts) {
  const list = db.dnc.map((x) => x.toLowerCase());
  return contacts.filter(Boolean).some((c) => list.includes(String(c).toLowerCase()));
}

export function setConfig(patch) {
  const next = { ...config(), ...patch };
  writeAtomic(paths().config, JSON.stringify(next, null, 2) + '\n');
  return next;
}
