import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleContact, allow } from '../src/lib/contact.ts';

const env = { RESEND_API_KEY: 'k', CONTACT_TO: 'a@x.io, b@x.io', CONTACT_FROM: 'Site <site@x.io>' };
const ok = { name: 'Ann\r\nBcc: evil@x.io', email: 'ann@x.io', message: 'Hi', topics: ['Game', 'hack'] };
let sent: any = null;
const send = (async (_url: string, opts: RequestInit) => {
  sent = JSON.parse(opts.body as string);
  return new Response('{}');
}) as typeof fetch;

test('rejects bad input', async () => {
  for (const b of [null, {}, { ...ok, email: 'nope' }, { ...ok, message: 'x'.repeat(5001) }, { ...ok, name: ['a'] }]) {
    assert.equal((await handleContact(b, env, send)).status, 400);
  }
});

test('honeypot skips sending', async () => {
  sent = null;
  assert.equal((await handleContact({ ...ok, hp_check: 'bot' }, env, send)).status, 200);
  assert.equal(sent, null);
});

test('missing env is a 500, not a crash', async () => {
  assert.equal((await handleContact(ok, {}, send)).status, 500);
});

test('sends mail with reply_to, known topics only, no newlines in subject', async () => {
  assert.equal((await handleContact(ok, env, send)).status, 200);
  assert.deepEqual(sent.to, ['a@x.io', 'b@x.io']);
  assert.equal(sent.reply_to, 'ann@x.io');
  assert.match(sent.subject, /^Form submission from Ann Bcc: evil@x.io \(Game\)$/);
  assert.ok(!/[\r\n]/.test(sent.subject));
});

test('provider failure is a 502', async () => {
  const fail = (async () => new Response('nope', { status: 422 })) as typeof fetch;
  assert.equal((await handleContact(ok, env, fail)).status, 502);
});

test('rejects addresses that could add recipients or mailto parameters', async () => {
  for (const email of ['a,b@x.io', 'a@x.io, b@x.io', 'Ann <ann@x.io>', 'a?cc=evil@x.io', '"a"@x.io', 'a@x']) {
    assert.equal((await handleContact({ ...ok, email }, env, send)).status, 400, email);
  }
});

test('html escapes user input and strips control characters', async () => {
  await handleContact(
    { ...ok, name: '<img src=x onerror=alert(1)>', message: 'a\u0000b <script>x</script>\r\nnext' },
    env,
    send,
  );
  assert.ok(!/<script|<img src=x/.test(sent.html));
  assert.match(sent.html, /&#60;script&#62;x&#60;\/script&#62;<br>next/);
  assert.ok(sent.text.includes('ab <script>x</script>\nnext'));
});

test('rate limit: 5 per window per ip', () => {
  const t = 1_000_000;
  for (let i = 0; i < 5; i++) assert.ok(allow('1.2.3.4', t + i));
  assert.ok(!allow('1.2.3.4', t + 10));
  assert.ok(allow('5.6.7.8', t + 10));
  assert.ok(allow('1.2.3.4', t + 11 * 60_000));
});

test('reply link fills To (plain @) and an encoded Re: subject', async () => {
  await handleContact({ ...ok, name: 'Ann Lee', email: 'ann@x.io' }, env, send);
  assert.ok(sent.html.includes('href="mailto:ann@x.io?subject=Re%3A%20Form%20submission%20from%20Ann%20Lee%20(Game)"'));
});
