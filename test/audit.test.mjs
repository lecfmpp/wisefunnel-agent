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
