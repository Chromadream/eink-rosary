import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:4173';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 4,
  timeout: 20_000,
  use: {
    ...devices['Pixel 7'],
    // The installed Chrome, so no separate browser download is needed.
    channel: 'chrome',
    baseURL: url,
    locale: 'en-GB',
  },
  webServer: {
    command: 'npx vite preview --port 4173 --strictPort',
    url,
  },
});
