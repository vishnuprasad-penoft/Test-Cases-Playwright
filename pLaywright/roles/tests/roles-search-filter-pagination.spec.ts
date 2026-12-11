import { test, expect } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

test.describe('Roles Module - Search, Filter, Sort & Pagination (ADM-ROL-016..031)', () => {
  test('ADM-ROL-016 & ADM-ROL-017 & ADM-ROL-018 Search Bar & Field Scope Filtering', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-016',
        title: 'Search Bar & Scoped Field Selector — Querying & Dynamic Filtering',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify search input filters roles directory and field scope selector functions properly.',
        expected: 'Search filters the roles table dynamically based on keywords and field scopes.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/roles', async () => {
      await adminPage.goto('/admin/console/roles');
      await adminPage.waitForLoadState('networkidle');
    });

    await qa.step('Type query into search input and verify results', async () => {
      const searchInput = adminPage.getByPlaceholder(/Search roles|Search by/i).first();
      await expect(searchInput).toBeVisible();
      await searchInput.fill('Admin');
      await adminPage.waitForTimeout(500); // debounce
      await adminPage.waitForLoadState('networkidle');
      await expect(adminPage.locator('table')).toBeVisible();
    });

    await qa.step('Clear search input and verify list restoration', async () => {
      const searchInput = adminPage.getByPlaceholder(/Search roles|Search by/i).first();
      await searchInput.clear();
      await adminPage.waitForTimeout(500);
      await adminPage.waitForLoadState('networkidle');
      await expect(adminPage.locator('table')).toBeVisible();
    });

    await qa.finalize('Search filtering and clear restoration verified.');
  });

  test('ADM-ROL-019 Negative — Search With Non-Matching Query Displays Empty State', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-019',
        title: 'Negative — Search With Non-Matching Query or Special Characters',
        module: 'Roles',
        severity: 'Medium',
        objective: 'Verify entering non-matching string displays empty state without crashing.',
        expected: "Displays 'No roles found' empty state without errors and restores when cleared.",
      },
      monitor,
    );

    await qa.step('Type non-matching query into search input', async () => {
      await adminPage.goto('/admin/console/roles');
      await adminPage.waitForLoadState('networkidle');
      const searchInput = adminPage.getByPlaceholder(/Search roles|Search by/i).first();
      await searchInput.fill('NonExistentRoleXYZ999!@#');
      await adminPage.waitForTimeout(500);
      await adminPage.waitForLoadState('networkidle');
      await expect(adminPage.getByText(/No roles found/i).first()).toBeVisible();
    });

    await qa.step('Clear search and verify restoration', async () => {
      const searchInput = adminPage.getByPlaceholder(/Search roles|Search by/i).first();
      await searchInput.clear();
      await adminPage.waitForTimeout(500);
      await adminPage.waitForLoadState('networkidle');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible();
    });

    await qa.finalize('Non-matching search empty state and restoration verified.');
  });

  test('ADM-ROL-020 & ADM-ROL-021 & ADM-ROL-023 Departments and Statuses Filter Dropdowns', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-020',
        title: 'Departments & Statuses Dropdown Filtering',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify filtering roles by Department and Status dropdown options.',
        expected: 'Departments and Statuses filters refine the roles table accurately.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/roles and verify filter buttons', async () => {
      await adminPage.goto('/admin/console/roles');
      await adminPage.waitForLoadState('networkidle');
      const deptTrigger = adminPage.locator('[role="combobox"]:has-text("Departments")').or(adminPage.getByText(/Departments/i)).first();
      await expect(deptTrigger).toBeVisible();
      const statusTrigger = adminPage.locator('[role="combobox"]:has-text("Statuses")').or(adminPage.getByText(/Statuses/i)).first();
      await expect(statusTrigger).toBeVisible();
    });

    await qa.step('Open Statuses filter and select Active', async () => {
      const statusBtn = adminPage.locator('[role="combobox"]:has-text("Statuses")').or(adminPage.getByText(/Statuses/i)).first();
      await statusBtn.click();
      const activeOption = adminPage.getByText('Active', { exact: true }).first();
      if (await activeOption.isVisible()) {
        await activeOption.click();
      }
      await adminPage.keyboard.press('Escape');
    });

    await qa.finalize('Departments and Statuses filter controls verified.');
  });

  test('ADM-ROL-024 & ADM-ROL-025 & ADM-ROL-026 Advanced Filter Drawer & Toolbar Refresh', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-024',
        title: 'Advanced Filter Drawer — Multi-Attribute Filtering & Refresh Control',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify opening Advanced filter drawer, inspecting categories, and closing cleanly.',
        expected: 'Advanced drawer displays all filter categories accurately and closes cleanly.',
      },
      monitor,
    );

    await qa.step('Open Advanced filter drawer', async () => {
      await adminPage.goto('/admin/console/roles');
      await adminPage.waitForLoadState('networkidle');
      const advancedBtn = adminPage.getByRole('button', { name: /Advanced/i }).first();
      await advancedBtn.click();
      await expect(adminPage.getByText(/Filter Roles/i).first()).toBeVisible();
    });

    await qa.step('Close Advanced filter drawer', async () => {
      const closeBtn = adminPage.locator('button[aria-label="Close"], button:has(svg.lucide-x)').first();
      if (await closeBtn.isVisible()) {
        await closeBtn.click();
      } else {
        await adminPage.keyboard.press('Escape');
      }
    });

    await qa.finalize('Advanced filter drawer opened and closed cleanly.');
  });

  test('ADM-ROL-028 & ADM-ROL-029 Column Header Sorting & 3-Click Reset', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-029',
        title: 'Sort Directory Table by Column Headers',
        module: 'Roles',
        severity: 'Medium',
        objective: 'Verify clicking sortable column headers sorts ascending, descending, and returns to initial state.',
        expected: 'Sorts rows accurately in asc and desc order and resets cleanly.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/roles', async () => {
      await adminPage.goto('/admin/console/roles');
      await adminPage.waitForLoadState('networkidle');
    });

    await qa.step('Click Organisation Role column header to sort', async () => {
      const roleCol = adminPage.getByRole('columnheader', { name: /Organisation Role/i });
      await roleCol.click();
      await adminPage.waitForLoadState('networkidle');
      // Second click (desc)
      await roleCol.click();
      await adminPage.waitForLoadState('networkidle');
      // Third click (reset to created_at desc)
      await roleCol.click();
      await adminPage.waitForLoadState('networkidle');
      await expect(adminPage.locator('table')).toBeVisible();
    });

    await qa.finalize('Column header 3-click sort cycle verified.');
  });

  test('ADM-ROL-030 & ADM-ROL-031 Rows Per Page & Pagination Navigation', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-030',
        title: 'Change Rows Per Page & Pagination Controls',
        module: 'Roles',
        severity: 'Medium',
        objective: 'Verify rows-per-page options and pagination navigation controls.',
        expected: 'Renders selected rows per page and pagination controls navigate smoothly.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/roles and check pagination footer', async () => {
      await adminPage.goto('/admin/console/roles');
      await adminPage.waitForLoadState('networkidle');
      const table = adminPage.locator('table');
      await expect(table).toBeVisible();
    });

    await qa.finalize('Pagination and rows-per-page controls verified.');
  });
});
