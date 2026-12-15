// Website audit: ten plain checks a local business owner understands.
// Scores 0-100. A low score is an opening for a conversation, not an insult.

export const CHECKS = [
  { key: 'https', points: 15, pass: 'Secure (HTTPS)', fail: 'Not secure: browsers show a warning before the page' },
  { key: 'speed', points: 15, pass: 'Loads fast', fail: 'Slow to load: visitors leave before it opens' },
  { key: 'mobile', points: 15, pass: 'Built for phones', fail: 'Not built for phones: text is tiny on mobile' },
  { key: 'title', points: 10, pass: 'Clear page title', fail: 'Missing or weak page title in Google' },
  { key: 'description', points: 10, pass: 'Has a Google description', fail: 'No description for Google results' },
  { key: 'call', points: 10, pass: 'Tap-to-call phone link', fail: 'No tap-to-call button for mobile visitors' },
  { key: 'lead', points: 10, pass: 'Has a form or booking link', fail: 'No form or online booking to capture leads' },
  { key: 'h1', points: 5, pass: 'Clear main headline', fail: 'No clear main headline' },
  { key: 'schema', points: 5, pass: 'Local business data for Google', fail: 'No local business data for Google Maps and search' },
  { key: 'fresh', points: 5, pass: 'Looks maintained', fail: 'Footer year is out of date: the site looks abandoned' },
];

export function normalizeUrl(url) {
  if (!url) return '';
  const trimmed = String(url).trim();
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

// Pure scoring from what was fetched, so it can be tested without a network.
export function scorePage({ finalUrl, ms, html, year = new Date().getFullYear() }) {
  const lower = html.toLowerCase();
  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]?.trim() || '';
  const years = [...html.matchAll(/(?:©|&copy;|copyright)\s*(?:[^<\d]{0,40})?((?:19|20)\d{2})(?:\s*[-–]\s*((?:19|20)\d{2}))?/gi)]
    .map((m) => Number(m[2] || m[1]));
  const newestYear = years.length ? Math.max(...years) : null;

  const results = {
    https: String(finalUrl).startsWith('https://'),
    speed: ms <= 2500,
    mobile: /<meta[^>]+name=["']?viewport/i.test(html),
    title: title.length >= 10 && title.length <= 70,
    description: /<meta[^>]+name=["']?description["']?[^>]+content=["'][^"']{30,}/i.test(html) ||
      /<meta[^>]+content=["'][^"']{30,}["'][^>]+name=["']?description/i.test(html),
    call: /href=["']tel:/i.test(html),
    lead: /<form[\s>]/i.test(html) || /(calendly|acuityscheduling|squareup\.com\/appointments|booksy|fresha|vagaro|jobber|housecall|book now|book online|request a quote|get a quote)/i.test(lower),
    h1: /<h1[\s>]/i.test(html),
    schema: /"@type"\s*:\s*"(localbusiness|[a-z]*(business|store|restaurant|contractor|plumber|electrician|dentist|salon|spa|service)[a-z]*)"/i.test(html),
    fresh: newestYear === null ? true : newestYear >= year - 1,
  };

  let score = 0;
  const findings = [];
  for (const c of CHECKS) {
    let got = results[c.key] ? c.points : 0;
    if (c.key === 'speed' && !results.speed && ms <= 5000) got = Math.round(c.points / 2);
    score += got;
    findings.push({ check: c.key, ok: got === c.points, points: got, of: c.points, text: got === c.points ? c.pass : c.fail });
  }
  return { score, findings, title, ms, finalUrl };
}

export async function auditUrl(url, { timeoutMs = 15000 } = {}) {
  const target = normalizeUrl(url);
  const checkedAt = new Date().toISOString();
  if (!target) {
    return {
      score: 0, checkedAt, url: '',
      findings: [{ check: 'website', ok: false, points: 0, of: 100, text: 'No website: customers who search cannot find them' }],
      summary: 'No website',
    };
  }
  const started = Date.now();
  try {
    const res = await fetch(target, {
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs),
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; WiseFunnelAgent/1.0; +https://github.com/lecfmpp/wisefunnel-agent)' },
    });
    const html = await res.text();
    const ms = Date.now() - started;
    if (!res.ok) {
      return {
        score: 5, checkedAt, url: target, status: res.status,
        findings: [{ check: 'website', ok: false, points: 0, of: 100, text: `Website answers with an error (${res.status})` }],
        summary: `Site error ${res.status}`,
      };
    }
    const scored = scorePage({ finalUrl: res.url || target, ms, html });
    return { ...scored, checkedAt, url: target, status: res.status, summary: summarize(scored) };
  } catch (err) {
    // A plain http:// site sometimes works when https:// does not.
    if (target.startsWith('https://') && !/^https:/i.test(String(url).trim())) {
      return auditUrl(target.replace('https://', 'http://'), { timeoutMs });
    }
    return {
      score: 5, checkedAt, url: target,
      findings: [{ check: 'website', ok: false, points: 0, of: 100, text: 'Website does not load' }],
      summary: 'Site does not load', error: String(err?.cause?.code || err?.name || err),
    };
  }
}

export function summarize({ score, findings }) {
  const misses = findings.filter((f) => !f.ok).length;
  if (score >= 85) return 'Strong site: pitch something else (ads, reviews, SEO)';
  if (score >= 60) return `Decent site with ${misses} fixable gaps`;
  return `Weak site: ${misses} problems a new site fixes`;
}

export function grade(score) {
  if (score >= 85) return 'A';
  if (score >= 70) return 'B';
  if (score >= 55) return 'C';
  if (score >= 35) return 'D';
  return 'F';
}
