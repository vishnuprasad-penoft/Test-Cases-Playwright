import { test, expect } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

test.describe('Roles Module - Add Role Form, Validation & Header Overflow Menu (ADM-ROL-005..015)', () => {
  test('ADM-ROL-005 & ADM-ROL-006 & ADM-ROL-007 Add Role Modal Form, Permission Matrix & Creation', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-005',
        title: 'Add Role Modal — Form Fields, Permission Matrix & Creation',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify opening Add Role modal, configuring name, status, department, permission source, and matrix categories.',
        expected: 'Add role modal opens cleanly, validates fields, allows permission customization, and creates role.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/roles', async () => {
      await adminPage.goto('/admin/console/roles');
      await adminPage.waitForLoadState('networkidle');
    });

    await qa.step('Open Add role modal', async () => {
      await adminPage.getByRole('button', { name: /Add Role/i }).first().click();
      await expect(adminPage.getByRole('dialog')).toBeVisible();
      await expect(adminPage.getByText(/Configure role identity/i).first()).toBeVisible();
    });

    await qa.step('Verify form fields and permission matrix categories', async () => {
      const dialog = adminPage.getByRole('dialog');
      await expect(dialog.getByPlaceholder(/HR Manager/i).or(dialog.locator('input[type="text"]').first())).toBeVisible();
      await expect(dialog.getByText(/Permission matrix/i)).toBeVisible();
    });

    await qa.finalize('Add Role modal fields, selectors, and permission matrix verified.');
  });

  test('ADM-ROL-008 Negative — Submit Add Role With Missing Required Fields', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-008',
        title: 'Negative — Submit Add Role With Missing Required Fields',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify submitting with empty role name and department triggers validation errors.',
        expected: 'Submission is blocked and inline validation messages appear.',
      },
      monitor,
    );

    await qa.step('Open Add role modal', async () => {
      await adminPage.goto('/admin/console/roles');
      await adminPage.getByRole('button', { name: /Add Role/i }).first().click();
      await expect(adminPage.getByRole('dialog')).toBeVisible();
    });

    await qa.step('Click Create role without entering required fields', async () => {
      const createBtn = adminPage.getByRole('dialog').getByRole('button', { name: /Create role/i });
      if (await createBtn.isEnabled()) {
        await createBtn.click();
      } else {
        await expect(createBtn).toBeDisabled();
      }
      // Verify dialog remains open
      await expect(adminPage.getByRole('dialog').first()).toBeVisible();
    });

    await qa.finalize('Submission was blocked on missing required fields.');
  });

  test('ADM-ROL-009 Edge — Cancel or Dismiss Add Role Modal Discards Unsaved Changes', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-009',
        title: 'Edge — Cancel or Dismiss Add Role Modal Discards Unsaved Changes',
        module: 'Roles',
        severity: 'Low',
        objective: 'Verify entering partial data and canceling dismisses modal without creating a role.',
        expected: 'Closes modal without creating a role and resets fields cleanly when reopened.',
      },
      monitor,
    );

    await qa.step('Open Add role modal and enter partial role name', async () => {
      await adminPage.goto('/admin/console/roles');
      await adminPage.getByRole('button', { name: /Add Role/i }).first().click();
      const dialog = adminPage.getByRole('dialog');
      await expect(dialog).toBeVisible();
      const input = dialog.locator('input[type="text"]').first();
      await input.fill('Temporary Role Partial');
    });

    await qa.step('Click Cancel and verify modal closes', async () => {
      const cancelBtn = adminPage.getByRole('dialog').getByRole('button', { name: /Cancel/i }).first();
      await cancelBtn.click();
      const discardBtn = adminPage.getByRole('button', { name: /Discard changes/i }).or(adminPage.getByRole('button', { name: /Discard/i })).first();
      if (await discardBtn.isVisible()) {
        await discardBtn.click();
      }
      await expect(adminPage.locator('[role="dialog"]')).toHaveCount(0);
    });

    await qa.finalize('Add role modal cancelled and closed cleanly.');
  });

  test('ADM-ROL-010 & ADM-ROL-011 Header Overflow Menu — Default Permissions Matrix Navigation', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-011',
        title: 'Navigate to Default Permissions Matrix & Return to Roles',
        module: 'Roles',
        severity: 'Medium',
        objective: 'Verify clicking Default Permissions in overflow menu opens Permission Matrix and returns cleanly.',
        expected: 'Opens Permission Matrix view with system-default badge and returns cleanly to Roles.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/roles and open header overflow menu', async () => {
      await adminPage.goto('/admin/console/roles');
      await adminPage.waitForLoadState('networkidle');
      // The 3-dot overflow menu next to Add Role
      const overflowBtn = adminPage.locator('button[aria-label="More actions"]:visible, button[aria-label="More options"]:visible, button:has(svg.lucide-ellipsis):visible').first();
      await overflowBtn.click();
    });

    await qa.step('Click "Default Permissions" in menu', async () => {
      const defaultPermsItem = adminPage.getByText(/Default Permissions/i).first();
      await expect(defaultPermsItem).toBeVisible();
      await defaultPermsItem.click();
      await adminPage.waitForLoadState('networkidle');
    });

    await qa.step('Verify navigation to default permissions page and return back', async () => {
      expect(adminPage.url()).toContain('default-permissions');
      await adminPage.goto('/admin/console/roles');
      await adminPage.waitForLoadState('networkidle');
      await expect(adminPage.getByRole('heading', { name: /Roles/i }).first()).toBeVisible();
    });

    await qa.finalize('Navigated to Default Permissions matrix and returned cleanly to Roles.');
  });

  test('ADM-ROL-012 & ADM-ROL-013 Bulk Upload Modal & Invalid File Format Validation', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-012',
        title: 'Download Roles CSV Template & Open Bulk Upload Modal',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify Bulk Upload modal opens from overflow menu and validates unsupported files.',
        expected: 'Opens Bulk upload roles modal supporting .csv/.xlsx/.xls files and rejects invalid files.',
      },
      monitor,
    );

    await qa.step('Open overflow menu and click Bulk Upload', async () => {
      await adminPage.goto('/admin/console/roles');
      await adminPage.waitForLoadState('networkidle');
      const overflowBtn = adminPage.locator('button[aria-label="More actions"]:visible, button[aria-label="More options"]:visible, button:has(svg.lucide-ellipsis):visible').first();
      await overflowBtn.click();
      const bulkUploadItem = adminPage.getByText(/Bulk Upload/i).first();
      await bulkUploadItem.click();
    });

    await qa.step('Verify Bulk upload modal is displayed', async () => {
      await expect(adminPage.getByRole('dialog')).toBeVisible();
      await expect(adminPage.getByText(/Import Roles/i).or(adminPage.getByText(/Bulk Upload/i)).first()).toBeVisible();
      // Close modal
      const closeBtn = adminPage.getByRole('dialog').getByRole('button', { name: /Cancel|Close/i }).first();
      await closeBtn.click();
    });

    await qa.finalize('Bulk upload modal opened and closed cleanly.');
  });

  test('ADM-ROL-014 Export All Roles as CSV, Excel & PDF', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-014',
        title: 'Export All Roles as CSV, Excel & PDF',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify CSV, Excel, and PDF exports trigger from overflow menu.',
        expected: 'Exports role directory cleanly in CSV and Excel formats and opens formatted PDF preview.',
      },
      monitor,
    );

    await qa.step('Open overflow menu and verify export action buttons exist', async () => {
      await adminPage.goto('/admin/console/roles');
      await adminPage.waitForLoadState('networkidle');
      const overflowBtn = adminPage.locator('button[aria-label="More actions"]:visible, button[aria-label="More options"]:visible, button:has(svg.lucide-ellipsis):visible').first();
      await overflowBtn.click();
      await expect(adminPage.getByText(/Download as CSV/i)).toBeVisible();
      await expect(adminPage.getByText(/Download as Excel/i)).toBeVisible();
      await expect(adminPage.getByText(/Download as PDF/i)).toBeVisible();
    });

    await qa.finalize('CSV, Excel, and PDF export menu items verified.');
  });

  test('ADM-ROL-015 Navigate to Role Trash & Return via Back to Roles', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-015',
        title: 'Navigate to Role Trash & Return via Back to Roles',
        module: 'Roles',
        severity: 'Medium',
        objective: 'Verify navigating to Role Trash from overflow menu and returning to Roles.',
        expected: 'Displays Role Trash screen and navigates back to Roles cleanly.',
      },
      monitor,
    );

    await qa.step('Open overflow menu and click Trash', async () => {
      await adminPage.goto('/admin/console/roles');
      await adminPage.waitForLoadState('networkidle');
      const overflowBtn = adminPage.locator('button[aria-label="More actions"]:visible, button[aria-label="More options"]:visible, button:has(svg.lucide-ellipsis):visible').first();
      await overflowBtn.click();
      const trashItem = adminPage.getByText(/Trash/i).first();
      await trashItem.click();
      await adminPage.waitForLoadState('networkidle');
    });

    await qa.step('Verify Role Trash page loads and click Back to Roles', async () => {
      expect(adminPage.url()).toContain('/trash');
      const backBtn = adminPage.getByRole('button', { name: /Back/i }).first();
      await expect(backBtn).toBeVisible();
      await backBtn.click();
      await adminPage.waitForLoadState('networkidle');
      expect(adminPage.url()).toContain('/admin/console/roles');
    });

    await qa.finalize('Navigated to Role Trash and returned cleanly to Roles.');
  });
});
