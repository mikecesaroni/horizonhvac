import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://horizoncomfort.com',
  redirects: {
    '/maintenance-plans': '/horizon-comfort-club/',
  },
  // The live site serves the slash version of every page. Hard-coded links
  // still need the slash; this keeps generated canonicals, sitemap URLs and
  // routes on the same form, including /emergency/.
  trailingSlash: 'always',
  integrations: [
    sitemap({
      // Ad-only landing pages are noindex, keep them out of the sitemap too, so we're
      // not sending search engines a mixed signal.
      filter: (page) =>
        !page.includes('/free-estimate') &&
        !page.endsWith('/welcome/') &&
        !page.includes('/black-friday') &&
        !page.includes('/500-off-new-installs') &&
        !page.includes('/repair-landing') &&
        !page.includes('/why-horizon') &&
        !page.includes('/services/emergency-service'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
