// Money: what you sell, what it costs you, and what your pipeline is worth.
// Every price here is an example. Set your own with: wf services set …

// Services an agency can sell to the same local business.
// setup = one-time fee, monthly = recurring fee. Example prices only.
export const DEFAULT_SERVICES = {
  website: { label: 'Website', setup: 1500, monthly: 99, pitch: 'A new website that turns visitors into calls and bookings' },
  'google-ads': { label: 'Google Ads management', setup: 0, monthly: 500, pitch: 'Ads that put them at the top when people search for what they do' },
  reviews: { label: 'Google review growth', setup: 0, monthly: 199, pitch: 'More 5-star reviews, asked for after every job' },
  seo: { label: 'Local SEO', setup: 0, monthly: 300, pitch: 'Show up in Google Maps and local searches' },
  social: { label: 'Social media', setup: 0, monthly: 400, pitch: 'Regular posts that keep them in front of locals' },
};

// What each action costs you, in US dollars. Example numbers taken from the
// WiseFunnel credit table (1 credit = $0.01). Running with your own API keys,
// set the real ones with: wf costs set <action> <usd>
export const DEFAULT_COSTS = {
  search: 0.10, // one page of up to 20 businesses
  audit: 0.15, // one website check
  contact: 0.12, // finding the owner's email
  build: 0.25, // one demo site
  email: 0.01,
  sms: 0.02,
  call: 0.60, // one AI call (about $0.10 when nobody answers)
};

// Chance a deal at each stage becomes a client. Used for the weighted forecast.
export const STAGE_ODDS = {
  New: 0.02, Audited: 0.03, 'Demo built': 0.05, Contacted: 0.08, Replied: 0.2,
  Meeting: 0.4, Proposal: 0.6, Won: 1, Lost: 0,
};

export const UPSELL_ODDS = 0.3;

export function services(cfg = {}) {
  const custom = cfg.services || {};
  const all = { ...DEFAULT_SERVICES };
  for (const [k, v] of Object.entries(custom)) all[k] = { ...(all[k] || { label: k, setup: 0, monthly: 0, pitch: '' }), ...v };
  return all;
}

export function costs(cfg = {}) {
  return { ...DEFAULT_COSTS, ...(cfg.costs || {}) };
}

// Gaps found on a business become services you can offer.
export function opportunities(b) {
  const out = [];
  const failed = new Set((b.audit?.findings || []).filter((f) => !f.ok).map((f) => f.check));
  if (!b.website || (b.audit?.score != null && b.audit.score < 70)) out.push({ service: 'website', why: b.website ? `Website scores ${b.audit.score}/100` : 'No website' });
  const reviews = Number(b.reviews) || 0;
  const rating = Number(b.rating) || 0;
  if (reviews < 50 || (rating && rating < 4.4)) out.push({ service: 'reviews', why: `${reviews || 'No'} Google reviews${rating ? ` at ${rating}★` : ''}` });
  if (failed.has('title') || failed.has('description') || failed.has('schema')) out.push({ service: 'seo', why: 'Google cannot read what they do' });
  if (b.website && b.audit?.score != null && !failed.has('call') && !failed.has('lead')) out.push({ service: 'google-ads', why: 'Site can take calls: ready for paid traffic' });
  else if (!b.website || failed.has('call') || failed.has('lead')) out.push({ service: 'google-ads', why: 'After the new site: ads to fill it with calls' });
  return out;
}

// Value of one deal over its first year.
export const yearValue = (d) => (Number(d.setup) || 0) + 12 * (Number(d.monthly) || 0);

export function addCost(b, action, cfg, times = 1) {
  const usd = (costs(cfg)[action] ?? 0) * times;
  (b.spent ||= []).push({ at: new Date().toISOString(), action, times, usd: round(usd) });
  return usd;
}

export const spentOn = (b) => round((b.spent || []).reduce((a, x) => a + (x.usd || 0), 0));

export function summary(db) {
  let pipeline = 0, weighted = 0, mrr = 0, wonSetup = 0, spent = 0, open = 0;
  const byService = {};
  for (const b of db.businesses) {
    spent += spentOn(b);
    for (const d of b.deals || []) {
      const v = yearValue(d);
      const s = (byService[d.service] ||= { open: 0, won: 0, mrr: 0 });
      if (d.status === 'won') { mrr += Number(d.monthly) || 0; wonSetup += Number(d.setup) || 0; s.won++; s.mrr += Number(d.monthly) || 0; }
      else if (d.status === 'open' && b.stage !== 'Lost') {
        open++; s.open++;
        pipeline += v;
        // Selling more to a client you already have: better odds than a stranger, not a sure thing.
        weighted += v * (b.stage === 'Won' ? UPSELL_ODDS : STAGE_ODDS[b.stage] ?? 0);
      }
    }
  }
  const revenue = wonSetup + 12 * mrr;
  return {
    openDeals: open, pipeline: round(pipeline), weighted: round(weighted), mrr: round(mrr),
    wonSetup: round(wonSetup), firstYearRevenue: round(revenue), spent: round(spent),
    returnOnSpend: spent >= 5 ? Math.round(revenue / spent) : null, byService, // under $5 spent, a ratio means nothing
  };
}

export const round = (n) => Math.round(n * 100) / 100;
export const usd = (n) => '$' + (Number.isInteger(Number(n)) || Math.abs(n) >= 100 ? Math.round(n).toLocaleString('en-US') : Number(n).toFixed(2));
