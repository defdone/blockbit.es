import type { APIRoute } from 'astro';
import { site, email, social, services, projects, chainList } from '../data/site.ts';

// llms.txt (https://llmstxt.org): a plain-markdown summary for AI agents, built from the same data as the page.
export const GET: APIRoute = ({ site: origin }) =>
  new Response(
    `# ${site.name}

> Web3 & AI product studio. We design and build blockchain products, smart contracts, Web3 games and AI agents, then help crypto projects grow their communities. Games, blockchain and AI products since 2021.

Chains we work with: ${chainList}.

## Services

${services.map(s => `- ${s.title}: ${s.text}`).join('\n')}

## Selected work

${projects.map(p => `- [${p.name}](${p.url}) (${p.kind}): ${p.text}`).join('\n')}

## Contact

- Email: ${email}
- Contact form: ${new URL('/#contact', origin)}
${Object.entries(social)
  .map(([k, v]) => `- ${k === 'x' ? 'X' : 'LinkedIn'}: ${v}`)
  .join('\n')}
`,
    { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } },
  );
