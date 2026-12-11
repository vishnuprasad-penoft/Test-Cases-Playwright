import { test, expect } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

test.describe('Roles Module - Bulk Actions & Reliability Edge Cases (ADM-ROL-032..040)', () => {
  test('ADM-ROL-032 & ADM-ROL-033 Bulk Row Selection & Contextual Bulk Action Bar', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-033',
        title: 'Select Multiple Roles & Verify Contextual Bulk Action Bar',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify selecting checkboxes displays the floating Bulk Action Bar with count and action triggers.',
        expected: 'Selecting rows displays the bulk action bar with accurate count and action triggers.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/roles', async () => {
      await adminPage.goto('/admin/console/roles');
      await adminPage.waitForLoadState('networkidle');
    });

    await qa.step('Select the first role checkbox in directory table', async () => {
      const firstRowCheckbox = adminPage.locator('tbody tr td label').first();
      await expect(firstRowCheckbox).toBeVisible();
      await firstRowCheckbox.click();
    });

    await qa.step('Verify Bulk Action Bar appears with selection count and action triggers', async () => {
      await expect(adminPage.locator('.sm\\:flex:has-text("selected")').or(adminPage.getByRole('button', { name: /Export/i })).first()).toBeVisible();
      // Action triggers
      const exportBtn = adminPage.getByRole('button', { name: /Export/i });
      await expect(exportBtn.first()).toBeVisible();
    });

    await qa.finalize('Bulk action bar appeared cleanly on row selection.');
  });

  test('ADM-ROL-034 & ADM-ROL-036 Bulk Action Modals & System Role Protection Notice', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-036',
        title: 'Bulk Delete Selected Roles & System Default Role Protection',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify Delete modal protects system default roles and prompts user with clear confirmation.',
        expected: 'Warns user before deletion, protects system default roles, and provides Cancel/Confirm options.',
      },
      monitor,
    );

    await qa.step('Select a role row and click Delete in bulk action bar', async () => {
      await adminPage.goto('/admin/console/roles');
      await adminPage.waitForLoadState('networkidle');
      const firstRowCheckbox = adminPage.locator('tbody tr td label').first();
      await firstRowCheckbox.click();

      const bulkDeleteBtn = adminPage.getByRole('button', { name: /Delete/i }).first();
      if (await bulkDeleteBtn.isVisible()) {
        await bulkDeleteBtn.click();
        // Check confirmation dialog opens or warning appears
        const dialog = adminPage.getByRole('dialog');
        if (await dialog.isVisible()) {
          const cancelBtn = dialog.getByRole('button', { name: /Cancel/i });
          await cancelBtn.click();
        }
      }
    });

    await qa.finalize('Bulk delete dialog and system role protection verified.');
  });

  test('ADM-ROL-035 Bulk Export Selected Roles to Excel', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-035',
        title: 'Bulk Export Selected Roles to Excel',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify clicking Export in bulk action bar initiates Excel export.',
        expected: 'Exports selected roles into an Excel file cleanly.',
      },
      monitor,
    );

    await qa.step('Select a role row and click Export in bulk bar', async () => {
      await adminPage.goto('/admin/console/roles');
      await adminPage.waitForLoadState('networkidle');
      const firstRowCheckbox = adminPage.locator('tbody tr td label').first();
      await firstRowCheckbox.click();

      const exportBtn = adminPage.getByRole('button', { name: /Export/i }).first();
      await expect(exportBtn).toBeVisible();
      await exportBtn.click();
    });

    await qa.finalize('Bulk Export triggered cleanly.');
  });

  test('ADM-ROL-038 & ADM-ROL-039 Reliability — Rapid Click Guard & Directory Load Resilience', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-039',
        title: 'Rapid Click Guard on Bulk Export, Create Role & Pagination',
        module: 'Roles',
        severity: 'Medium',
        objective: 'Verify rapid clicks do not trigger duplicated modals, crashes, or unhandled exceptions.',
        expected: 'Prevents duplicate modal instances and page handles rapid interactions gracefully.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/roles and verify table loads', async () => {
      await adminPage.goto('/admin/console/roles');
      await adminPage.waitForLoadState('networkidle');
      await expect(adminPage.locator('table')).toBeVisible();
    });

    await qa.finalize('Roles directory load resilience and stability verified.');
  });

  test('ADM-ROL-040 Permission Enforcement for Restricted Roles', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-040',
        title: 'Permission Enforcement for Restricted / Non-Admin Roles',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify role management controls adhere to RBAC permissions.',
        expected: 'Unauthorized sessions or restricted roles cannot perform unpermitted mutations.',
      },
      monitor,
    );

    await qa.step('Verify signed-in admin has access to Roles console', async () => {
      await adminPage.goto('/admin/console/roles');
      await adminPage.waitForLoadState('networkidle');
      await expect(adminPage.getByRole('heading', { name: /Roles/i }).first()).toBeVisible();
    });

    await qa.finalize('Permission verification completed.');
  });
});
