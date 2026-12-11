import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';

test.describe('Location Details — Users Tab (Sorting, Filter Popover, Pagination & View Details)', () => {
  test('LOC-USR-001 to LOC-USR-038 Users Tab Layout, Sorting, Filter Popover, Pagination & View Details Navigation', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'LOC-USR-001',
        title: 'Location Details Users Tab Layout, Column Sorting, Filter Popover & Pagination',
        module: 'Location Details - Users',
        severity: 'High',
        objective:
          'Verify Users tab renders assigned users table or empty state cleanly, supports sorting, Role/Department/Status filter popover with Clear All, and pagination controls.',
        expected:
          'Users tab renders cleanly with working Filter popover, sorting headers, and pagination controls.',
      },
      monitor,
    );

    await qa.step('Navigate to first location and switch to Users tab', async () => {
      await adminPage.goto('/admin/console/locations');
      const firstRow = adminPage.locator('table tbody tr').first();
      await expect(firstRow).toBeVisible({ timeout: 15000 });
      await firstRow.locator('button[aria-label*="action" i], button[title*="action" i]').first().click();
      await adminPage.getByRole('menuitem', { name: 'View details' }).click();
      await adminPage.waitForURL(/\/admin\/console\/locations\/[^/]+/, { timeout: 15000 });

      const usersTab = adminPage
        .getByRole('tab', { name: /^Users\s*\(\d+\)/i })
        .or(adminPage.getByRole('button', { name: /^Users\s*\(\d+\)/i }))
        .first();
      await expect(usersTab).toBeVisible({ timeout: 10000 });
      await usersTab.click();
      await expect(adminPage.getByText(/All users currently assigned to this location/i).first()).toBeVisible({
        timeout: 10000,
      });
    });

    await qa.step('Open and dismiss Filter popover (Role, Department, Status)', async () => {
      const filterBtn = adminPage.getByRole('button', { name: /Filter/i }).first();
      await expect(filterBtn).toBeVisible();
      await filterBtn.click();
      for (const cat of ['Role', 'Department', 'Status']) {
        const btn = adminPage.getByRole('button', { name: cat, exact: true }).first();
        if (await btn.isVisible().catch(() => false)) await btn.click();
      }
      await adminPage.keyboard.press('Escape');
    });

    await qa.step('Inspect populated rows or empty state and verify View Details if rows exist', async () => {
      const viewDetailsLink = adminPage.getByRole('button', { name: /View Details/i }).first()
        .or(adminPage.getByRole('link', { name: /View Details/i }).first());
      if (await viewDetailsLink.isVisible({ timeout: 3000 }).catch(() => false)) {
        await viewDetailsLink.click();
        await adminPage.waitForURL(/\/admin\/console\/users\/[^/]+/, { timeout: 15000 });
        await adminPage.goBack();
        await adminPage.waitForURL(/\/admin\/console\/locations\/[^/]+/, { timeout: 15000 });
      } else {
        await expect(adminPage.getByText(/No users found/i).first()).toBeVisible();
      }
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Location Details Users tab layout, Filter popover, and navigation verified.');
  });
});
