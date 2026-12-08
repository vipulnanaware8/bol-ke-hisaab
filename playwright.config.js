// End-to-end tests in a real browser (Chromium).
//   npm run test:e2e    builds nothing itself: serves the last `npm run build` with `vite preview`
//   npm run test:smoke  runs the same checks against the live site (or BASE_URL if set)
import { defineConfig, devices } from '@playwright/test';

const LIVE_URL = 'https://bol-ke-hisaab-2026.web.app';
const smoke = process.env.npm_lifecycle_event === 'test:smoke';
const baseURL = process.env.BASE_URL ?? (smoke ? LIVE_URL : 'http://localhost:4173');
const local = baseURL.startsWith('http://localhost');

export default defineConfig({
  testDir: 'e2e',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    // Same as a shop owner's phone: Indian English locale and time zone.
    locale: 'en-IN',
    timezoneId: 'Asia/Kolkata',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: local
    ? {
        command: 'npm run preview -- --port 4173 --strictPort',
        url: 'http://localhost:4173',
        reuseExistingServer: !process.env.CI,
      }
    : undefined,
});
