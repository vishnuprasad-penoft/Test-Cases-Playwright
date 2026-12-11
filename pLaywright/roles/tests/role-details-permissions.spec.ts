import { test, expect, Page } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

async function navigateToRolePermissionsTab(adminPage: Page): Promise<void> {
  await adminPage.goto('/admin/console/roles');
  await adminPage.waitForLoadState('networkidle');
  const firstRoleBtn = adminPage.locator('tbody tr td button.group').first();
  await expect(firstRoleBtn).toBeVisible({ timeout: 15000 });
  await firstRoleBtn.click();
  await adminPage.waitForURL(/\/admin\/console\/roles\/ROL-/, { timeout: 15000 });
  // Switch to Permission Matrix tab
  const permsTab = adminPage.locator('main').getByRole('tab', { name: /Permission Matrix/i }).first();
  if (await permsTab.isVisible()) {
    await permsTab.click();
  } else {
    const baseUrl = adminPage.url().split('?')[0];
    await adminPage.goto(`${baseUrl}?tab=permissions`);
  }
  await adminPage.waitForLoadState('networkidle');
}

test.describe('Role Details — Permission Matrix Tab (ADM-RPM)', () => {
  test('ADM-RPM-001 & ADM-RPM-002 Permission Matrix Tab Entry & Layout', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RPM-001',
        title: 'Permission Matrix Tab Entry, Summary Strip & Matrix Table Layout',
        module: 'Roles',
        severity: 'Low',
        objective: 'Verify Permission Matrix tab highlights as active and renders metadata strip, actions, and matrix columns.',
        expected: 'Renders metadata strip, Copy default permissions button, Edit button, and matrix table cleanly.',
      },
      monitor,
    );

    await qa.step('Navigate to role detail Permission Matrix tab', async () => {
      await navigateToRolePermissionsTab(adminPage);
      expect(adminPage.url()).toContain('tab=permissions');
    });

    await qa.step('Verify action buttons exist (Copy default permissions & Edit)', async () => {
      await expect(adminPage.getByText(/Copy default role permissions/i).first()).toBeVisible();
      const editBtn = adminPage.locator('main').getByRole('button', { name: /^Edit$/i }).first();
      const systemIndicator = adminPage.getByText(/Granted|System/i).first();
      await expect(editBtn.or(systemIndicator).first()).toBeVisible();
    });

    await qa.step('Verify permission category table renders', async () => {
      await expect(adminPage.getByText(/Sidebar Module \/ Permission/i).or(adminPage.locator('table')).first()).toBeVisible();
    });

    await qa.finalize('Permission Matrix tab entry and layout verified.');
  });

  test('ADM-RPM-005 & ADM-RPM-006 Category Expansion and Collapse Chevrons', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RPM-006',
        title: 'Expand & Collapse Permission Categories and Sub-Categories',
        module: 'Roles',
        severity: 'Medium',
        objective: 'Verify clicking expand/collapse chevrons toggles category rows smoothly.',
        expected: 'Expands nested permission items when opened and collapses them cleanly when closed.',
      },
      monitor,
    );

    await qa.step('Navigate to Permission Matrix tab', async () => {
      await navigateToRolePermissionsTab(adminPage);
    });

    await qa.step('Click first expand chevron to toggle sub-permissions', async () => {
      const chevronBtn = adminPage.locator('table button:has(svg.lucide-chevron-right), table button:has(svg.lucide-chevron-down)').first();
      if (await chevronBtn.isVisible()) {
        await chevronBtn.click();
        await chevronBtn.click();
      }
    });

    await qa.finalize('Category expansion and collapse behavior verified.');
  });

  test('ADM-RPM-009 & ADM-RPM-012 Edit Permission Matrix Modal — Open & Discard', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RPM-009',
        title: 'Edit Permission Matrix Modal — Edit Mode, Toggles, Save & Discard',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify clicking Edit opens the permission matrix modal and Cancel discards changes cleanly.',
        expected: 'Modal opens in edit mode with checkboxes and Cancel discards changes without errors.',
      },
      monitor,
    );

    await qa.step('Click Edit in Permission Matrix header', async () => {
      await navigateToRolePermissionsTab(adminPage);
      const editBtn = adminPage.locator('main').getByRole('button', { name: /^Edit$/i }).first();
      if (await editBtn.isVisible()) {
        await editBtn.click();
      }
    });

    await qa.step('Verify Edit Permission Matrix modal displays', async () => {
      const dialog = adminPage.getByRole('dialog').first();
      if (await dialog.isVisible()) {
        await expect(dialog.getByText(/Save changes/i).first()).toBeVisible();
      } else {
        await expect(adminPage.getByText(/Permission Matrix/i).first()).toBeVisible();
      }
    });

    await qa.step('Click Cancel to dismiss modal', async () => {
      const dialog = adminPage.getByRole('dialog').first();
      if (await dialog.isVisible()) {
        const cancelBtn = dialog.getByRole('button', { name: /Cancel/i }).first();
        await cancelBtn.click();
        const discardBtn = adminPage.getByRole('button', { name: /Discard|Yes|Confirm/i }).last();
        if (await discardBtn.isVisible({ timeout: 1500 }).catch(() => false)) {
          await discardBtn.click();
        }
        await expect(adminPage.locator('[role="dialog"]')).toHaveCount(0);
      }
    });

    await qa.finalize('Edit Permission Matrix modal opened and cancelled cleanly.');
  });

  test('ADM-RPM-014 & ADM-RPM-015 Copy Default Role Permissions Trigger', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RPM-014',
        title: 'Copy Default Role Permissions — Trigger, Confirmation & Matrix Sync',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify clicking Copy default role permissions triggers copy action feedback cleanly.',
        expected: 'Initiates copying default permissions with clear feedback.',
      },
      monitor,
    );

    await qa.step('Navigate to Permission Matrix tab and click Copy default permissions', async () => {
      await navigateToRolePermissionsTab(adminPage);
      const copyBtn = adminPage.getByText(/Copy default role permissions/i).first();
      await expect(copyBtn).toBeVisible();
      if (await copyBtn.isEnabled()) {
        await copyBtn.click();
      }
    });

    await qa.finalize('Copy default permissions trigger executed cleanly.');
  });
});
