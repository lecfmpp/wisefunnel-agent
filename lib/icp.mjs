// Your ideal client: who you want, scored 0–100 for every business you find.

export const DEFAULT_ICP = {
  niches: [], // e.g. ["plumber", "roofer"]; empty = any
  cities: [], // empty = any
  minRating: 4.0, // a good business people already like
  minReviews: 10, // real, not brand new
  maxWebsiteScore: 69, // their online presence needs help
  needContact: true, // email or phone to reach them
};

export function icp(cfg = {}) {
  return { ...DEFAULT_ICP, ...(cfg.icp || {}) };
}

const has = (list, value) => !list.length || list.some((x) => String(value || '').toLowerCase().includes(String(x).toLowerCase()));

// Returns { score, reasons, misses }. Score 0–100; 60+ is a good fit.
export function fit(b, rules) {
  const reasons = [];
  const misses = [];
  let score = 0;
  const add = (ok, points, yes, no) => { if (ok) { score += points; if (yes) reasons.push(yes); } else if (no) misses.push(no); };

  add(has(rules.niches, b.niche), 15, null, `Not a ${rules.niches.join('/')} business`);
  add(has(rules.cities, b.city), 10, null, `Outside ${rules.cities.join(', ')}`);
  const rating = Number(b.rating) || 0;
  const reviews = Number(b.reviews) || 0;
  add(!rating || rating >= rules.minRating, 15, rating ? `${rating}★ on Google` : null, `Rating ${rating} is under ${rules.minRating}`);
  add(reviews >= rules.minReviews, 10, reviews ? `${reviews} reviews: an established business` : null, `Only ${reviews} reviews`);
  const site = b.audit ? b.audit.score : null;
  if (!b.website) { score += 30; reasons.push('No website'); }
  else if (site === null) { score += 15; reasons.push('Website not checked yet'); }
  else add(site <= rules.maxWebsiteScore, 30, `Website scores ${site}/100`, `Website already scores ${site}/100`);
  add(!rules.needContact || b.email || b.phone, 20, b.email ? 'Owner email on file' : b.phone ? 'Phone on file' : null, 'No email or phone yet');
  return { score: Math.min(100, score), reasons, misses };
}

export const fitLabel = (s) => (s >= 75 ? 'great' : s >= 60 ? 'good' : s >= 40 ? 'maybe' : 'skip');
