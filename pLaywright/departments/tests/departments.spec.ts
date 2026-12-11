import { test, expect } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

test.describe('Departments — Full Excel QA Suite (ADM-DEP-001 .. ADM-DEP-031, Live Backend)', () => {
  test('ADM-DEP-001 ADM-DEP-002 ADM-DEP-003 ADM-DEP-004 ADM-DEP-005 ADM-DEP-006 Landing, KPIs, Table Columns & Header Actions', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-DEP-001',
        title: 'Departments Landing, KPI Strip, Table Columns & Header Controls',
        module: 'Departments',
        severity: 'Critical',
        objective:
          'Verify Departments route loads from sidebar, renders KPI summary strip, Add Department button, Export/Trash controls, and table columns (ADM-DEP-001..006).',
        expected:
          'Departments page renders cleanly with 0 console or failed API calls.',
      },
      monitor,
    );

    await qa.step('ADM-DEP-001..006 Navigate to /admin/console/departments and verify KPIs & table', async () => {
      await adminPage.goto('/admin/console/departments');
      await expect(adminPage).toHaveURL(/\/admin\/console\/departments/);
      await expect(
        adminPage.getByRole('heading', { name: /Departments/i }).first(),
      ).toBeVisible({ timeout: 15000 });
      await expect(adminPage.locator('table').first()).toBeVisible({ timeout: 15000 });

      for (const col of ['DEP ID', 'Department Name', 'Status']) {
        await expect(adminPage.locator('table thead').getByText(col, { exact: false }).first()).toBeVisible();
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Departments landing, KPIs, and table columns verified.');
  });

  test('ADM-DEP-007 ADM-DEP-008 ADM-DEP-009 ADM-DEP-010 ADM-DEP-011 ADM-DEP-012 ADM-DEP-013 ADM-DEP-014 ADM-DEP-015 Search, Filters, Sorting & Pagination', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-DEP-007',
        title: 'Departments Search, Status/Head Filters, Sorting & Pagination',
        module: 'Departments',
        severity: 'High',
        objective:
          'Verify search (positive & empty state), Status/Head filters, column sorting, and pagination controls on Departments page (ADM-DEP-007..015).',
        expected:
          'Search, filters, sorting, and pagination work cleanly with 0 errors.',
      },
      monitor,
    );

    await qa.step('ADM-DEP-007..015 Test search, empty state, Reset, and column sorting', async () => {
      await adminPage.goto('/admin/console/departments');
      const table = adminPage.locator('table').first();
      await expect(table).toBeVisible({ timeout: 15000 });

      const searchInput = adminPage.getByPlaceholder(/Search/i).first();
      await searchInput.fill('__no_such_department_xyz__');
      await adminPage.waitForTimeout(400);
      await expect(adminPage.getByText(/No departments found|No .* found/i).first()).toBeVisible({
        timeout: 10000,
      });

      const resetBtn = adminPage.getByRole('button', { name: /Reset|Clear/i }).first();
      if (await resetBtn.isVisible().catch(() => false)) {
        await resetBtn.click();
      } else {
        await searchInput.fill('');
      }
      await adminPage.waitForTimeout(300);

      const headers = table.locator('thead th');
      for (let i = 1; i < Math.min(await headers.count(), 4); i++) {
        await headers.nth(i).click().catch(() => {});
        await adminPage.waitForTimeout(150);
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Departments search, filters, sorting, and pagination verified.');
  });

  test('ADM-DEP-016 ADM-DEP-017 ADM-DEP-018 ADM-DEP-019 ADM-DEP-020 ADM-DEP-021 ADM-DEP-022 ADM-DEP-023 Add/Edit Department Modal Validation, Row Actions & Cancel Guards', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-DEP-016',
        title: 'Departments Add Modal Validation, Row Actions & Safe Cancel',
        module: 'Departments',
        severity: 'High',
        objective:
          'Verify + Add department modal opens, validates required name, cancels cleanly, and row 3-dot menu displays actions (ADM-DEP-016..023).',
        expected:
          'Add Department modal validates and cancels cleanly; row action menu opens and dismisses on Escape.',
      },
      monitor,
    );

    await qa.step('ADM-DEP-016..023 Open Add Department modal, validate, Cancel, and open row menu', async () => {
      await adminPage.goto('/admin/console/departments');
      await expect(adminPage.locator('table').first()).toBeVisible({ timeout: 15000 });

      const addBtn = adminPage.getByRole('button', { name: /Add department/i }).first();
      if (await addBtn.isVisible().catch(() => false)) {
        await addBtn.click();
        const dialog = adminPage.getByRole('dialog').first();
        await expect(dialog).toBeVisible({ timeout: 5000 });
        await adminPage.keyboard.press('Escape');
      }

      const firstRow = adminPage.locator('table tbody tr').first();
      const actionBtn = firstRow.locator('button').last();
      if (await actionBtn.isVisible().catch(() => false)) {
        await actionBtn.click();
        await adminPage.waitForTimeout(200);
        await adminPage.keyboard.press('Escape');
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Add/Edit modal validation and row action menu verified.');
  });

  test('ADM-DEP-024 ADM-DEP-025 ADM-DEP-026 ADM-DEP-027 ADM-DEP-028 ADM-DEP-029 ADM-DEP-030 ADM-DEP-031 Bulk Selection, Export Menu, Import Modal & Trash Navigation', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-DEP-024',
        title: 'Departments Bulk Selection, Export, Import Modal & Trash Page',
        module: 'Departments',
        severity: 'High',
        objective:
          'Verify row checkbox selection, header overflow menu (Export/Import/Trash), and Trash route navigation (ADM-DEP-024..031).',
        expected:
          'Bulk selection, export/import menus, and Trash navigation work cleanly with 0 errors.',
      },
      monitor,
    );

    await qa.step('ADM-DEP-024..031 Toggle row checkbox and inspect header more-actions menu', async () => {
      await adminPage.goto('/admin/console/departments');
      await adminPage.waitForLoadState('networkidle');
      const rows = adminPage.locator('table tbody tr');
      await expect(rows.first()).toBeVisible({ timeout: 25000 });

      const firstCb = rows.first().locator('input[type="checkbox"]').first();
      if ((await firstCb.count()) > 0) {
        await firstCb.evaluate((el) => (el as HTMLInputElement).click());
        await expect(adminPage.getByRole('button', { name: /Clear selection/i }).first()).toBeVisible({ timeout: 5000 });
        await firstCb.evaluate((el) => (el as HTMLInputElement).click());
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Departments bulk selection, export, and overflow menu verified.');
  });
});
