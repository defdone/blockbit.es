# blockbit.es

One-page site built with [Astro](https://astro.build), deployed on Vercel. Every section is prerendered to static HTML.
Only `/api/contact` runs as a Vercel Function.

```
src/pages/index.astro       page: puts the sections together
src/layouts/Base.astro      html shell, hash-free in-page scrolling
src/components/             one file per section (Hero, Work, Faq, Contact, ...); Seo.astro holds the head tags
src/styles/global.css       tokens (colors, --hh header height), buttons, shared section layout
src/data/site.ts            all copy that changes: name, services, projects, steps, team, FAQ, chains, links
src/lib/contact.ts          contact form logic (validation, honeypot, rate limit, Resend call)
src/lib/contact-email.ts    the notification email (subject, text and HTML)
src/pages/api/contact.ts    POST /api/contact, the Vercel Function (origin, content type and size checks)
src/pages/llms.txt.ts       /llms.txt for AI agents, built from site.ts
src/assets/                 SVG line-art and logos, source PNGs (Astro outputs WebP in 3 sizes)
public/                     fonts (Montserrat, OFL), favicons, og.png
test/contact.test.ts        npm test
```

## Develop

```
npm install
npm run dev      # http://localhost:4321
npm test         # contact form logic
npm run format   # Prettier (npm run lint only checks)
npm run build    # output in .vercel/output
```

Node 22.12+ is required (Astro 7).

## Content

Edit `src/data/site.ts`. While `team.sample` is `true` the team section shows a "sample content" note.
Replace the people with real ones, then remove the flag.

## Contact form

Browser -> `POST /api/contact` (JSON) -> validation + honeypot -> [Resend](https://resend.com) API -> email to the team inbox.
`reply_to` is the visitor's address, so "Reply" in the mail client answers them. Nothing is stored.

Set these in Vercel -> Project -> Settings -> Environment Variables (Production and Preview). No secrets in the repo.

| Name             | Example                           | Notes                                     |
| ---------------- | --------------------------------- | ----------------------------------------- |
| `RESEND_API_KEY` | `re_...`                          | Resend -> API Keys, "Sending access"      |
| `CONTACT_TO`     | `team@your-domain.com`            | existing inbox; comma-separate several    |
| `CONTACT_FROM`   | `Blockbit.es <hello@blockbit.es>` | an address on a domain verified in Resend |

Spam: hidden honeypot field and 5 messages per IP per 10 minutes (per function instance). If bots get through, add a Vercel Firewall rate-limit rule on `/api/contact`.

## Analytics

Vercel Web Analytics (Project -> Analytics -> Enable). The script loads only after the visitor clicks "Allow"
in the consent banner; "Privacy settings" in the footer reopens it. The choice is kept in `localStorage` (`bb-analytics`).
A successful form send is tracked as the custom event `Contact form sent` (needs Vercel Pro).

## Deploy

Import the GitHub repo in Vercel (framework preset: Astro), add the env vars, enable Analytics,
then point the `blockbit.es` DNS at Vercel. `/projects` (old Webflow URL) redirects to `/#projects`.
