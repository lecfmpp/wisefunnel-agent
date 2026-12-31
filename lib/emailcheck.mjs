// Is this address worth sending to? Asked before every email, because bounces are what sends the next ones to spam.
// Free and quick: made-up or unattended addresses, then whether the domain receives email at all (its MX record).
// Only a clear answer stops an email. A DNS failure lets it through.
import { Resolver } from 'node:dns/promises';

const PLACEHOLDER = /[@.](sentry(-next)?|example|godaddy|squarespace)\.|wixpress|@(my|your)?domain\.com$|@doe\.com|yourdomain|youremail|yourname|@email\.com|@mysite\.com|^(name|email|user|test|your|example)@/;
const UNATTENDED = /^(no|do[._-]?not)[._-]?reply\b|^(mailer-daemon|postmaster)@|^(john|jane)[._-]?doe\d*@|@www\./;
const FILE = /\.(png|jpe?g|gif|webp|svg|blink)$/; // logo@2x.png, or a browser's frame id (frame-…@mhtml.blink), looks like an address to a scraper

export function looksReal(email) {
  const e = String(email || '').trim().toLowerCase();
  return /^[a-z0-9][^\s@]*@[^\s@]+\.[a-z0-9-]{2,}$/.test(e) && !FILE.test(e) && !PLACEHOLDER.test(e) && !UNATTENDED.test(e);
}

const resolver = new Resolver({ timeout: 2000, tries: 2 });
const lookup = (domain) => resolver.resolveMx(domain);
const known = new Map();

// false only when DNS clearly says the domain has no mail server.
export async function receivesEmail(domain, mx = lookup) {
  if (known.has(domain)) return known.get(domain);
  let ok;
  try {
    ok = (await mx(domain)).some((r) => r.exchange && r.exchange !== '.'); // an empty exchange means "no email here" (RFC 7505)
  } catch (err) {
    if (!['ENOTFOUND', 'ENODATA'].includes(err?.code)) return true; // could not tell
    ok = false;
  }
  known.set(domain, ok);
  return ok;
}

// Why this address gets no email ('' = nothing against it).
export async function emailProblem(email, mx) {
  if (!looksReal(email)) return `${email} is not a real business address`;
  const domain = String(email).trim().toLowerCase().split('@')[1];
  return (await receivesEmail(domain, mx)) ? '' : `${domain} does not receive email`;
}
