import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render, listTemplates, loadTemplate, siteData, pickTemplate } from '../lib/render.mjs';

test('variables are escaped, sections hide empty data', () => {
  const html = render('<h1>{{name}}</h1>{{#rating}}<b>{{rating}}</b>{{/rating}}{{^rating}}none{{/rating}}', { name: '<A&B>', rating: '' });
  assert.equal(html, '<h1>&lt;A&amp;B&gt;</h1>none');
});

test('arrays repeat, nested sections close correctly', () => {
  const html = render('{{#list}}[{{title}}{{#x}}!{{/x}}]{{/list}}', { list: [{ title: 'a', x: 1 }, { title: 'b' }] });
  assert.equal(html, '[a!][b]');
});

test('every template renders with minimal real data and no leftover tags', () => {
  const data = siteData({ name: 'Acme', niche: 'plumber', city: 'Kitchener', phone: '519 555 0142' }, { agency: 'Northlight' });
  for (const t of listTemplates()) {
    const html = render(loadTemplate(t.name), data);
    assert.ok(!/\{\{/.test(html), `${t.name} has leftover tags`);
    assert.ok(html.includes('Acme'));
    assert.ok(html.includes('tel:5195550142'));
    assert.ok(!/reviews/.test(html.replace(/<meta[^>]*>/g, '')) || !html.includes('★★★★★'), `${t.name} shows a rating that does not exist`);
  }
});

test('the niche picks the template', () => {
  assert.equal(pickTemplate('Emergency plumber'), 'trades');
  assert.equal(pickTemplate('nail salon'), 'beauty');
  assert.equal(pickTemplate('pizza restaurant'), 'food');
  assert.equal(pickTemplate('something else'), 'trades');
});
