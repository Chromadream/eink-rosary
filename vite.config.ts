import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Relative URLs, so the build runs from any folder on a static host.
  base: './',
  build: {
    target: 'es2022',
    // Keep small theme files as files: inlining would load all of them.
    assetsInlineLimit: 0,
  },
  plugins: [
    VitePWA({
      // update.ts registers the worker, after the first prayer is on screen.
      injectRegister: false,
      // update.ts applies an update on the start screen, so it never interrupts prayer.
      registerType: 'prompt',
      workbox: {
        // Cache every language and theme; the page still loads only its own.
        globPatterns: ['**/*.{html,js,css,svg,png}'],
        clientsClaim: true,
        skipWaiting: false,
      },
      manifest: {
        name: 'Rosary',
        short_name: 'Rosary',
        description: 'A minimal rosary that works offline.',
        // No id: it would resolve to the root of the host, which other apps may
        // share. Browsers then use start_url, which is unique to this app.
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#ffffff',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
});
