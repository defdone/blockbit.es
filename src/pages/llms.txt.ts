import type { APIRoute } from 'astro';
import { email, social, services, projects } from '../data/site.ts';

// llms.txt (https://llmstxt.org): a plain-markdown summary for AI agents, built from the same data as the page.
export const GET: APIRoute = () => new Response(`# Blockbit.es

> Web3 & AI product studio. We design and build blockchain products, smart contracts, Web3 games and AI agents, then help crypto projects grow their communities. 50+ projects in 10 years.

Chains we work with: Casper, Polygon, NEAR, Sui and EVM-compatible chains.

## Services

${services.map(s => `- ${s.title}: ${s.text}`).join('\n')}

## Selected work

${projects.map(p => `- [${p.name}](${p.url}) (${p.kind}): ${p.text}`).join('\n')}

## Contact

- Email: ${email}
- Contact form: https://blockbit.es/#contact
${Object.entries(social).map(([k, v]) => `- ${k === 'x' ? 'X' : 'LinkedIn'}: ${v}`).join('\n')}
`, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
