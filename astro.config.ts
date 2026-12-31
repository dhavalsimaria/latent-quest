import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, passthroughImageService } from 'astro/config';
import { contentRulesIntegration } from './scripts/content-rules-integration';
import { site } from './src/config/site';
import { classifyTokens } from './src/lib/shiki-classes';

export default defineConfig({
  site: site.url,
  trailingSlash: 'ignore',
  integrations: [contentRulesIntegration(), react(), mdx(), sitemap()],
  image: { service: passthroughImageService() },
  build: { inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
  markdown: {
    // unified (remark/rehype) so that the Shiki transformer below applies to MDX.
    processor: unified(),
    shikiConfig: { theme: 'css-variables', transformers: [classifyTokens] },
  },
  security: {
    csp: {
      algorithm: 'SHA-256',
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'none'",
        'upgrade-insecure-requests',
      ],
      scriptDirective: { resources: ["'self'"] },
      styleDirective: { resources: ["'self'"] },
    },
  },
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
});
