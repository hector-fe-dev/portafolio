import { defineConfig } from 'astro/config';

// The repo is called "portafolio", so GitHub Pages serves the site from /portafolio/.
export default defineConfig({
  site: 'https://hector-fe-dev.github.io',
  base: '/portafolio/',
  trailingSlash: 'always',
});
