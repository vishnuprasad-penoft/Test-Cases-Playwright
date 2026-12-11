import { Page } from '@playwright/test';
import { NetworkAndConsoleMonitor } from './network-monitor';

export interface WaitForAppReadyOptions {
  /** Quiet window after the last API response before considering React Query settled. */
  idleMs?: number;
  /** Maximum time to wait for queries and loading skeletons to finish. */
  timeoutMs?: number;
  /** Brief human-like settle pause after loading UI disappears. */
  settleMs?: number;
}

const LOADING_INDICATORS_SELECTOR =
  '[aria-busy="true"], table .animate-pulse, [data-testid*="skeleton"]';

/**
 * Waits like a human for a Growdesk page to finish loading:
 * 1. DOM ready + React root mounted
 * 2. All in-flight /api/v1 React Query requests finished & quiet
 * 3. PageSkeleton / TableSkeleton / aria-busy indicators dismissed
 * 4. Brief post-render settle check in case dependent queries start
 */
export async function waitForAppReady(
  page: Page,
  monitor?: NetworkAndConsoleMonitor,
  options: WaitForAppReadyOptions = {},
): Promise<void> {
  if (!page || page.isClosed()) return;

  const idleMs = options.idleMs ?? 350;
  const timeoutMs = options.timeoutMs ?? 15000;
  const settleMs = options.settleMs ?? 200;
  const deadline = Date.now() + timeoutMs;

  try {
    await page.waitForLoadState('domcontentloaded', {
      timeout: Math.min(timeoutMs, 8000),
    });
    await page
      .waitForFunction(
        () => {
          const root = document.getElementById('root');
          return Boolean(root && root.childElementCount > 0);
        },
        null,
        { timeout: Math.min(timeoutMs, 8000) },
      )
      .catch(() => {});

    const remainingAfterDom = Math.max(1000, deadline - Date.now());
    if (monitor) {
      await monitor.waitForApiIdle({
        idleMs,
        timeoutMs: remainingAfterDom,
      });
    } else {
      await page
        .waitForLoadState('networkidle', {
          timeout: Math.min(remainingAfterDom, 8000),
        })
        .catch(() => {});
    }

    // Wait for PageSkeleton / Table fetching / TableSkeleton loaders to finish
    const skeletonLoc = page.locator(LOADING_INDICATORS_SELECTOR);
    while (Date.now() < deadline && !page.isClosed()) {
      const count = await skeletonLoc.count().catch(() => 0);
      if (count === 0) break;
      await page.waitForTimeout(100);
    }

    if (settleMs > 0 && !page.isClosed()) {
      await page.waitForTimeout(settleMs);
    }

    // Re-check once in case mounting content kicked off a dependent React Query fetch
    if (monitor && monitor.inFlightCount > 0 && Date.now() < deadline) {
      await monitor.waitForApiIdle({
        idleMs,
        timeoutMs: Math.max(1000, deadline - Date.now()),
      });
    }
  } catch {
    // Non-fatal: let explicit test assertions report concrete UI/API failures.
  }
}

/**
 * Brief human-like pause between actions so debounced inputs, animations, and state settle.
 */
export async function humanPause(page: Page, ms = 300): Promise<void> {
  if (!page || page.isClosed() || ms <= 0) return;
  await page.waitForTimeout(ms);
}
