// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Change `site` to your production domain before deploying (used for sitemap, canonical URLs and OG tags).
export default defineConfig({
  site: 'https://ravindra.seahawkdirect.com',
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
  // PREVIEW=1 builds flat .html files (used for the hosted preview link).
  build: { format: process.env.PREVIEW ? 'file' : 'directory' },
  image: {
    layout: 'constrained',
  },
});
