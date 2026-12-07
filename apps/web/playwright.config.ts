import { existsSync } from 'node:fs'
import path from 'node:path'

import { defineConfig, devices } from '@playwright/test'

const e2eEnvPath = path.resolve(import.meta.dirname, '.env.e2e')

if (existsSync(e2eEnvPath)) {
  process.loadEnvFile(e2eEnvPath)
}

const baseUrl = process.env.PLAYWRIGHT_TEST_BASE_URL ?? 'http://localhost:3111'

console.log(`ℹ️ Using base URL "${baseUrl}"`)

const isCi = Boolean(process.env.CI)

const opts = {
  headless: isCi || Boolean(process.env.PLAYWRIGHT_HEADLESS),
}

export default defineConfig({
  webServer: {
    command: 'pnpm dev-e2e',
    url: baseUrl,
    reuseExistingServer: !isCi,
  },
  use: {
    baseURL: baseUrl,
    trace: 'on-first-retry',
  },
  testDir: './tests/e2e',
  fullyParallel: false,
  outputDir: './tests/e2e/test-results',
  // 'github' for GitHub Actions CI to generate annotations, plus a concise 'dot'
  // default 'list' when running locally
  reporter: isCi ? 'github' : 'list',
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: baseUrl,
        headless: opts.headless,
      },
    },
  ],
})
