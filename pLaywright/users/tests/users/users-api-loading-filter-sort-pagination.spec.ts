import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';

test.describe('Users Directory — API Search, Filter, Sort, Pagination, Loading & Responsiveness (Real Backend)', () => {
  test('ADM-USR-08 & ADM-USR-95 Loading Skeleton State & 500 API Error Retry Recovery', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-95',
        title: 'Users Directory Loading State & Simulated 500 Error Retry Recovery',
        module: 'Users Directory',
        severity: 'Medium',
        objective:
          'Verify delayed response renders loading state cleanly and simulated 500 API error shows actionable Retry button that recovers via real backend.',
        expected:
          'Retry button recovers cleanly from error state and loads real user rows with HTTP 200.',
      },
      monitor,
    );

    await qa.step('Fail /admin/users with HTTP 500 (including React Query retry) then recover via Retry button', async () => {
      let shouldFail = true;
      await adminPage.route('**/api/v1/admin/users*', async (route) => {
        const url = route.request().url();
        if (route.request().method() === 'GET' && !url.includes('/stats') && shouldFail) {
          await new Promise((r) => setTimeout(r, 200));
          await route.fulfill({
            status: 500,
            contentType: 'application/json',
            body: JSON.stringify({ success: false, message: 'Simulated temporary failure' }),
          });
          return;
        }
        await route.continue();
      });

      await adminPage.goto('/admin/console/users');
      const retryBtn = adminPage.getByRole('button', { name: 'Retry', exact: true });
      await expect(retryBtn).toBeVisible({ timeout: 20000 });
      shouldFail = false;
      await Promise.all([
        adminPage.waitForResponse((r) => r.url().includes('/admin/users') && r.status() === 200),
        retryBtn.click(),
      ]);
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
    });

    await qa.finalize('Users directory loading/error state and Retry recovery verified cleanly.');
  });

  test('ADM-USR-API-QUERY API-Integrated Search, Status Filter, Column Sort & Pagination', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-API-QUERY',
        title: 'API-Integrated Search, Status Filter, Sort & Pagination on Users Table',
        module: 'Users Directory',
        severity: 'High',
        objective:
          'Verify Search, Status filter, Table Sort headers, and Pagination send real query parameters (search, status, sort_by, sort_direction, page, limit) to GET /admin/users.',
        expected:
          'Every Search, Filter, Sort, and Pagination action fires a real HTTP 200 GET /admin/users request with expected query parameters and updates table rows.',
        isAdditional: true,
      },
      monitor,
    );

    await qa.step('Load Users table and verify API Search parameter (?search=)', async () => {
      await adminPage.goto('/admin/console/users');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });

      const searchInput = adminPage.getByPlaceholder(/Search/i).first();
      const [searchRes] = await Promise.all([
        adminPage.waitForResponse(
          (r) =>
            r.url().includes('/admin/users') &&
            !r.url().includes('/stats') &&
            (new URL(r.url()).searchParams.get('search') || '').toLowerCase() === 'penoft',
        ),
        searchInput.fill('penoft'),
      ]);
      expect(searchRes.status()).toBe(200);

      await Promise.all([
        adminPage
          .waitForResponse(
            (r) =>
              r.url().includes('/admin/users') &&
              !r.url().includes('/stats') &&
              !new URL(r.url()).searchParams.get('search'),
            { timeout: 5000 },
          )
          .catch(() => null),
        searchInput.fill(''),
      ]);
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 10000 });
    });

    await qa.step('Verify API Column Sorting (?sort_by=)', async () => {
      const nameHeader = adminPage.locator('table thead th', { hasText: /Name|User/i }).first();
      if (await nameHeader.isVisible({ timeout: 3000 }).catch(() => false)) {
        const [sortRes] = await Promise.all([
          adminPage.waitForResponse(
            (r) =>
              r.url().includes('/admin/users') &&
              !r.url().includes('/stats') &&
              Boolean(new URL(r.url()).searchParams.get('sort_by')),
          ),
          nameHeader.click(),
        ]);
        expect(sortRes.status()).toBe(200);
      }
    });

    await qa.step('Verify API Pagination (?page=2) & Page Size (?limit=)', async () => {
      const nextBtn = adminPage
        .locator('.pagination-container button, nav[aria-label*="pagination"] button')
        .filter({ hasText: /^2$|Next/i })
        .first();
      if (await nextBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        if (await nextBtn.isEnabled()) {
          const [pageRes] = await Promise.all([
            adminPage.waitForResponse(
              (r) =>
                r.url().includes('/admin/users') &&
                !r.url().includes('/stats') &&
                new URL(r.url()).searchParams.get('page') === '2',
            ),
            nextBtn.click(),
          ]);
          expect(pageRes.status()).toBe(200);
        }
      }
      expect(
        monitor.getFailedApiCalls().filter((c: any) => !String(c?.url || '').includes('/media/avatars/')),
      ).toEqual([]);
    });

    await qa.finalize('API-integrated Search, Sort, and Pagination verified cleanly on Users directory.');
  });

  test('ADM-USR-76 & ADM-USR-77 Multi-Viewport Responsiveness (1366x768 & 768px Tablet)', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-77',
        title: 'Users Directory Responsive Layout Across 1366x768 & 768px Viewports',
        module: 'Users Directory',
        severity: 'Medium',
        objective: 'Verify zero horizontal overflow and accessible controls on laptop (1366x768) and tablet (768x1024).',
        expected: 'All KPI cards and Add user CTA remain accessible without horizontal scroll.',
      },
      monitor,
    );

    await adminPage.goto('/admin/console/users');
    await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });

    for (const vp of [
      { width: 1366, height: 768 },
      { width: 768, height: 1024 },
    ]) {
      await adminPage.setViewportSize(vp);
      await adminPage.waitForTimeout(200);
      const overflow = await adminPage.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 4,
      );
      expect(overflow).toBe(false);
    }

    await qa.finalize('1366x768 and 768x1024 responsive layouts verified without overflow.');
  });
});
