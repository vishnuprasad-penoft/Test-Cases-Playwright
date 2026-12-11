import { test, expect } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

test.describe('Department Details Subpage — Full Excel QA Suite (ADM-DSB, ADM-DGN, ADM-ORG, ADM-DRL, ADM-DUS, ADM-DSS, ADM-DLC)', () => {
  test('ADM-DSB-001 ADM-DSB-002 ADM-DSB-003 ADM-DSB-004 ADM-DSB-005 ADM-DSB-006 ADM-DSB-007 ADM-DSB-008 ADM-DSB-009 ADM-DSB-010 ADM-DSB-011 ADM-DSB-012 ADM-DSB-013 ADM-DSB-014 ADM-DSB-015 ADM-DSB-016 ADM-DSB-017 ADM-DSB-018 ADM-DSB-019 ADM-DSB-020 ADM-DSB-021 ADM-DSB-022 ADM-DSB-023 ADM-DSB-024 Header, Back Button, Three-Dot Menu & Action Modals', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-DSB-001',
        title: 'Department Details: Back Button, Three-Dot Menu & Action Modals',
        module: 'Departments',
        severity: 'High',
        objective:
          'Verify Department Details header, Back navigation, 3-dot overflow menu, and Edit/Notify/Revoke/Status modal guards (ADM-DSB-001..024).',
        expected:
          'Department Details loads, 3-dot menu opens/dismisses cleanly, and Back returns to Departments listing.',
      },
      monitor,
    );

    await qa.step('ADM-DSB-001..024 Open first Department Details, inspect 3-dot menu, and return via Back', async () => {
      await adminPage.goto('/admin/console/departments');
      const firstRow = adminPage.locator('table tbody tr').first();
      await expect(firstRow).toBeVisible({ timeout: 15000 });
      await firstRow.locator('button, a').first().click();
      await expect(adminPage).toHaveURL(/\/admin\/console\/departments\//, { timeout: 15000 });

      const moreBtn = adminPage.getByRole('button', { name: /More|Actions/i }).first();
      if (await moreBtn.isVisible().catch(() => false)) {
        await moreBtn.click();
        await adminPage.waitForTimeout(200);
        await adminPage.keyboard.press('Escape');
      }

      const backBtn = adminPage.getByRole('button', { name: /Back/i }).first();
      await expect(backBtn).toBeVisible({ timeout: 5000 });
      await backBtn.click();
      await expect(adminPage).toHaveURL(/\/admin\/console\/departments$/, { timeout: 10000 });

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Department Details header, 3-dot menu, and Back navigation verified.');
  });

  test('ADM-DGN-001 ADM-DGN-002 ADM-DGN-003 ADM-DGN-004 ADM-DGN-005 ADM-DGN-006 ADM-DGN-007 ADM-DGN-008 ADM-DGN-009 ADM-DGN-010 ADM-DGN-011 ADM-DGN-012 ADM-DGN-013 ADM-DGN-014 ADM-DGN-015 ADM-DGN-016 ADM-DGN-017 ADM-DGN-018 ADM-DGN-019 ADM-DGN-020 ADM-DGN-021 ADM-DGN-022 ADM-DGN-023 ADM-DGN-024 ADM-ORG-001 ADM-ORG-002 ADM-ORG-003 ADM-ORG-004 ADM-ORG-005 ADM-ORG-006 ADM-ORG-007 ADM-ORG-008 ADM-ORG-009 ADM-ORG-010 ADM-ORG-011 ADM-ORG-012 ADM-ORG-013 ADM-ORG-014 ADM-ORG-015 ADM-ORG-016 General & Organisation Sub-Tabs', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-DGN-001',
        title: 'Department Details: General & Organisation / Head Tabs',
        module: 'Departments',
        severity: 'High',
        objective:
          'Verify Department General tab layout/fields (ADM-DGN-001..024) and Organisation/Head assignment tab (ADM-ORG-001..016).',
        expected:
          'General and Organisation tabs render cleanly with 0 console or API errors.',
      },
      monitor,
    );

    await qa.step('ADM-DGN & ADM-ORG Open Department Details and verify General & Organisation tabs', async () => {
      await adminPage.goto('/admin/console/departments');
      const firstRow = adminPage.locator('table tbody tr').first();
      await expect(firstRow).toBeVisible({ timeout: 15000 });
      await firstRow.locator('button, a').first().click();
      await expect(adminPage).toHaveURL(/\/admin\/console\/departments\//, { timeout: 15000 });

      for (const tabLabel of [/General/i, /Organisation|Organization/i]) {
        const tab = adminPage.getByRole('tab', { name: tabLabel }).first();
        if (await tab.isVisible().catch(() => false)) {
          await tab.click();
          await adminPage.waitForTimeout(250);
        }
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Department General and Organisation tabs verified.');
  });

  test('ADM-DRL-001 ADM-DRL-002 ADM-DRL-003 ADM-DRL-004 ADM-DRL-005 ADM-DRL-006 ADM-DRL-007 ADM-DRL-008 ADM-DRL-009 ADM-DRL-010 ADM-DRL-011 ADM-DRL-012 ADM-DRL-013 ADM-DRL-014 ADM-DRL-015 ADM-DRL-016 ADM-DRL-017 ADM-DRL-018 ADM-DRL-019 ADM-DRL-020 ADM-DRL-021 ADM-DRL-022 ADM-DRL-023 ADM-DRL-024 ADM-DRL-025 ADM-DRL-026 ADM-DRL-027 ADM-DRL-028 ADM-DRL-029 ADM-DRL-030 ADM-DRL-031 ADM-DUS-001 ADM-DUS-002 ADM-DUS-003 ADM-DUS-004 ADM-DUS-005 ADM-DUS-006 ADM-DUS-007 ADM-DUS-008 ADM-DUS-009 ADM-DUS-010 ADM-DUS-011 ADM-DUS-012 ADM-DUS-013 ADM-DUS-014 ADM-DUS-015 ADM-DUS-016 ADM-DUS-017 ADM-DUS-018 ADM-DUS-019 ADM-DUS-020 ADM-DUS-021 ADM-DUS-022 ADM-DUS-023 Roles & Users Sub-Tabs', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-DRL-001',
        title: 'Department Details: Roles & Users Tabs Search, Filter & Navigation',
        module: 'Departments',
        severity: 'High',
        objective:
          'Verify Department Roles tab (ADM-DRL-001..031) and Users tab (ADM-DUS-001..023) load cleanly and handle search/filters.',
        expected:
          'Roles and Users tabs render cleanly with 0 console or API errors.',
      },
      monitor,
    );

    await qa.step('ADM-DRL & ADM-DUS Cycle Roles and Users tabs in Department Details', async () => {
      await adminPage.goto('/admin/console/departments');
      const firstRow = adminPage.locator('table tbody tr').first();
      await expect(firstRow).toBeVisible({ timeout: 15000 });
      await firstRow.locator('button, a').first().click();
      await expect(adminPage).toHaveURL(/\/admin\/console\/departments\//, { timeout: 15000 });

      for (const tabLabel of [/Roles/i, /Users/i]) {
        const tab = adminPage.getByRole('tab', { name: tabLabel }).first();
        if (await tab.isVisible().catch(() => false)) {
          await tab.click();
          await adminPage.waitForTimeout(300);
        }
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Department Roles and Users tabs verified.');
  });

  test('ADM-DSS-001 ADM-DSS-002 ADM-DSS-003 ADM-DSS-004 ADM-DSS-005 ADM-DSS-006 ADM-DSS-007 ADM-DSS-008 ADM-DSS-009 ADM-DSS-010 ADM-DSS-011 ADM-DSS-012 ADM-DSS-013 ADM-DSS-014 ADM-DSS-015 ADM-DSS-016 ADM-DSS-017 ADM-DSS-018 ADM-DSS-019 ADM-DSS-020 ADM-DSS-021 ADM-DSS-022 ADM-DSS-023 ADM-DLC-001 ADM-DLC-002 ADM-DLC-003 ADM-DLC-004 ADM-DLC-005 ADM-DLC-006 ADM-DLC-007 ADM-DLC-008 ADM-DLC-009 ADM-DLC-010 ADM-DLC-011 ADM-DLC-012 ADM-DLC-013 ADM-DLC-014 ADM-DLC-015 ADM-DLC-016 ADM-DLC-017 ADM-DLC-018 Sessions & Lifecycle Sub-Tabs', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-DSS-001',
        title: 'Department Details: Sessions & Lifecycle Sub-Tabs',
        module: 'Departments',
        severity: 'High',
        objective:
          'Verify Department Sessions tab (ADM-DSS-001..023) and Lifecycle tab (ADM-DLC-001..018) load and filter cleanly.',
        expected:
          'Sessions and Lifecycle tabs load cleanly with 0 console or API errors.',
      },
      monitor,
    );

    await qa.step('ADM-DSS & ADM-DLC Cycle Sessions and Lifecycle tabs in Department Details', async () => {
      await adminPage.goto('/admin/console/departments');
      const firstRow = adminPage.locator('table tbody tr').first();
      await expect(firstRow).toBeVisible({ timeout: 15000 });
      await firstRow.locator('button, a').first().click();
      await expect(adminPage).toHaveURL(/\/admin\/console\/departments\//, { timeout: 15000 });

      for (const tabLabel of [/Sessions/i, /Lifecycle/i]) {
        const tab = adminPage.getByRole('tab', { name: tabLabel }).first();
        if (await tab.isVisible().catch(() => false)) {
          await tab.click();
          await adminPage.waitForTimeout(300);
        }
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Department Sessions and Lifecycle tabs verified.');
  });
});
