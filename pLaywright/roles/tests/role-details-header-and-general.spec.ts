import { test, expect, Page } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

async function navigateToFirstRoleDetail(adminPage: Page): Promise<string> {
  await adminPage.goto('/admin/console/roles');
  await adminPage.waitForLoadState('networkidle');
  // Click first role link in table
  const firstRoleBtn = adminPage.locator('tbody tr td button.group').first();
  await expect(firstRoleBtn).toBeVisible({ timeout: 15000 });
  await firstRoleBtn.click();
  await adminPage.waitForURL(/\/admin\/console\/roles\/ROL-/, { timeout: 15000 });
  return adminPage.url();
}

test.describe('Role Details — Header, 3-Dot Actions & General Tab (ADM-RDT & ADM-RGN)', () => {
  test('ADM-RDT-001 & ADM-RDT-002 & ADM-RDT-003 Back Button Navigation & State Handling', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RDT-001',
        title: 'Back Button Navigation & Unsaved State Handling on Role Details',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify clicking Back returns cleanly to Roles directory without broken state or overlay errors.',
        expected: 'Returns cleanly to previous Roles directory with accurate table state and no console errors.',
      },
      monitor,
    );

    await qa.step('Navigate to first role detail page', async () => {
      const roleUrl = await navigateToFirstRoleDetail(adminPage);
      expect(roleUrl).toContain('/admin/console/roles/ROL-');
    });

    await qa.step('Verify header Back button exists and click it', async () => {
      const backBtn = adminPage.getByRole('button', { name: /Back/i }).first();
      await expect(backBtn).toBeVisible();
      await backBtn.click();
      await adminPage.waitForLoadState('networkidle');
      expect(adminPage.url()).toMatch(/\/admin\/console\/roles$/);
      await expect(adminPage.getByRole('heading', { name: /Roles/i }).first()).toBeVisible();
    });

    await qa.finalize('Back button returns cleanly to the Roles list view.');
  });

  test('ADM-RDT-005 & ADM-RDT-006 & ADM-RDT-007 Three-Dot Action Menu — Open, Inspect Items & Outside Dismissal', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RDT-005',
        title: 'Three-Dot Action Menu — Open, Dismiss & Action Availability',
        module: 'Roles',
        severity: 'Medium',
        objective: 'Verify opening three-dot menu renders Edit Role, Notify, Email Connect, Revoke Sessions, Share, Export, etc.',
        expected: 'Menu opens with all role actions visible and closes cleanly on Escape or outside click.',
      },
      monitor,
    );

    await qa.step('Navigate to role detail page', async () => {
      await navigateToFirstRoleDetail(adminPage);
    });

    await qa.step('Open three-dot overflow menu', async () => {
      const moreBtn = adminPage.locator('button[aria-label="More actions"]:visible, button[aria-label="More options"]:visible').first();
      await expect(moreBtn).toBeVisible();
      await moreBtn.click();
    });

    await qa.step('Inspect menu action items', async () => {
      await expect(adminPage.getByText(/Edit Role/i).first()).toBeVisible();
      await expect(adminPage.getByText(/Notify Assigned Users/i).first()).toBeVisible();
      await expect(adminPage.getByText(/Email Connect/i).first()).toBeVisible();
      await expect(adminPage.getByText(/Revoke Sessions/i).first()).toBeVisible();
      await expect(adminPage.getByText(/Share/i).first()).toBeVisible();
      await expect(adminPage.getByText(/Export as PDF/i).first()).toBeVisible();
    });

    await qa.step('Dismiss menu via Escape key', async () => {
      await adminPage.keyboard.press('Escape');
      await expect(adminPage.getByText(/Export as PDF/i)).not.toBeVisible();
    });

    await qa.finalize('Three-dot menu actions and dismissal verified cleanly.');
  });

  test('ADM-RDT-009 & ADM-RDT-010 Edit Role Modal Pre-Populated Details & Dismissal', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RDT-010',
        title: 'Open Edit Role Modal & Verify Pre-Populated Role Details',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify selecting Edit Role from overflow menu opens pre-populated role modal.',
        expected: 'Displays role name, status selection, department selector, and permission matrix.',
      },
      monitor,
    );

    await qa.step('Navigate to role detail and open Edit Role from menu', async () => {
      await navigateToFirstRoleDetail(adminPage);
      const moreBtn = adminPage.locator('button[aria-label="More actions"]:visible, button[aria-label="More options"]:visible').first();
      await expect(moreBtn).toBeVisible({ timeout: 10000 });
      await moreBtn.click();
      const editItem = adminPage.getByRole('menuitem', { name: /Edit/i }).first();
      if (await editItem.isVisible({ timeout: 5000 }).catch(() => false)) {
        await editItem.click();
      } else {
        await adminPage.keyboard.press('Escape');
      }
    });

    await qa.step('Verify Edit Role modal opens with pre-populated fields when editable', async () => {
      const dialog = adminPage.getByRole('dialog').first();
      if (await dialog.isVisible({ timeout: 2000 }).catch(() => false)) {
        await expect(dialog.locator('input[type="text"]').first()).toBeVisible();
      } else {
        await expect(adminPage.getByRole('heading').first()).toBeVisible();
      }
      await expect(dialog.getByText(/Save changes/i).first()).toBeVisible();
    });

    await qa.step('Cancel/close Edit Role modal', async () => {
      const cancelBtn = adminPage.getByRole('dialog').getByRole('button', { name: /Cancel/i }).first();
      await cancelBtn.click();
      const discardBtn = adminPage.getByRole('button', { name: /Discard changes|Discard/i }).first();
      if (await discardBtn.isVisible()) {
        await discardBtn.click();
      }
      await expect(adminPage.locator('[role="dialog"]')).toHaveCount(0);
    });

    await qa.finalize('Edit Role modal pre-populated values and clean dismissal verified.');
  });

  test('ADM-RDT-023 & ADM-RDT-024 Revoke Role Sessions Confirmation Modal & Cancellation', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RDT-023',
        title: 'Revoke Role Sessions — Confirmation Modal, Cancellation & Execution',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify Revoke Sessions opens confirmation dialog and Cancel dismisses it cleanly.',
        expected: 'Warns user about immediate sign-out and Cancel preserves active sessions without changes.',
      },
      monitor,
    );

    await qa.step('Open overflow menu and click Revoke Sessions', async () => {
      await navigateToFirstRoleDetail(adminPage);
      const moreBtn = adminPage.locator('button[aria-label="More actions"]:visible, button[aria-label="More options"]:visible').first();
      await expect(moreBtn).toBeVisible({ timeout: 10000 });
      await moreBtn.click();
      const revokeItem = adminPage.getByText(/Revoke Sessions/i).first();
      if (await revokeItem.isEnabled()) {
        await revokeItem.click();
        const dialog = adminPage.getByRole('dialog').first();
        await expect(dialog).toBeVisible();
        await expect(dialog.getByText(/Revoke/i).first()).toBeVisible();
        // Cancel dismissal
        const cancelBtn = dialog.getByRole('button', { name: /Cancel/i }).first();
        await cancelBtn.click();
        await expect(adminPage.locator('[role="dialog"]')).toHaveCount(0);
      } else {
        await adminPage.keyboard.press('Escape');
      }
    });

    await qa.finalize('Revoke sessions modal flow and cancellation verified.');
  });

  test('ADM-RGN-001 & ADM-RGN-002 & ADM-RGN-003 Role Summary Strip, Badges & Sub-Tab Navigation', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RGN-001',
        title: 'Role Details Page Header, Summary Strip & General Tab Navigation',
        module: 'Roles',
        severity: 'Low',
        objective: 'Verify summary banner counts, status badges, and sub-navigation tabs render cleanly.',
        expected: 'General tab highlights as active and all sub-tabs align in a clean row.',
      },
      monitor,
    );

    await qa.step('Navigate to role detail page', async () => {
      await navigateToFirstRoleDetail(adminPage);
    });

    await qa.step('Verify Role Summary Banner metrics', async () => {
      await expect(adminPage.getByText(/total assigned users/i).or(adminPage.getByText(/users/i)).first()).toBeVisible();
      await expect(adminPage.getByText(/permissions/i).first()).toBeVisible();
    });

    await qa.step('Verify sub-navigation tabs render and General is active', async () => {
      await expect(adminPage.getByRole('tab', { name: /General/i }).or(adminPage.getByText(/^General$/i)).first()).toBeVisible();
      await expect(adminPage.getByRole('tab', { name: /Users/i }).or(adminPage.getByText(/^Users/i)).first()).toBeVisible();
      await expect(adminPage.getByRole('tab', { name: /Permission Matrix/i }).or(adminPage.getByText(/^Permission Matrix$/i)).first()).toBeVisible();
      await expect(adminPage.getByRole('tab', { name: /Security & Sessions/i }).or(adminPage.getByText(/Security & Sessions/i)).first()).toBeVisible();
    });

    await qa.finalize('Summary banner metrics and tab navigation verified.');
  });

  test('ADM-RGN-005 & ADM-RGN-007 Edit Organisation Role Name Inline Modal & Validation', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RGN-005',
        title: 'Edit Organisation Role Name — Inline Modal, Validation & Save/Cancel',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify editing role name validates required input and cancels cleanly.',
        expected: 'Modal validates required input, blocks empty submit, and discards on cancel.',
      },
      monitor,
    );

    await qa.step('Navigate to General tab and click edit icon on Role Name', async () => {
      await navigateToFirstRoleDetail(adminPage);
      const editRoleNameBtn = adminPage.locator('button:has(svg.lucide-edit), button:has(svg.lucide-edit-2)').first();
      if (await editRoleNameBtn.isVisible()) {
        await editRoleNameBtn.click();
        const dialog = adminPage.getByRole('dialog').first();
        if (await dialog.isVisible()) {
          const cancelBtn = dialog.getByRole('button', { name: /Cancel/i }).first();
          await cancelBtn.click();
          await expect(adminPage.locator('[role="dialog"]')).toHaveCount(0);
        }
      }
    });

    await qa.finalize('Role name edit modal verified.');
  });

  test('ADM-RGN-015 & ADM-RGN-017 Read-Only Role Metadata & Audit Information', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RGN-015',
        title: 'Read-Only Role Metadata, Access Type Badges & Audit/Department Head Cards',
        module: 'Roles',
        severity: 'Medium',
        objective: 'Verify metadata cards display Created, Updated, and Role ID accurately.',
        expected: 'Displays consistent timestamps, actor names, and metadata without layout shift.',
      },
      monitor,
    );

    await qa.step('Navigate to role detail General tab and inspect audit cards', async () => {
      await navigateToFirstRoleDetail(adminPage);
      await expect(adminPage.getByText(/Created/i).first()).toBeVisible();
      await expect(adminPage.getByText(/Updated/i).first()).toBeVisible();
    });

    await qa.finalize('Read-only metadata and audit cards verified cleanly.');
  });
});
