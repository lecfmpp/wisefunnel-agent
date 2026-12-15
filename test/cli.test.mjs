import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const home = mkdtempSync(join(tmpdir(), 'wf-'));
const wf = (...a) => JSON.parse(execFileSync(process.execPath, ['bin/wf.mjs', ...a, '--json'], { env: { ...process.env, WF_HOME: home } }).toString());
const fails = (...a) => assert.throws(() => execFileSync(process.execPath, ['bin/wf.mjs', ...a], { env: { ...process.env, WF_HOME: home }, stdio: 'pipe' }));

test('the whole loop: add, build, draft, approve, send, follow up', () => {
  wf('init', '--agency', 'Northlight Marketing', '--name', 'Sam', '--email', 'sam@example.com');
  const b = wf('add', '--name', 'Acme Plumbing', '--city', 'Kitchener', '--niche', 'plumber', '--email', 'owner@acme.test');
  assert.equal(b.id, 'acme-plumbing-kitchener');
  const site = wf('build', b.id);
  assert.ok(existsSync(site.path));

  const bad = wf('draft', b.id, '--channel', 'email', '--subject', 'Hi', '--body', 'Hello');
  assert.ok(bad.problems.length > 0);
  fails('approve', bad.id);

  const d = wf('draft', b.id, '--channel', 'email', '--subject', 'Your site', '--body', 'Hi, I built a demo. Want it?\\n\\nSam, Northlight Marketing\\nReply stop and I will not write again.');
  assert.deepEqual(d.problems, []);
  fails('sent', d.id);
  const ok = wf('approve', d.id);
  assert.match(ok.link, /^mailto:owner%40acme\.test/);
  wf('sent', d.id);
  assert.equal(wf('show', b.id).stage, 'Contacted');
  assert.equal(wf('due', '--days', '4').length, 1);
});

test('do-not-contact blocks drafts', () => {
  wf('dnc', 'owner@acme.test');
  fails('draft', 'acme', '--channel', 'email', '--subject', 'x', '--body', 'y');
});
