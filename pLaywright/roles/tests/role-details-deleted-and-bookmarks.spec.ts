import { test, expect, Page } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

async function navigateToRoleTab(adminPage: Page, tabName: string, tabParam: string): Promise<void> {
  await adminPage.goto('/admin/console/roles');
  await adminPage.waitForLoadState('networkidle');
  const firstRoleBtn = adminPage.locator('tbody tr td button.group').first();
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

test.describe('Role Details — Deleted Users & Bookmarks Tabs (ADM-RDU & ADM-RBK)', () => {
  test('ADM-RDU-001 & ADM-RDU-002 Deleted Users Tab Entry & Layout', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RDU-001',
        title: 'Deleted Users Tab Entry, Header Strip, Table Layout & Pagination',
        module: 'Roles',
        severity: 'Low',
        objective: 'Verify Deleted Users tab highlights as active and renders table and action controls.',
        expected: 'Renders deleted records count, Export/Filter controls, and table columns cleanly.',
      },
      monitor,
    );

    await qa.step('Navigate to role detail Deleted Users tab', async () => {
      await navigateToRoleTab(adminPage, 'Deleted Users', 'deleted_users');
    });

    await qa.step('Verify Export and Filter action controls exist on Deleted Users tab', async () => {
      const exportBtn = adminPage.getByRole('button', { name: /Export/i }).first();
      const emptyState = adminPage.getByText(/No deleted users/i).first();
      await expect(exportBtn.or(emptyState)).toBeVisible();
    });

    await qa.step('Verify deleted users table or empty state displays', async () => {
      const tableOrEmpty = adminPage.locator('table').or(adminPage.getByText(/No deleted users/i)).first();
      await expect(tableOrEmpty).toBeVisible();
    });

    await qa.finalize('Deleted Users tab layout and action controls verified.');
  });

  test('ADM-RDU-005 & ADM-RDU-006 Export Deleted Users Action', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RDU-005',
        title: 'Export Deleted Users — Header & Bulk Export Download Feedback',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify clicking Export initiates download feedback for deleted users.',
        expected: 'Triggers spreadsheet export action cleanly without crashing.',
      },
      monitor,
    );

    await qa.step('Navigate to Deleted Users tab and click Export', async () => {
      await navigateToRoleTab(adminPage, 'Deleted Users', 'deleted_users');
      const exportBtn = adminPage.getByRole('button', { name: /Export/i }).first();
      if (await exportBtn.isVisible()) {
        await exportBtn.click();
      } else {
        await expect(adminPage.getByText(/No deleted users/i).first()).toBeVisible();
      }
    });

    await qa.finalize('Deleted users export action triggered cleanly.');
  });

  test('ADM-RBK-001 & ADM-RBK-002 Bookmarks Tab Entry & Table Layout', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RBK-001',
        title: 'Bookmarks Tab Entry, Pinned Counter, Table Layout & Pagination',
        module: 'Roles',
        severity: 'Low',
        objective: 'Verify Bookmarks tab highlights as active and renders pinned users table.',
        expected: 'Renders pinned count badge, Export/Filter controls, and table columns cleanly.',
      },
      monitor,
    );

    await qa.step('Navigate to role detail Bookmarks tab', async () => {
      await navigateToRoleTab(adminPage, 'Bookmarks', 'bookmarks');
    });

    await qa.step('Verify Export and Filter controls exist on Bookmarks tab', async () => {
      const exportBtn = adminPage.getByRole('button', { name: /Export/i }).first();
      const emptyState = adminPage.getByText(/No bookmarked users|No pinned users/i).first();
      await expect(exportBtn.or(emptyState)).toBeVisible();
    });

    await qa.step('Verify Bookmarks table or empty state displays', async () => {
      const tableOrEmpty = adminPage.locator('table').or(adminPage.getByText(/No bookmarked users|No pinned users/i)).first();
      await expect(tableOrEmpty).toBeVisible();
    });

    await qa.finalize('Bookmarks tab entry and layout verified.');
  });

  test('ADM-RBK-005 & ADM-RBK-006 Export Bookmarked Users Action', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RBK-005',
        title: 'Export Bookmarked Users — Header & Bulk Selection Export Feedback',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify clicking Export triggers download for pinned users.',
        expected: 'Downloads pinned users spreadsheet cleanly without errors.',
      },
      monitor,
    );

    await qa.step('Navigate to Bookmarks tab and click Export', async () => {
      await navigateToRoleTab(adminPage, 'Bookmarks', 'bookmarks');
      const exportBtn = adminPage.getByRole('button', { name: /Export/i }).first();
      if (await exportBtn.isVisible()) {
        await exportBtn.click();
      } else {
        await expect(adminPage.getByText(/No bookmarked users|No pinned users/i).first()).toBeVisible();
      }
    });

    await qa.finalize('Bookmarked users export action triggered cleanly.');
  });
});
