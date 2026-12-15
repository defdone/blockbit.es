// The notification email the team gets for each form message. Every user value goes through escape().
export type Message = { name: string; email: string; topics: string[]; message: string };

const escape = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

export const emailSubject = ({ name, topics }: Message) =>
  `Form submission from ${name}${topics.length ? ` (${topics.join(', ')})` : ''}`;

export const emailText = ({ name, email, topics, message }: Message) =>
  `${name} wrote through the form on blockbit.es\n${email}\nInterested in: ${topics.join(', ') || 'not specified'}\n\n${message}`;

// A quiet white column where the visitor's message is the one accent.
// Tables and inline styles, because that is what mail clients render.
export function emailHtml(m: Message) {
  const { name, email, topics, message } = m;
  const subject = emailSubject(m);
  const ink = '#0f1a3d',
    soft = '#4a5577',
    line = '#dbe4fb',
    blue = '#185ef7',
    sky = '#eef3ff';
  const font = 'font-family:Montserrat,Arial,Helvetica,sans-serif';
  const first = name.split(' ')[0];
  // email passed the strict pattern (no ?, &, =, quotes), so it is safe in the URL as is; the subject is encoded.
  // A plain @ matters: Gmail leaves "To" empty for %40.
  const reply = escape(`mailto:${email}?subject=${encodeURIComponent(`Re: ${subject}`)}`);
  const tags = topics
    .map(
      t =>
        `<span style="display:inline-block;margin:0 6px 6px 0;padding:5px 12px;border-radius:999px;background:${sky};color:${blue};font-size:13px;font-weight:700">${escape(t)}</span>`,
    )
    .join('');
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:#ffffff">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escape(message.slice(0, 140))}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff"><tr><td align="center" style="padding:40px 20px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;${font};color:${ink}">
<tr><td style="padding:0 0 36px;font-size:16px;font-weight:800;letter-spacing:-.01em;color:${ink}">Blockbit&#8204;<span style="display:inline-block;margin-left:1px;padding:1px 5px 2px;border-radius:4px;background:${ink};color:#ffffff;transform:rotate(-4deg)">.es</span></td></tr>
<tr><td style="font-size:22px;line-height:1.3;font-weight:800;letter-spacing:-.01em;color:${ink}">${escape(name)} wrote through the form</td></tr>
<tr><td style="padding:6px 0 0;font-size:14px;line-height:1.5"><a href="${reply}" style="color:${soft};text-decoration:none">${escape(email)}</a></td></tr>
${tags ? `<tr><td style="padding:18px 0 0;font-size:13px;color:${soft}"><div style="padding:0 0 8px">Interested in</div>${tags}</td></tr>` : ''}
<tr><td style="padding:26px 0 0"><div style="border-left:3px solid ${blue};padding:2px 0 2px 18px;font-size:17px;line-height:1.65;color:${ink};word-break:break-word">${escape(message).replace(/\n/g, '<br>')}</div></td></tr>
<tr><td style="padding:32px 0 0"><a href="${reply}" style="display:inline-block;background:${blue};color:#ffffff;text-decoration:none;font-size:15px;font-weight:700;padding:13px 26px;border-radius:999px">Reply to ${escape(first)}</a></td></tr>
<tr><td style="padding:40px 0 0"><div style="border-top:1px solid ${line};padding-top:16px;font-size:12px;line-height:1.6;color:${soft}">Sent from the contact form on blockbit&#8204;.es. Replying to this email also goes to ${escape(first)}.</div></td></tr>
</table></td></tr></table></body></html>`;
}
