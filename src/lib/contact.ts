// Contact form logic, kept free of Astro imports so `npm test` can run it directly.
export const TOPICS = ['Blockchain', 'Game', 'AI agent', 'Social media', 'Not sure yet'];

type Env = { RESEND_API_KEY?: string; CONTACT_TO?: string; CONTACT_FROM?: string };
type Result = { status: number; body: { ok: true } | { error: string } };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

export async function handleContact(input: unknown, env: Env, send: typeof fetch = fetch): Promise<Result> {
  const b = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  if (clean(b.company)) return { status: 200, body: { ok: true } }; // honeypot: bots fill it, pretend success

  const name = clean(b.name).replace(/[\r\n]+/g, ' ');
  const email = clean(b.email);
  const message = clean(b.message);
  const topics = [b.topics].flat().filter((t): t is string => TOPICS.includes(t as string));
  if (!name || name.length > 200 || !EMAIL.test(email) || email.length > 254 || !message || message.length > 5000) {
    return { status: 400, body: { error: 'Fill in your name, a valid email and a message.' } };
  }

  if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) {
    console.error('contact: missing RESEND_API_KEY, CONTACT_TO or CONTACT_FROM');
    return { status: 500, body: { error: 'Message not sent.' } };
  }

  // ponytail: no rate limit, honeypot only. Add a Vercel Firewall rate-limit rule on /api/contact if spam shows up.
  const r = await send('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.CONTACT_FROM,
      to: env.CONTACT_TO.split(',').map(s => s.trim()),
      reply_to: email,
      subject: `blockbit.es: ${topics.length ? topics.join(', ') : 'message'} from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\nNeeds: ${topics.join(', ') || '-'}\n\n${message}`,
    }),
  });

  if (!r.ok) {
    console.error('contact: resend failed', r.status, await r.text());
    return { status: 502, body: { error: 'Message not sent.' } };
  }
  return { status: 200, body: { ok: true } };
}
