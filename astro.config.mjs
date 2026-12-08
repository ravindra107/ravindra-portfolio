// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Change `site` to your production domain before deploying (used for sitemap, canonical URLs and OG tags).
export default defineConfig({
  site: 'https://ravindrasinghmeyda.dev',
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
  image: {
    layout: 'constrained',
  },
});
