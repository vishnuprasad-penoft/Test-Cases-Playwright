import { test as base, expect, Page, BrowserContext } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';
import { NetworkAndConsoleMonitor } from '../helpers/network-monitor';
import { QACleanupHelper } from '../helpers/cleanup.helper';
import { waitForAppReady } from '../helpers/page-readiness.helper';
import { ensureBackendReady } from '../helpers/backend-health.helper';

const REPO_ROOT = fs.existsSync(path.resolve(process.cwd(), 'playwright.config.js'))
  ? process.cwd()
  : path.resolve(process.cwd(), '..');

function readRootEnv(): Record<string, string> {
  const result: Record<string, string> = {};
  const envPath = path.resolve(REPO_ROOT, '.env');
  if (!fs.existsSync(envPath)) return result;
  for (const line of fs.readFileSync(envPath, 'utf-8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    const idx = trimmed.indexOf('=');
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed
      .slice(idx + 1)
      .trim()
      .replace(/^(['"])(.*)\1$/, '$2');
    if (key) result[key] = val;
  }
  return result;
}

const rootEnv = readRootEnv();
const SITE_BASE_URL =
  process.env.PLAYWRIGHT_BASE_URL ||
  rootEnv.PLAYWRIGHT_BASE_URL ||
  process.env.FRONTEND_URL ||
  rootEnv.FRONTEND_URL ||
  process.env.VITE_SITE_URL ||
  rootEnv.VITE_SITE_URL ||
  'https://designv2.growdesks.com';
const DERIVED_API_URL = (() => {
  try {
    const parsed = new URL(SITE_BASE_URL);
    if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
      return 'http://localhost:5000/api/v1';
    }
    return `${parsed.origin}/api/v1`;
  } catch {
    return 'http://localhost:5000/api/v1';
  }
})();
const BACKEND_API_URL =
  process.env.BACKEND_API_URL ||
  rootEnv.BACKEND_API_URL ||
  process.env.VITE_API_URL ||
  rootEnv.VITE_API_URL ||
  DERIVED_API_URL;
const ADMIN_EMAIL =
  process.env.E2E_ADMIN_EMAIL ||
  rootEnv.E2E_ADMIN_EMAIL ||
  process.env.VITE_LOGIN_USERNAME ||
  rootEnv.VITE_LOGIN_USERNAME ||
  process.env.E2E_ADMIN_EMAIL ||
  process.env.QA_ADMIN_EMAIL ||
  '';
const ADMIN_PASSWORD =
  process.env.E2E_ADMIN_PASSWORD ||
  rootEnv.E2E_ADMIN_PASSWORD ||
  process.env.VITE_LOGIN_PASSWORD ||
  rootEnv.VITE_LOGIN_PASSWORD ||
  process.env.E2E_ADMIN_PASSWORD ||
  process.env.QA_ADMIN_PASSWORD ||
  '';

const AUTH_STATE_DIR = path.join(REPO_ROOT, '.playwright', '.auth');
const VIDEO_DIR = path.join(REPO_ROOT, '.playwright', 'results', 'videos');
const ADMIN_STORAGE_PATH = path.join(AUTH_STATE_DIR, 'admin-storage.json');
const ADMIN_META_PATH = path.join(AUTH_STATE_DIR, 'admin-meta.json');

function isCacheFresh(filePath: string, expectedEmail: string, maxAgeMs = 10 * 60 * 1000): boolean {
  if (!fs.existsSync(filePath) || !fs.existsSync(ADMIN_META_PATH)) return false;
  try {
    const meta = JSON.parse(fs.readFileSync(ADMIN_META_PATH, 'utf-8'));
    if (meta.email !== expectedEmail) return false;
    const storage = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    const tokenCookie = storage.cookies?.find((c: any) => c.name === 'access_token');
    if (!tokenCookie || !tokenCookie.expires || tokenCookie.expires * 1000 <= Date.now() + 60000) {
      return false;
    }
  } catch {
    return false;
  }
  const stat = fs.statSync(filePath);
  return Date.now() - stat.mtimeMs < maxAgeMs;
}

const pageMonitorMap = new WeakMap<Page, NetworkAndConsoleMonitor>();

function wrapPageNavigationWithReadiness(
  page: Page,
  monitor: NetworkAndConsoleMonitor,
): void {
  const originalGoto = page.goto.bind(page);
  page.goto = async (url, options) => {
    const response = await originalGoto(url, options);
    await waitForAppReady(page, monitor);
    return response;
  };

  const originalReload = page.reload.bind(page);
  page.reload = async (options) => {
    const response = await originalReload(options);
    await waitForAppReady(page, monitor);
    return response;
  };

  const originalGoBack = page.goBack.bind(page);
  page.goBack = async (options) => {
    const response = await originalGoBack(options);
    await waitForAppReady(page, monitor);
    return response;
  };

  const originalGoForward = page.goForward.bind(page);
  page.goForward = async (options) => {
    const response = await originalGoForward(options);
    await waitForAppReady(page, monitor);
    return response;
  };
}

export interface QAWorkerFixtures {
  adminStoragePath: string;
}

export interface QATestFixtures {
  adminPage: Page;
  monitor: NetworkAndConsoleMonitor;
  cleanup: QACleanupHelper;
  apiBaseUrl: string;
}

export const test = base.extend<QATestFixtures, QAWorkerFixtures>({
  adminStoragePath: [
    async ({ browser }, use) => {
      if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
        throw new Error(
          'Missing E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD in QA_TestCases_Playwright/.env',
        );
      }
      await ensureBackendReady(BACKEND_API_URL);
      fs.mkdirSync(AUTH_STATE_DIR, { recursive: true });

      if (!isCacheFresh(ADMIN_STORAGE_PATH, ADMIN_EMAIL)) {
        const context = await browser.newContext();
        const page = await context.newPage();

        await page.goto('/admin/login');
        await page.locator('input[name="email"]').fill(ADMIN_EMAIL);
        await page.locator('input[name="password"]').fill(ADMIN_PASSWORD);

        const [loginResponse] = await Promise.all([
          page.waitForResponse(
            (res) => res.url().includes('/auth/login') && res.request().method() === 'POST',
          ),
          page.locator('button[type="submit"]').click(),
        ]);

        expect([200, 202]).toContain(loginResponse.status());
        await page.waitForURL(/\/admin\/(dashboard|console)/, { timeout: 20000 });
        await waitForAppReady(page);
        await context.storageState({ path: ADMIN_STORAGE_PATH });
        fs.writeFileSync(
          ADMIN_META_PATH,
          JSON.stringify({ email: ADMIN_EMAIL, cachedAt: new Date().toISOString() }),
          'utf-8',
        );
        await context.close();
      }

      await use(ADMIN_STORAGE_PATH);
    },
    { scope: 'worker' },
  ],

  apiBaseUrl: async ({}, use) => {
    await use(BACKEND_API_URL);
  },

  cleanup: async ({ playwright, adminStoragePath }, use) => {
    const helper = new QACleanupHelper();
    await use(helper);
    const api = await playwright.request.newContext({
      storageState: adminStoragePath,
    });
    await helper.cleanupUsers(api, BACKEND_API_URL);
    await helper.cleanupDomains(api, BACKEND_API_URL);
    await helper.cleanupLocations(api, BACKEND_API_URL);
    await helper.cleanupRoles(api, BACKEND_API_URL);
    await helper.cleanupDepartments(api, BACKEND_API_URL);
    await api.dispose();
  },

  adminPage: async ({ browser, adminStoragePath }, use, testInfo) => {
    fs.mkdirSync(VIDEO_DIR, { recursive: true });
    const context: BrowserContext = await browser.newContext({
      storageState: adminStoragePath,
      recordVideo: {
        dir: VIDEO_DIR,
        size: { width: 1280, height: 720 },
      },
    });
    const page = await context.newPage();
    const netMonitor = new NetworkAndConsoleMonitor(page, BACKEND_API_URL);
    pageMonitorMap.set(page, netMonitor);
    wrapPageNavigationWithReadiness(page, netMonitor);
    await use(page);

    const video = page.video();
    await context.close();
    if (video) {
      const videoPath = await video.path().catch(() => null);
      if (videoPath && testInfo.status !== 'passed' && testInfo.status !== testInfo.expectedStatus) {
        await testInfo.attach('video', { path: videoPath, contentType: 'video/webm' });
      } else if (videoPath && fs.existsSync(videoPath)) {
        fs.unlinkSync(videoPath);
      }
    }
  },

  monitor: async ({ adminPage }, use) => {
    const netMonitor =
      pageMonitorMap.get(adminPage) ||
      new NetworkAndConsoleMonitor(adminPage, BACKEND_API_URL);
    await use(netMonitor);
  },
});

export { expect };
