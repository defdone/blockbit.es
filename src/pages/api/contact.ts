import type { APIRoute } from 'astro';
import { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM } from 'astro:env/server';
import { handleContact, allow } from '../../lib/contact.ts';

export const prerender = false;

const MAX_BYTES = 20_000; // the form's own limits add up to ~5.5 KB
const fail = (status: number, error: string) => Response.json({ error }, { status });

export const POST: APIRoute = async ({ request, clientAddress }) => {
  // Only our own page may post: browsers always send Origin on a cross-site POST.
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return fail(403, 'Message not sent.');
  // JSON only: a plain HTML form on another site cannot send this content type without CORS.
  if (!request.headers.get('content-type')?.startsWith('application/json')) return fail(415, 'Message not sent.');
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BYTES) return fail(413, 'Message too long.');
  let ip = 'unknown';
  try {
    ip = clientAddress;
  } catch {} // throws where the adapter cannot tell the address
  if (!allow(ip)) return fail(429, 'Too many messages. Try again in a few minutes.');

  const raw = await request.text();
  if (raw.length > MAX_BYTES) return fail(413, 'Message too long.');
  let input: unknown = null;
  try {
    input = JSON.parse(raw);
  } catch {}
  const { status, body } = await handleContact(input, { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM });
  return Response.json(body, { status });
};
