// Contact form logic, kept free of Astro imports so `npm test` can run it directly.
import { emailHtml, emailSubject, emailText, type Message } from './contact-email.ts';

export const TOPICS = ['Blockchain', 'Game', 'AI agent', 'Social media', 'Not sure yet'];

type Env = { RESEND_API_KEY?: string; CONTACT_TO?: string; CONTACT_FROM?: string };
type Result = { status: number; body: { ok: true } | { error: string } };

// Plain addresses only: no commas, quotes, angle brackets, spaces or ?/=, so reply_to can never become
// several recipients or a display name, and a mailto: link to it cannot carry cc/body parameters.
const EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/;
// Control characters (keeps \t and \n, which the message may use).
const CONTROL = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u2028\u2029]/g;
const clean = (v: unknown) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(CONTROL, '').trim() : '');

// ponytail: per-instance memory, so the real limit is this times the warm instances. Add a Vercel Firewall
// rate-limit rule on /api/contact if spam gets through.
const hits = new Map<string, number[]>();
export function allow(ip: string, now = Date.now(), max = 5, windowMs = 10 * 60_000) {
  const recent = (hits.get(ip) ?? []).filter(t => now - t < windowMs);
  if (hits.size > 10_000) hits.clear(); // bound memory if someone rotates IPs
  hits.set(ip, [...recent, now]);
  return recent.length < max;
}

// The posted fields, cleaned; null when something required is missing or too long.
function readForm(b: Record<string, unknown>): Message | null {
  const name = clean(b.name).replace(/\s+/g, ' ');
  const email = clean(b.email);
  const message = clean(b.message);
  const topics = [b.topics].flat().filter((t): t is string => TOPICS.includes(t as string));
  const valid =
    name && name.length <= 200 && EMAIL.test(email) && email.length <= 254 && message && message.length <= 5000;
  return valid ? { name, email, topics, message } : null;
}

export async function handleContact(input: unknown, env: Env, send: typeof fetch = fetch): Promise<Result> {
  const b = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  // honeypot: bots fill it, so pretend success. Log it, so a wrongly caught person shows up in the logs.
  if (clean(b.hp_check)) {
    console.warn('contact: honeypot filled, not sent');
    return { status: 200, body: { ok: true } };
  }

  const form = readForm(b);
  if (!form) return { status: 400, body: { error: 'Fill in your name, a valid email and a message.' } };

  if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) {
    console.error('contact: missing RESEND_API_KEY, CONTACT_TO or CONTACT_FROM');
    return { status: 500, body: { error: 'Message not sent.' } };
  }

  const r = await send('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.CONTACT_FROM,
      to: env.CONTACT_TO.split(',').map(s => s.trim()),
      reply_to: form.email,
      subject: emailSubject(form),
      text: emailText(form),
      html: emailHtml(form),
    }),
  });

  if (!r.ok) {
    console.error('contact: resend failed', r.status, await r.text());
    return { status: 502, body: { error: 'Message not sent.' } };
  }
  return { status: 200, body: { ok: true } };
}
