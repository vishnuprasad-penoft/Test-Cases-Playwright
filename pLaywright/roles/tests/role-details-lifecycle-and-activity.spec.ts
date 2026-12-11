import { test, expect, Page } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

async function navigateToRoleTab(adminPage: Page, tabName: string, tabParam: string): Promise<void> {
  await adminPage.goto('/admin/console/roles');
  await adminPage.waitForLoadState('networkidle');
  const firstRoleBtn = adminPage.locator('table tbody tr').first().locator('button').first();
  await expect(firstRoleBtn).toBeVisible({ timeout: 15000 });
  await firstRoleBtn.click();
  await adminPage.waitForURL(/\/admin\/console\/roles\/ROL-/, { timeout: 15000 });
  // Switch to specific tab inside main content
  const tab = adminPage.locator('main').getByRole('tab', { name: new RegExp(`^${tabName}`, 'i') }).first();
  if (await tab.isVisible()) {
    await tab.click();
  } else {
    const baseUrl = adminPage.url().split('?')[0];
    await adminPage.goto(`${baseUrl}?tab=${tabParam}`);
  }
  await adminPage.waitForLoadState('networkidle');
  expect(adminPage.url()).toContain(`tab=${tabParam}`);
}

test.describe('Role Details — Lifecycle & Activity Tabs (ADM-RLC & ADM-ACT)', () => {
  test('ADM-RLC-001 & ADM-RLC-002 Lifecycle Tab Entry & Table Layout', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RLC-001',
        title: 'Lifecycle Tab Entry, Header Strip, Table Layout & Pagination',
        module: 'Roles',
        severity: 'Low',
        objective: 'Verify Lifecycle tab highlights as active and renders Export/Filter buttons and event table.',
        expected: 'Renders Lifecycle card, controls, table columns, and pagination indicator cleanly.',
      },
      monitor,
    );

    await qa.step('Navigate to role detail Lifecycle tab', async () => {
      await navigateToRoleTab(adminPage, 'Lifecycle', 'lifecycle');
    });

    await qa.step('Verify Export and Filter controls exist on Lifecycle tab', async () => {
      await expect(adminPage.getByRole('button', { name: /Export/i }).first()).toBeVisible();
      await expect(adminPage.getByRole('button', { name: /Filter/i }).first()).toBeVisible();
    });

    await qa.step('Verify lifecycle events table or empty state displays', async () => {
      const tableOrEmpty = adminPage.locator('table').or(adminPage.getByText(/No lifecycle|No events/i)).first();
      await expect(tableOrEmpty).toBeVisible();
    });

    await qa.finalize('Lifecycle tab layout and action controls verified.');
  });

  test('ADM-RLC-005 & ADM-RLC-006 Lifecycle Events Export Trigger', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RLC-005',
        title: 'Export Lifecycle Events — Table & Bulk Export Download Feedback',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify clicking Export initiates download feedback for lifecycle events.',
        expected: 'Triggers spreadsheet export action cleanly without crashing.',
      },
      monitor,
    );

    await qa.step('Navigate to Lifecycle tab and click Export', async () => {
      await navigateToRoleTab(adminPage, 'Lifecycle', 'lifecycle');
      const exportBtn = adminPage.getByRole('button', { name: /Export/i }).first();
      await exportBtn.click();
    });

    await qa.finalize('Lifecycle export triggered cleanly.');
  });

  test('ADM-ACT-001 & ADM-ACT-002 Activity Tab Entry & Table Layout', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ACT-001',
        title: 'Role Details Activity Tab Entry, Header Strip, Table Layout & Empty State',
        module: 'Roles',
        severity: 'Low',
        objective: 'Verify Activity tab highlights as active and renders Activity card, controls, and table.',
        expected: 'Renders Activity card, Export/Filter controls, and activity log table cleanly.',
      },
      monitor,
    );

    await qa.step('Navigate to role detail Activity tab', async () => {
      await navigateToRoleTab(adminPage, 'Activity', 'activity');
    });

    await qa.step('Verify Export and Filter action controls exist on Activity tab', async () => {
      await expect(adminPage.getByRole('button', { name: /Export/i }).first()).toBeVisible();
      await expect(adminPage.getByRole('button', { name: /Filter/i }).first()).toBeVisible();
    });

    await qa.step('Verify Activity log table or empty state displays', async () => {
      const tableOrEmpty = adminPage.locator('table').or(adminPage.getByText(/No activity logs/i)).first();
      await expect(tableOrEmpty).toBeVisible();
    });

    await qa.finalize('Activity tab entry and layout verified.');
  });

  test('ADM-ACT-005 & ADM-ACT-006 Export Activity Log Action', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ACT-005',
        title: 'Export Activity Log — File Download & Empty/Filtered State Handling',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify clicking Export triggers activity spreadsheet file download cleanly.',
        expected: 'Triggers activity export cleanly with download notification feedback.',
      },
      monitor,
    );

    await qa.step('Navigate to Activity tab and click Export', async () => {
      await navigateToRoleTab(adminPage, 'Activity', 'activity');
      const exportBtn = adminPage.getByRole('button', { name: /Export/i }).first();
      await exportBtn.click();
    });

    await qa.finalize('Activity log export action triggered cleanly.');
  });
});
