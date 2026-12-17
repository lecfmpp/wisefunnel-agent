import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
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

// A throwaway home folder, so the tests never touch the real one (HOME on Linux and macOS, USERPROFILE on Windows).
const inHome = (dir, ...a) => JSON.parse(execFileSync(process.execPath, ['bin/wf.mjs', ...a, '--json'], { env: { ...process.env, HOME: dir, USERPROFILE: dir, WF_HOME: join(dir, 'WiseFunnel'), CLAUDE_PLUGIN_ROOT: '' }, stdio: 'pipe' }).toString());
const skillsFound = (dir) => inHome(dir, 'status').checks.find((x) => x.name.startsWith('Skills')).ok;
const newHome = () => mkdtempSync(join(tmpdir(), 'wf-home-'));

for (const [host, folder] of Object.entries({ claude: '.claude', codex: '.agents', cursor: '.agents', antigravity: '.agents', gemini: '.agents' })) {
  test(`skills install --host ${host}: every skill lands where it is read, and status sees it`, () => {
    const dir = newHome();
    assert.equal(skillsFound(dir), false);
    const r = inHome(dir, 'skills', 'install', '--host', host);
    assert.equal(r.target, join(dir, folder, 'skills'));
    assert.deepEqual(r.skills, readdirSync('skills'));
    for (const n of r.skills) assert.ok(existsSync(join(r.target, n, 'SKILL.md')), n);
    assert.deepEqual(r.oldCopies, []);
    assert.equal(skillsFound(dir), true);
  });
}

test('skills install: --dir, unknown hosts and copies left by early builds', () => {
  const dir = newHome();
  assert.ok(existsSync(join(inHome(dir, 'skills', 'install', '--dir', join(dir, 'mine')).target, 'wf-quick-start', 'SKILL.md')));
  assert.throws(() => inHome(dir, 'skills', 'install', '--host', 'nope'));
  mkdirSync(join(dir, '.codex', 'skills', 'wf-quick-start'), { recursive: true });
  assert.equal(skillsFound(dir), true);
  assert.deepEqual(inHome(dir, 'skills', 'install', '--host', 'codex').oldCopies, [join(dir, '.codex', 'skills')]);
});

test('adding a business without a website says to look them up first', () => {
  const dir = newHome();
  const run = (...a) => execFileSync(process.execPath, ['bin/wf.mjs', ...a], { env: { ...process.env, WF_HOME: dir }, stdio: 'pipe' }).toString();
  const add = (...a) => run('add', ...a);
  run('init', '--agency', 'Test Agency', '--name', 'Sam', '--email', 'sam@example.com');
  assert.match(add('--name', 'No Site Plumbing'), /look them up before you tell them/);
  assert.doesNotMatch(add('--name', 'Has Site Plumbing', '--website', 'example.com'), /look them up/);
});
