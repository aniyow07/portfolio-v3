import { defineConfig } from 'astro/config';

export default defineConfig({
  // No telemetry banner, no dev toolbar: the page should look the same in dev and build.
  devToolbar: { enabled: false },
});
