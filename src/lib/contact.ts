// Contact form logic, kept free of Astro imports so `npm test` can run it directly.
export const TOPICS = ['Blockchain', 'Game', 'AI agent', 'Social media', 'Not sure yet'];

type Env = { RESEND_API_KEY?: string; CONTACT_TO?: string; CONTACT_FROM?: string };
type Result = { status: number; body: { ok: true } | { error: string } };

// Plain addresses only: no commas, quotes, angle brackets, spaces or ?/=, so reply_to can never become
// several recipients or a display name, and a mailto: link to it cannot carry cc/body parameters.
const EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/;
// Control characters (keeps \t and \n, which the message may use).
const CONTROL = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u2028\u2029]/g;
const clean = (v: unknown) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(CONTROL, '').trim() : '');
const escape = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// ponytail: per-instance memory, so the real limit is this times the warm instances. Add a Vercel Firewall
// rate-limit rule on /api/contact if spam gets through.
const hits = new Map<string, number[]>();
export function allow(ip: string, now = Date.now(), max = 5, windowMs = 10 * 60_000) {
  const recent = (hits.get(ip) ?? []).filter(t => now - t < windowMs);
  if (hits.size > 10_000) hits.clear(); // bound memory if someone rotates IPs
  hits.set(ip, [...recent, now]);
  return recent.length < max;
}

export async function handleContact(input: unknown, env: Env, send: typeof fetch = fetch): Promise<Result> {
  const b = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  // honeypot: bots fill it, so pretend success. Log it, so a wrongly caught person shows up in the logs.
  if (clean(b.hp_check)) { console.warn('contact: honeypot filled, not sent'); return { status: 200, body: { ok: true } }; }

  const name = clean(b.name).replace(/\s+/g, ' ');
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

  const r = await send('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.CONTACT_FROM,
      to: env.CONTACT_TO.split(',').map(s => s.trim()),
      reply_to: email,
      subject: `blockbit.es: ${topics.length ? topics.join(', ') : 'message'} from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\nNeeds: ${topics.join(', ') || '-'}\n\n${message}`,
      html: emailHtml(name, email, topics, message),
    }),
  });

  if (!r.ok) {
    console.error('contact: resend failed', r.status, await r.text());
    return { status: 502, body: { error: 'Message not sent.' } };
  }
  return { status: 200, body: { ok: true } };
}

// Brand-coloured notification. Every user value goes through escape(); tables and inline styles for mail clients.
export function emailHtml(name: string, email: string, topics: string[], message: string) {
  const font = "font-family:Montserrat,Arial,Helvetica,sans-serif";
  const label = `${font};font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#4a5577;padding:0 0 6px`;
  const pills = topics.length
    ? topics.map(t => `<span style="display:inline-block;margin:0 6px 6px 0;padding:6px 12px;border:2px solid #185ef7;border-radius:999px;color:#185ef7;font-weight:700;font-size:14px">${escape(t)}</span>`).join('')
    : '<span style="color:#4a5577">Not specified</span>';
  return `<!DOCTYPE html><html><body style="margin:0;padding:24px 12px;background:#eef3ff">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:2px solid #185ef7;border-radius:20px;${font};color:#0f1a3d">
<tr><td style="background:#185ef7;border-radius:17px 17px 0 0;padding:22px 28px;color:#ffffff;${font}">
<div style="font-size:13px;font-weight:700;opacity:.85">blockbit.es contact form</div>
<div style="font-size:24px;font-weight:800;line-height:1.2;margin-top:4px">New message from ${escape(name)}</div></td></tr>
<tr><td style="padding:24px 28px 8px">
<div style="${label}">From</div>
<div style="font-size:16px;font-weight:700">${escape(name)}</div>
<div style="font-size:15px;margin:2px 0 18px"><a href="mailto:${escape(encodeURIComponent(email))}" style="color:#185ef7">${escape(email)}</a></div>
<div style="${label}">Needs</div>
<div style="margin-bottom:12px">${pills}</div>
<div style="${label}">Message</div>
<div style="background:#eef3ff;border-radius:14px;padding:16px 18px;font-size:15px;line-height:1.6;white-space:pre-wrap;word-break:break-word">${escape(message).replace(/\n/g, '<br>')}</div>
</td></tr>
<tr><td style="padding:16px 28px 28px">
<a href="mailto:${escape(encodeURIComponent(email))}" style="display:inline-block;background:#185ef7;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:14px 26px;border-radius:999px">Reply to ${escape(name)}</a>
<div style="font-size:12px;color:#4a5577;margin-top:14px">Hitting “Reply” in your mail app also answers ${escape(email)}.</div>
</td></tr></table></td></tr></table></body></html>`;
}
