import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleContact } from '../src/lib/contact.ts';

const env = { RESEND_API_KEY: 'k', CONTACT_TO: 'a@x.io, b@x.io', CONTACT_FROM: 'Site <site@x.io>' };
const ok = { name: 'Ann\r\nBcc: evil@x.io', email: 'ann@x.io', message: 'Hi', topics: ['Game', 'hack'] };
let sent: any = null;
const send = (async (_url: string, opts: RequestInit) => { sent = JSON.parse(opts.body as string); return new Response('{}'); }) as typeof fetch;

test('rejects bad input', async () => {
  for (const b of [null, {}, { ...ok, email: 'nope' }, { ...ok, message: 'x'.repeat(5001) }, { ...ok, name: ['a'] }]) {
    assert.equal((await handleContact(b, env, send)).status, 400);
  }
});

test('honeypot skips sending', async () => {
  sent = null;
  assert.equal((await handleContact({ ...ok, company: 'bot' }, env, send)).status, 200);
  assert.equal(sent, null);
});

test('missing env is a 500, not a crash', async () => {
  assert.equal((await handleContact(ok, {}, send)).status, 500);
});

test('sends mail with reply_to, known topics only, no newlines in subject', async () => {
  assert.equal((await handleContact(ok, env, send)).status, 200);
  assert.deepEqual(sent.to, ['a@x.io', 'b@x.io']);
  assert.equal(sent.reply_to, 'ann@x.io');
  assert.match(sent.subject, /^blockbit\.es: Game from Ann Bcc/);
  assert.ok(!/[\r\n]/.test(sent.subject));
});

test('provider failure is a 502', async () => {
  const fail = (async () => new Response('nope', { status: 422 })) as typeof fetch;
  assert.equal((await handleContact(ok, env, fail)).status, 502);
});
