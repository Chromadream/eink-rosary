import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:4173';

export default defineConfig({
  testDir: 'tests/e2e',
  use: { ...devices['Pixel 7'], baseURL: url },
  webServer: {
    command: 'npm run preview -- --port 4173 --strictPort',
    url,
  },
});
