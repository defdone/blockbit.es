// @ts-check
import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';

export default defineConfig({
  site: 'https://blockbit.es',
  output: 'static', // pages are prerendered; only /api/contact runs as a function
  adapter: vercel(),
  build: { inlineStylesheets: 'always' },
  vite: {
    build: {
      // Real browser targets for the CSS minifier (lightningcss). Without them it folds animation-timeline into the
      // animation shorthand, which browsers reject, and the scroll-linked animations (How we work, footer) never run.
      cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4'],
    },
  },
  redirects: { '/projects': '/#projects' },
  env: {
    schema: {
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
