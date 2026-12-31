import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scorePage, normalizeUrl, grade, auditUrl } from '../lib/audit.mjs';

const good = `<!doctype html><html><head><meta name="viewport" content="width=device-width">
<title>Acme Plumbing · Plumber in Kitchener</title>
<meta name="description" content="Fast, honest plumbing in Kitchener and Waterloo. Call for a free quote today.">
<script type="application/ld+json">{"@type":"Plumber","name":"Acme"}</script></head>
<body><h1>Plumber</h1><a href="tel:+15195550142">Call</a><form></form><footer>© 2026 Acme</footer></body></html>`;

test('a complete page scores 100', () => {
  const r = scorePage({ finalUrl: 'https://acme.ca/', ms: 800, html: good, year: 2026 });
  assert.equal(r.score, 100);
  assert.ok(r.findings.every((f) => f.ok));
});

test('a bare page scores low and names the gaps', () => {
  const r = scorePage({ finalUrl: 'http://acme.ca/', ms: 7000, html: '<html><body>Hi © 2017</body></html>', year: 2026 });
  assert.equal(r.score, 0);
  assert.ok(r.findings.find((f) => f.check === 'fresh' && !f.ok));
  assert.ok(r.findings.find((f) => f.check === 'https' && !f.ok));
});

test('slow but not terrible gets half the speed points', () => {
  const r = scorePage({ finalUrl: 'https://a.ca', ms: 3500, html: good, year: 2026 });
  assert.equal(r.findings.find((f) => f.check === 'speed').points, 8);
});

test('no website scores zero without a network call', async () => {
  const r = await auditUrl('');
  assert.equal(r.score, 0);
  assert.match(r.findings[0].text, /No website/);
});

test('helpers', () => {
  assert.equal(normalizeUrl('acme.ca'), 'https://acme.ca');
  assert.equal(normalizeUrl('http://acme.ca'), 'http://acme.ca');
  assert.equal(grade(90), 'A');
  assert.equal(grade(10), 'F');
});

const serve = async (status, html, run) => {
  const real = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: status < 400, status, url: 'https://acme.ca/', text: async () => html });
  try { return await run(); } finally { globalThis.fetch = real; }
};

test('a site that blocks robots is unread, not broken', async () => {
  for (const [status, html] of [[403, 'Forbidden'], [200, '<title>Just a moment...</title>']]) {
    const r = await serve(status, html, () => auditUrl('acme.ca'));
    assert.equal(r.score, null);
    assert.equal(r.unread, true);
    assert.deepEqual(r.findings, []);
  }
  assert.equal((await serve(404, 'Not found', () => auditUrl('acme.ca'))).score, 5);
});

test('a page drawn by JavaScript is never said to lack a form', () => {
  const shell = '<html><head><title>Acme Plumbing Kitchener</title><script src="/app.js"></script></head><body><div id="root"></div></body></html>';
  const lead = scorePage({ finalUrl: 'https://a.ca', ms: 500, html: shell, year: 2026 }).findings.find((f) => f.check === 'lead');
  assert.equal(lead.ok, true);
  assert.equal(lead.unsure, true);
});

test('booking platforms and buttons count as booking', () => {
  for (const x of ['<a href="https://getsquire.com/booking/acme">Squire</a>', '<a href="/x">Book an appointment</a>', '<a href="/x">Get a free estimate</a>']) {
    assert.equal(scorePage({ finalUrl: 'https://a.ca', ms: 500, html: x, year: 2026 }).findings.find((f) => f.check === 'lead').ok, true, x);
  }
});
