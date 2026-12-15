import type { APIRoute } from 'astro';
import { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM } from 'astro:env/server';
import { handleContact } from '../../lib/contact.ts';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const input = await request.json().catch(() => null);
  const { status, body } = await handleContact(input, { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM });
  return Response.json(body, { status });
};
