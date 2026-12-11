import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, devices } from '@playwright/test'

function loadRootEnv() {
  const envPath = path.resolve(process.cwd(), '.env')
  if (!fs.existsSync(envPath)) return
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue
    const idx = trimmed.indexOf('=')
    const key = trimmed.slice(0, idx).trim()
    const val = trimmed
      .slice(idx + 1)
      .trim()
      .replace(/^(['"])(.*)\1$/, '$2')
    if (key && !process.env[key]) {
      process.env[key] = val
    }
  }
}

loadRootEnv()

const isLive = process.env.E2E_LIVE !== '0'
const includeLegacySpecs = process.env.INCLUDE_LEGACY_E2E === '1'
const BASE_URL =
  process.env.PLAYWRIGHT_BASE_URL ||
  process.env.FRONTEND_URL ||
  process.env.VITE_SITE_URL ||
  'https://designv2.growdesks.com'

const PW_SPEED_PRESETS = {
  normal: 50,
  slow: 220,
  'very-slow': 550,
}
const resolvedSlowMo =
  process.env.PLAYWRIGHT_SLOW_MO !== undefined &&
  process.env.PLAYWRIGHT_SLOW_MO !== ''
    ? Number(process.env.PLAYWRIGHT_SLOW_MO)
    : (PW_SPEED_PRESETS[String(process.env.PW_SPEED || '').toLowerCase()] ?? 50)

export default defineConfig({
  testDir: '.',
  // Place all new or updated module tests under pLaywright/<module>/tests/*.spec.{js,ts}.
  testMatch: includeLegacySpecs
    ? ['pLaywright/*/**/*.spec.{js,ts}', 'e2e/specs/**/*.spec.{js,ts}']
    : ['pLaywright/*/**/*.spec.{js,ts}'],
  testIgnore: [
    '**/node_modules/**',
    '**/dist/**',
    '.playwright/**',
    'pLaywright/_shared/**',
  ],
  outputDir: './.playwright/results',
  fullyParallel: false,
  workers: isLive ? 1 : 2,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  timeout: 90000,
  expect: {
    timeout: 15000,
  },
  reporter: [
    ['list'],
    [
      'html',
      {
        outputFolder: './.playwright/html-report',
        open: 'never',
      },
    ],
    ['./e2e/reporters/qaBugReportReporter.js'],
  ],
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 20000,
    navigationTimeout: 30000,
    viewport: { width: 1366, height: 768 },
    launchOptions: {
      slowMo: resolvedSlowMo,
    },
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
})
