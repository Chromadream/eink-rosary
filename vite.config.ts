import { defineConfig } from 'vite';

export default defineConfig({
  // Relative URLs, so the build runs from any folder on a static host.
  base: './',
  build: {
    target: 'es2022',
    // Keep small theme files as files: inlining would load all of them.
    assetsInlineLimit: 0,
  },
});
