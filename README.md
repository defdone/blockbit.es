# blockbit.es

One-page site built with [Astro](https://astro.build), deployed on Vercel. Every section is prerendered to static HTML.
Only `/api/contact` runs as a Vercel Function.

```
src/pages/index.astro       page: puts the sections together
src/components/             one file per section (Hero, Work, Faq, Contact, ...)
src/data/site.ts            all copy that changes: services, projects, process, team, FAQ, links
src/lib/contact.ts          contact form logic (validation, honeypot, Resend call)
src/pages/api/contact.ts    POST /api/contact, the Vercel Function
src/assets/                 SVG line-art and logos, source PNGs (Astro outputs WebP in 3 sizes)
public/                     fonts (Montserrat, OFL), favicons, og.png
test/contact.test.ts        npm test
```

## Develop

```
npm install
npm run dev      # http://localhost:4321
npm test         # contact form logic
npm run build    # output in .vercel/output
```

Node 22.12+ is required (Astro 7).

## Content

Edit `src/data/site.ts`. Sections with `sample: true` (process, team, FAQ) show a "sample content" note.
Replace the items with real content, then remove the flag.

## Contact form

Browser -> `POST /api/contact` (JSON) -> validation + honeypot -> [Resend](https://resend.com) API -> email to the team inbox.
`reply_to` is the visitor's address, so "Reply" in the mail client answers them. Nothing is stored.

Set these in Vercel -> Project -> Settings -> Environment Variables (Production and Preview). No secrets in the repo.

| Name | Example | Notes |
|---|---|---|
| `RESEND_API_KEY` | `re_...` | Resend -> API Keys, "Sending access" |
| `CONTACT_TO` | `team@your-domain.com` | existing inbox; comma-separate several |
| `CONTACT_FROM` | `Blockbit.es <no-reply@blockbit.es>` | any address on a domain verified in Resend; no mailbox needed |

Spam: hidden honeypot field. If bots get through, add a Vercel Firewall rate-limit rule on `/api/contact`.

## Analytics

Vercel Web Analytics (Project -> Analytics -> Enable). The script loads only after the visitor clicks "Allow"
in the consent banner; "Privacy settings" in the footer reopens it. The choice is kept in `localStorage` (`bb-analytics`).
A successful form send is tracked as the custom event `Contact form sent` (needs Vercel Pro).

## Deploy

Import the GitHub repo in Vercel (framework preset: Astro), add the env vars, enable Analytics,
then point the `blockbit.es` DNS at Vercel. `/projects` (old Webflow URL) redirects to `/#projects`.
