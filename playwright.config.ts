import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/browser',
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  fullyParallel: true,
  workers: 4,
  use: { locale: 'he-IL', viewport: { width: 375, height: 740 } },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 740 } } },
    // The girls use iPhone and iPad, so Safari's engine matters most.
    { name: 'webkit', use: { ...devices['iPhone 13'], viewport: { width: 375, height: 740 } } },
  ],
  webServer: [
    // A dev server may already be open for this project, so the checks run their own with a separate cache.
    { command: 'npx vite --port 4320 --strictPort --host 127.0.0.1 --bypass-lock', env: { VITE_CACHE: 'node_modules/.vite-checks' }, url: 'http://127.0.0.1:4320/tirgul/next/tools/harness/index.html' },
    { command: 'npx tsx tools/serve.ts', url: 'http://127.0.0.1:4311/tirgul/next/', env: { PORT: '4311' } },
  ],
});
