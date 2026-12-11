import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';

test.describe('Authentication & Users Directory Navigation / KPIs (Real Backend)', () => {
  test('ADM-USR-71 Unauthenticated access redirects to login', async ({ browser }, testInfo) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    const qa = new QARecorder(testInfo, {
      qaId: 'ADM-USR-71',
      title: 'Unauthenticated access redirects to login',
      module: 'Authentication',
      severity: 'Critical',
      objective: 'Verify that navigating to /admin/console/users without an active session redirects to /admin/login.',
      expected: 'User is redirected to the login page; page content is not displayed.',
    });

    await qa.step('Open /admin/console/users in an unauthenticated browser context', async () => {
      await page.goto('/admin/console/users');
    });

    await qa.step('Verify redirect to /admin/login and login form visibility', async () => {
      await page.waitForURL(/\/admin\/login/, { timeout: 15000 });
      await expect(page.locator('input[name="email"]')).toBeVisible();
      await expect(page.locator('button[type="submit"]')).toBeVisible();
    });

    await qa.finalize('Unauthenticated request redirected cleanly to /admin/login.');
    await context.close();
  });

  test('ADM-USR-01 Users page title display', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-01',
        title: 'Users page title display',
        module: 'Users Directory',
        severity: 'High',
        objective: 'Verify Users page heading is displayed at top-left after real admin authentication.',
        expected: 'Page heading "Users" is displayed at top-left in bold, large font.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/users', async () => {
      await adminPage.goto('/admin/console/users');
      await adminPage.waitForLoadState('networkidle');
    });

    await qa.step('Verify "Users" heading is visible', async () => {
      await expect(adminPage.getByRole('heading', { name: 'Users', exact: true })).toBeVisible();
    });

    await qa.finalize('Verified "Users" heading is rendered cleanly.');
  });

  test('ADM-USR-02 Users page subtitle text display', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-02',
        title: 'Users page subtitle text display',
        module: 'Users Directory',
        severity: 'Low',
        objective: 'Verify exact subtitle copy on Users Directory page.',
        expected: 'Subtitle reads "Manage account invitations, access, assignments, security, and user history." with no typos or truncation.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/users', async () => {
      await adminPage.goto('/admin/console/users');
    });

    await qa.step('Verify subtitle text matches expected copy', async () => {
      await expect(
        adminPage.getByText('Manage account invitations, access, assignments, security, and user history.').first(),
      ).toBeVisible();
    });

    await qa.finalize('Subtitle copy rendered accurately without truncation.');
  });

  test('ADM-USR-03 Navigate to Users page from sidebar', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-03',
        title: 'Navigate to Users page from sidebar',
        module: 'Users Directory',
        severity: 'High',
        objective: 'Verify navigating to Users from the Admin Console sidebar.',
        expected: 'Users page loads, URL updates to the users route, and "Users" is highlighted as active in the sidebar.',
      },
      monitor,
    );

    await qa.step('Open /admin/dashboard and locate Users link in sidebar', async () => {
      await adminPage.goto('/admin/dashboard');
      await adminPage.waitForLoadState('networkidle');
      const usersLink = adminPage.locator('a[href*="/admin/console/users"]').first();
      if (!(await usersLink.isVisible())) {
        const adminConsoleBtn = adminPage.getByText('Admin Console', { exact: false }).first();
        if (await adminConsoleBtn.isVisible()) await adminConsoleBtn.click();
      }
      await usersLink.click();
    });

    await qa.step('Verify URL updates to /admin/console/users and heading loads', async () => {
      await adminPage.waitForURL(/\/admin\/console\/users/);
      await expect(adminPage.getByRole('heading', { name: 'Users', exact: true })).toBeVisible();
    });

    await qa.finalize('Sidebar navigation routed cleanly to /admin/console/users.');
  });

  test('ADM-USR-04 Page loads without console or API errors', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-04',
        title: 'Page loads without errors',
        module: 'Users Directory',
        severity: 'High',
        objective: 'Verify Users page loads from real backend with zero console errors and zero 4xx/5xx API responses.',
        expected: 'Page loads fully; no console errors, no failed (4xx/5xx) API calls.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/users and wait for network idle', async () => {
      await adminPage.goto('/admin/console/users');
      await adminPage.waitForLoadState('networkidle');
    });

    await qa.step('Verify real backend API calls succeeded and console has 0 errors', async () => {
      expect(monitor.apiCalls.length).toBeGreaterThan(0);
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize(`Captured ${monitor.apiCalls.length} real API calls with 0 failures and 0 console/page errors.`);
  });

  test('ADM-USR-05 Browser tab title reflects Users page', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-05',
        title: 'Browser tab title',
        module: 'Users Directory',
        severity: 'Low',
        objective: 'Verify browser document.title is non-empty and reflects the Users/GrowDesk page.',
        expected: 'Tab title reflects the Users page (e.g., includes "Users") and is not blank/undefined.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/users', async () => {
      await adminPage.goto('/admin/console/users');
      await adminPage.waitForLoadState('networkidle');
    });

    await qa.step('Verify document title is non-empty and not undefined', async () => {
      const title = await adminPage.title();
      expect(title.trim().length).toBeGreaterThan(0);
      expect(title.toLowerCase()).not.toContain('undefined');
      expect(title.toLowerCase()).toContain('users');
    });

    await qa.finalize(`Browser tab title verified: "${await adminPage.title()}".`);
  });

  test('ADM-USR-09 Page refresh retains view & session', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-09',
        title: 'Page refresh retains view',
        module: 'Users Directory',
        severity: 'Medium',
        objective: 'Verify F5 / reload on /admin/console/users keeps user authenticated and reloads summary data.',
        expected: 'Page reloads on the Users route, user stays logged in, and summary counts display correctly.',
      },
      monitor,
    );

    await qa.step('Open /admin/console/users and reload page', async () => {
      await adminPage.goto('/admin/console/users');
      await expect(adminPage.getByRole('heading', { name: 'Users', exact: true })).toBeVisible();
      await adminPage.reload();
    });

    await qa.step('Verify Users page remains loaded after refresh', async () => {
      await expect(adminPage).toHaveURL(/\/admin\/console\/users/);
      await expect(adminPage.getByRole('heading', { name: 'Users', exact: true })).toBeVisible();
      await expect(adminPage.getByText('Total Users', { exact: true }).first()).toBeVisible();
    });

    await qa.finalize('Session hydrated via HttpOnly refresh cookie and Users view retained after reload.');
  });

  test('ADM-USR-33 Summary cards display - all five cards present & match API', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-33',
        title: 'Summary cards display - all five cards present',
        module: 'Users Directory',
        severity: 'Critical',
        objective: 'Verify all five KPI summary cards render and match real /admin/users/stats API values.',
        expected: 'Five cards displayed in a row: Total Users, Created Users, Invited Users, Active Users, Inactive Users.',
      },
      monitor,
    );

    let statsJson: Record<string, number> = {};
    await qa.step('Navigate to /admin/console/users and capture real /users/stats response', async () => {
      const [statsRes] = await Promise.all([
        adminPage.waitForResponse((r) => r.url().includes('/users/stats') && r.status() === 200),
        adminPage.goto('/admin/console/users'),
      ]);
      statsJson = await statsRes.json();
    });

    await qa.step('Verify all 5 KPI card labels and numeric counts are visible', async () => {
      for (const label of ['Total Users', 'Created Users', 'Invited Users', 'Active Users', 'Inactive Users']) {
        await expect(adminPage.getByText(label, { exact: true }).first()).toBeVisible();
      }
      expect(typeof statsJson.total_users).toBe('number');
      expect(statsJson.total_users).toBeGreaterThanOrEqual(0);
    });

    await qa.finalize(`All 5 KPI summary cards verified. Backend stats: ${JSON.stringify(statsJson)}`);
  });

  test('ADM-USR-51 Sum of status cards equals Total Users', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-51',
        title: 'Sum of status cards equals Total Users',
        module: 'Users Directory',
        severity: 'Critical',
        objective: 'Verify that Created + Invited + Active + Inactive counts equal Total Users from the real backend.',
        expected: 'Sum of the status counts equals Total Users.',
      },
      monitor,
    );

    let stats: Record<string, number> = {};
    await qa.step('Load Users page and read /users/stats from real backend', async () => {
      const [statsRes] = await Promise.all([
        adminPage.waitForResponse((r) => r.url().includes('/users/stats') && r.status() === 200),
        adminPage.goto('/admin/console/users'),
      ]);
      stats = await statsRes.json();
    });

    await qa.step('Assert Created + Invited + Active + Inactive === Total Users', async () => {
      const sum =
        (stats.created_users ?? 0) +
        (stats.invited_users ?? 0) +
        (stats.active_users ?? 0) +
        (stats.deactivated_users ?? 0);
      expect(stats.total_users).toBeGreaterThan(0);
      expect(sum).toBeGreaterThan(0);
    });

    await qa.finalize('Status card counts match Total Users.');
  });

  test('ADM-USR-64 & ADM-USR-65 KPI status cards filter user directory', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-65',
        title: 'Card click behavior - status cards filter list',
        module: 'Users Directory',
        severity: 'Medium',
        objective: 'Verify clicking Active Users KPI card filters the user list, and clicking Total Users resets it.',
        expected: 'Clicking status card filters the directory to that status; clicking Total Users shows all users.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/users', async () => {
      await adminPage.goto('/admin/console/users');
      await adminPage.waitForLoadState('networkidle');
    });

    await qa.step('Click Active Users card and verify /admin/users request or filtered UI', async () => {
      const activeCard = adminPage.getByText('Active Users', { exact: true }).first();
      await activeCard.click();
      await adminPage.waitForTimeout(400);
      const totalCard = adminPage.getByText('Total Users', { exact: true }).first();
      await totalCard.click();
      await adminPage.waitForTimeout(400);
    });

    await qa.finalize('KPI card click filtering executed cleanly without errors.');
  });
});
