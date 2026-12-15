// A one-file pipeline you open in your browser, laid out like the
// WiseFunnel app's "My pipeline": numbers on top, a board by stage, a dark
// totals bar at the bottom. Read-only, no server.
import { STAGES } from './store.mjs';
import { services, summary, yearValue, spentOn, usd, STAGE_ODDS, UPSELL_ODDS } from './money.mjs';

const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const DOT = { New: '#9aa3a0', Audited: '#9aa3a0', 'Demo built': '#9aa3a0', Contacted: '#FF6A13', Replied: '#FF6A13', Meeting: '#FF6A13', Proposal: '#FF6A13', Won: '#16a34a', Lost: '#dc2626' };
const DAY = 86400000;

const price = (d) => (d.setup ? `${usd(d.setup)} + ` : '') + `${usd(d.monthly)}/mo`;
const scoreChip = (s) => (s == null ? '' : `<span class="chip site ${s >= 70 ? 'good' : s >= 45 ? 'mid' : ''}">▭ Website ${s}</span>`);

export function dashboard(db, cfg, { now = new Date() } = {}) {
  const all = services(cfg);
  const sum = summary(db);
  const label = (s) => all[s]?.label || s;
  const live = (b) => (b.deals || []).filter((d) => d.status !== 'lost');
  const open = db.businesses.filter((b) => b.stage !== 'Won' && b.stage !== 'Lost');
  const won = db.businesses.filter((b) => b.stage === 'Won');
  const overdue = db.businesses.filter((b) => b.sequence?.status === 'active' && b.sequence.nextAt && Date.parse(b.sequence.nextAt) < now.getTime() - DAY);
  const openSetup = open.flatMap((b) => live(b)).reduce((a, d) => a + (Number(d.setup) || 0), 0);
  const openMonthly = open.flatMap((b) => live(b)).reduce((a, d) => a + (Number(d.monthly) || 0), 0);

  const card = (b) => {
    const deals = live(b);
    const next = b.meeting ? `Meeting · ${new Date(b.meeting.at).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })}`
      : b.sequence?.status === 'active' && b.sequence.nextAt ? `${Date.parse(b.sequence.nextAt) < now.getTime() - DAY ? 'Overdue' : 'Next'} · ${new Date(b.sequence.nextAt).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })}` : '';
    return `<article class="card">
      <h3>${esc(b.name)}</h3>
      <div class="chips">${b.niche ? `<span class="chip">${esc(b.niche)}</span>` : ''}${scoreChip(b.website ? b.audit?.score : 0)}</div>
      ${deals.length ? deals.map((d) => `<p class="price ${d.status}"><span>${d.status === 'won' ? '★ ' : ''}${esc(label(d.service))}</span><b>${price(d)}</b></p>`).join('') : '<p class="price none">No offer yet</p>'}
      <p class="foot">${next ? `<span class="${next.startsWith('Overdue') ? 'late' : ''}">${next}</span>` : ''}${spentOn(b) ? `<span>spent ${usd(spentOn(b))}</span>` : ''}</p>
    </article>`;
  };

  const columns = STAGES.map((stage) => {
    const items = db.businesses.filter((b) => b.stage === stage).sort((a, b) => live(b).reduce((x, d) => x + yearValue(d), 0) - live(a).reduce((x, d) => x + yearValue(d), 0));
    const setup = items.flatMap(live).reduce((a, d) => a + (Number(d.setup) || 0), 0);
    const monthly = items.flatMap(live).reduce((a, d) => a + (Number(d.monthly) || 0), 0);
    return `<section class="col ${stage === 'Won' ? 'won' : ''}">
      <header><i style="background:${DOT[stage]}"></i><h2>${stage}</h2><span>${items.length}</span></header>
      ${items.map(card).join('') || ''}
      <footer>${usd(setup)} + ${usd(monthly)} /mo</footer>
    </section>`;
  }).join('');

  const upsell = won.flatMap((b) => live(b).filter((d) => d.status === 'open').map((d) => ({ b, d })));

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(cfg.agency || 'WiseFunnel Agent')} · My pipeline</title>
<style>
:root{--o:#FF6A13;--ink:#0F1513;--mut:#6b7370;--bg:#F1F3F2;--line:#e3e7e5;--mono:ui-monospace,"Geist Mono",SFMono-Regular,Menlo,monospace}
*{box-sizing:border-box}body{margin:0;font:13px/1.45 Geist,ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif;color:var(--ink);background:var(--bg);padding:24px 28px 96px}
h1{font-size:22px;margin:0;letter-spacing:-.01em}.sub{color:var(--mut);margin:2px 0 16px}
.kpis{display:grid;grid-template-columns:1fr 2fr 1fr 1fr;gap:10px;margin-bottom:16px}
.kpi{background:#fff;border:1px solid var(--line);border-radius:12px;padding:14px 16px}.kpi small{display:block;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}
.kpi b{display:block;font-size:24px;font-weight:500;margin:6px 0 2px}.kpi p{margin:0;color:var(--mut);font-size:11.5px}
.kpi.dark{background:var(--ink);color:#fff;border-color:var(--ink)}.kpi.dark small,.kpi.dark p{color:#aab3b0}.kpi.dark .row{display:flex;gap:28px}.kpi.dark .row b{font-family:var(--mono);font-size:18px}.kpi.dark .row b.o{color:var(--o)}
.kpi.late small{color:#dc2626}.kpi.late b{color:#dc2626}.kpi.won b{color:#16a34a}
.board{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(200px,1fr);gap:10px;overflow-x:auto;align-items:start}
.col{background:#e8ebe9;border-radius:12px;padding:10px;min-height:240px;display:flex;flex-direction:column;gap:8px}.col.won{background:#e3f1e7}
.col header{display:flex;align-items:center;gap:6px;padding:2px 4px 4px}.col header i{width:7px;height:7px;border-radius:50%}.col h2{font-size:13px;margin:0;font-weight:600}.col header span{margin-left:auto;background:#fff;border-radius:6px;padding:0 6px;font-size:11px}
.col footer{margin-top:auto;border-top:1px solid #d7dcd9;padding-top:8px;font:11px var(--mono);color:var(--mut)}
.card{background:#fff;border-radius:10px;padding:10px 12px;box-shadow:0 1px 0 rgba(0,0,0,.04)}.card h3{margin:0 0 6px;font-size:13px}
.chips{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px}.chip{background:#eef0ef;border-radius:6px;padding:1px 6px;font-size:10.5px;color:#3d4542}
.chip.site{background:#eef0ef}.chip.site.mid{background:#fdf0dc;color:#8a5300}.chip.site.good{background:#ddf3e4;color:#146c33}
.price{margin:2px 0;display:flex;justify-content:space-between;gap:6px;font-size:11.5px;color:var(--mut)}.price b{font:500 11.5px var(--mono);color:var(--ink);white-space:nowrap}
.price span{min-width:0}.price.won{color:#146c33}.price.won b{color:#146c33}.price.none{color:#a0a8a5}
.foot{margin:6px 0 0;display:flex;justify-content:space-between;font-size:10.5px;color:var(--mut)}.foot .late{background:#fde4e4;color:#b42318;border-radius:5px;padding:0 5px}
.upsell{margin:16px 0 0;background:#fff;border:1px solid var(--line);border-radius:12px;padding:12px 16px}.upsell h2{font-size:13px;margin:0 0 6px}.upsell p{margin:2px 0;display:flex;justify-content:space-between;max-width:560px}.upsell b{font:500 12px var(--mono)}
.bar{position:fixed;left:28px;right:28px;bottom:16px;background:var(--ink);color:#fff;border-radius:12px;display:flex;align-items:center;gap:28px;padding:12px 18px}
.bar b{display:block;font:500 18px var(--mono)}.bar small{font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:#aab3b0}.bar .o{color:var(--o)}.bar .g{color:#4ade80}.bar em{margin-left:auto;font-style:normal;color:#aab3b0;font-size:11px}
</style></head><body>
<h1>My pipeline</h1>
<p class="sub">${esc(cfg.agency || 'Your agency')} · every deal, from first email to signed · updated ${now.toISOString().slice(0, 16).replace('T', ' ')}</p>
<div class="kpis">
  <div class="kpi"><small>Open deals</small><b>${open.length}</b><p>${usd(openSetup)} + ${usd(openMonthly)}/mo in play</p></div>
  <div class="kpi dark"><small>Revenue</small><div class="row">
    <div><p>Recurring</p><b class="o">${usd(sum.mrr)}/mo</b></div>
    <div><p>Setup fees won</p><b>${usd(sum.wonSetup)}</b></div>
    <div><p>Weighted forecast</p><b>${usd(sum.weighted)}</b></div>
    <div><p>Spent to get here</p><b>${usd(sum.spent)}</b></div></div>
    <p>First-year revenue ${usd(sum.firstYearRevenue)}${sum.returnOnSpend ? ` · ${sum.returnOnSpend.toLocaleString('en-US')}× what you spent` : ''}</p></div>
  <div class="kpi late"><small>Overdue follow-ups</small><b>${overdue.length}</b><p>wf run sends what is due</p></div>
  <div class="kpi won"><small>Won</small><b>${won.length}</b><p>clients · ${upsell.length} more services offered</p></div>
</div>
<div class="board">${columns}</div>
${upsell.length ? `<div class="upsell"><h2>Same clients, more services</h2>${upsell.map(({ b, d }) => `<p><span>${esc(b.name)} · ${esc(label(d.service))}</span><b>${price(d)}</b></p>`).join('')}</div>` : ''}
<div class="bar">
  <div><b>${open.length}</b><small>Open deals</small></div>
  <div><b>${usd(sum.pipeline)}</b><small>Open value · first year</small></div>
  <div><b class="o">${overdue.length}</b><small>Overdue</small></div>
  <div><b class="g">${won.length}</b><small>Won</small></div>
  <em>Forecast odds: ${Object.entries(STAGE_ODDS).filter(([, o]) => o > 0 && o < 1).map(([s, o]) => `${s} ${Math.round(o * 100)}%`).join(' · ')} · more for a client you have ${Math.round(UPSELL_ODDS * 100)}%</em>
</div>
</body></html>
`;
}
