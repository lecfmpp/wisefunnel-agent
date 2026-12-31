import { test } from 'node:test';
import assert from 'node:assert/strict';
import { looksReal, receivesEmail, emailProblem } from '../lib/emailcheck.mjs';

const mx = (answer) => async () => { if (answer instanceof Error) throw answer; return answer; };
const dns = (code) => Object.assign(new Error(code), { code });

test('made-up, unattended and scraped addresses are refused', () => {
  for (const e of ['', 'owner', 'you@example.com', 'name@roofing.ca', 'noreply@roofing.ca', 'info@yourdomain.com', 'logo@2x.png', 'frame-c685@mhtml.blink', 'abc@sentry.io', 'info@www.roofing.ca']) assert.equal(looksReal(e), false, e);
  for (const e of ['info@roofing.ca', 'Sam.Lee@roofing-kitchener.com', 'sampleroofing@gmail.com', 'info@sentrysecurity.ca']) assert.equal(looksReal(e), true, e);
});

test('a domain without a mail server is refused; a DNS failure is not', async () => {
  assert.equal(await receivesEmail('a.test', mx([{ exchange: 'mail.a.test' }])), true);
  assert.equal(await receivesEmail('b.test', mx([{ exchange: '' }])), false);
  assert.equal(await receivesEmail('c.test', mx(dns('ENOTFOUND'))), false);
  assert.equal(await receivesEmail('d.test', mx(dns('ENODATA'))), false);
  assert.equal(await receivesEmail('e.test', mx(dns('ETIMEOUT'))), true);
  assert.equal(await receivesEmail('e.test', mx(dns('ENOTFOUND'))), false, 'a failed lookup is not remembered');
});

test('the reason says what is wrong', async () => {
  assert.match(await emailProblem('info@f.test', mx(dns('ENOTFOUND'))), /f\.test does not receive email/);
  assert.equal(await emailProblem('info@g.test', mx([{ exchange: 'mx.g.test' }])), '');
});
