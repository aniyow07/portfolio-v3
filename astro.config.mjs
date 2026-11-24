import { defineConfig } from 'astro/config';

export default defineConfig({
  // Published as a GitHub Pages project page at aniyow07.github.io/portfolio-v3/.
  // Asset paths are built from import.meta.env.BASE_URL, so they follow this.
  site: 'https://aniyow07.github.io',
  base: '/portfolio-v3/',
  // No telemetry banner, no dev toolbar: the page should look the same in dev and build.
  devToolbar: { enabled: false },
});
