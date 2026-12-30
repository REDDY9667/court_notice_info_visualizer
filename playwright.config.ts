import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:5194'
export default defineConfig({
  testDir: './tests',
  use: { baseURL, channel: process.env.USE_CHROME ? 'chrome' : undefined },
  projects: [
    { name: 'phone', use: { viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true } },
    { name: 'desktop', use: { viewport: { width: 1366, height: 900 } } },
  ],
  webServer: {
    command: (process.env.TEST_PREVIEW ? 'pnpm preview' : 'pnpm dev') +
      ' --host 127.0.0.1 --port 5194 --strictPort',
    url: baseURL,
  },
})
