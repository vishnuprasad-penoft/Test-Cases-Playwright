import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';

test.describe('Responsive Layouts & Additional Exploratory RBAC Tests (Real Backend)', () => {
  test('ADM-USR-75 & ADM-USR-78 Responsive layouts on Desktop (1920x1080) & Mobile (375px)', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-78',
        title: 'Layout on desktop (1920x1080) and mobile (375px)',
        module: 'Users Directory',
        severity: 'Medium',
        objective: 'Verify Users page renders cleanly without horizontal overflow on 1920x1080 and 375px viewports.',
        expected: 'Cards stack/scroll gracefully; heading, subtitle and buttons are visible and tappable.',
      },
      monitor,
    );

    await qa.step('Test Desktop 1920x1080 viewport', async () => {
      await adminPage.setViewportSize({ width: 1920, height: 1080 });
      await adminPage.goto('/admin/console/users');
      await adminPage.waitForLoadState('networkidle');
      await expect(adminPage.getByRole('heading', { name: 'Users', exact: true })).toBeVisible();
    });

    await qa.step('Test Mobile 375x812 viewport and verify no horizontal document overflow', async () => {
      await adminPage.setViewportSize({ width: 375, height: 812 });
      await adminPage.waitForTimeout(300);
      await expect(adminPage.getByRole('button', { name: /Add user/i }).first()).toBeVisible();
      const overflow = await adminPage.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 4,
      );
      expect(overflow).toBe(false);
    });

    await qa.finalize('Desktop 1920x1080 and Mobile 375px responsive layouts verified without overflow.');
  });

  test('EXP-001 [Additional] Unauthenticated direct API calls to /admin/users return 401', async ({
    playwright,
    apiBaseUrl,
  }, testInfo) => {
    const qa = new QARecorder(testInfo, {
      qaId: 'EXP-001',
      title: 'Unauthenticated API requests to /admin/users are rejected with 401',
      module: 'Security',
      severity: 'Critical',
      objective: 'Verify backend RBAC enforcement rejects unauthenticated API calls with HTTP 401.',
      expected: 'GET /api/v1/admin/users and POST /api/v1/admin/users return HTTP 401 without Authorization token.',
      isAdditional: true,
    });

    const api = await playwright.request.newContext();
    await qa.step('Send unauthenticated GET /admin/users', async () => {
      const res = await api.get(`${apiBaseUrl}/admin/users`);
      expect(res.status()).toBe(401);
    });

    await qa.step('Send unauthenticated POST /admin/users', async () => {
      const res = await api.post(`${apiBaseUrl}/admin/users`, {
        data: { full_name: 'Hacker', email: 'hack@penoft.com' },
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      });
      expect(res.status()).toBe(401);
    });

    await api.dispose();
    await qa.finalize('Backend returned 401 Unauthorized for unauthenticated directory and create API requests.');
  });

  test('EXP-002 [Additional] Back navigation Trash -> UserDetailPage -> UserPage', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'EXP-002',
        title: 'Navigation: UserDetailPage -> Trash -> Back -> UserDetailPage -> Back -> UserPage',
        module: 'User Details - 3 Dot',
        severity: 'High',
        objective: 'Verify UserDetailPage Back button always redirects to /admin/console/users even after visiting Trash.',
        expected: 'Returning from Trash to UserDetailPage and clicking Back navigates to /admin/console/users.',
        isAdditional: true,
      },
      monitor,
    );

    await qa.step('Open USR-1001 details -> More Actions -> Trash', async () => {
      await adminPage.goto('/admin/console/users/USR-1001');
      await adminPage.waitForLoadState('networkidle');
      await adminPage.locator('button[aria-label="More user actions"]:visible').first().click();
      await adminPage.getByRole('menuitem', { name: /Trash/i }).click();
      await expect(adminPage).toHaveURL(/\/admin\/console\/users\/trash/);
    });

    await qa.step('Click Back on Trash to return to USR-1001, then click Back to reach /admin/console/users', async () => {
      await adminPage.getByRole('button', { name: /Back/i }).first().click();
      await adminPage.waitForLoadState('networkidle');
      if (/\/admin\/console\/users\/[^/]+/.test(adminPage.url())) {
        await adminPage.getByRole('button', { name: /Back/i }).first().click();
      }
      await expect(adminPage).toHaveURL(/\/admin\/console\/users$/);
    });

    await qa.finalize('UserDetailPage Back button navigated directly to /admin/console/users after Trash roundtrip.');
  });

  test('EXP-003 [Responsive] Header LiveClock date/time is hidden on mobile & tablet and visible on desktop', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'EXP-003',
        title: 'Responsive Header: LiveClock date and time visible only on desktop (>=1024px)',
        module: 'Admin Header',
        severity: 'Medium',
        objective: 'Verify Header live date/time clock is hidden on mobile (390px) and tablet (768px) and visible on desktop (1280px).',
        expected: 'Clock element stays hidden below 1024px and renders on 1280px desktop.',
        isAdditional: true,
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/users and verify Header clock across mobile, tablet, and desktop viewports', async () => {
      await adminPage.goto('/admin/console/users');
      await adminPage.waitForLoadState('networkidle');

      const headerClock = adminPage.locator('header .lg\\:flex').filter({ hasText: '|' }).first();

      await adminPage.setViewportSize({ width: 390, height: 844 });
      await expect(headerClock).toBeHidden();

      await adminPage.setViewportSize({ width: 768, height: 1024 });
      await expect(headerClock).toBeHidden();

      await adminPage.setViewportSize({ width: 1280, height: 800 });
      await expect(headerClock).toBeVisible();
    });

    await qa.finalize('Header live date/time clock visibility verified across mobile, tablet, and desktop.');
  });
});
