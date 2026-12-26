// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://itsjath.com',
  compressHTML: false,
  // old links keep working
  redirects: {
    '/work': '/#work',
    '/contact': '/#contact',
    '/work/forestlygames': '/work/company-app/',
  },
});
