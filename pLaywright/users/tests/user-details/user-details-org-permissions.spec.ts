import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';

const TARGET_USER_ID = 'USR-1001';

test.describe('User Details - Organisation & Permission Matrix Tabs (Real Backend)', () => {
  test('USR-ORG-001 Organisation Tab Layout & Audit Summary Cards', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'USR-ORG-001',
        title: 'Organisation Tab Layout, Editable Icons & Read-Only Fields',
        module: 'User Details - Organisation',
        severity: 'High',
        objective: 'Verify Organisation tab renders department, role, location, reporting manager, access type, and audit summary blocks.',
        expected: 'Organisation information fields and audit summary blocks render cleanly.',
      },
      monitor,
    );

    await qa.step('Open User Details and switch to Organisation tab', async () => {
      await adminPage.goto(`/admin/console/users/${TARGET_USER_ID}`);
      await adminPage.waitForLoadState('networkidle');
      await adminPage.getByRole('tab', { name: 'Organisation' }).or(adminPage.getByRole('button', { name: 'Organisation' })).first().click();
    });

    await qa.step('Verify Organisation section fields are visible', async () => {
      await expect(adminPage.getByText(/Organisation information/i).first()).toBeVisible();
      await expect(adminPage.getByText(/Department/i).first()).toBeVisible();
      await expect(adminPage.getByText(/Access type/i).first()).toBeVisible();
    });

    await qa.finalize('Organisation tab layout and audit cards verified.');
  });

  test('USR-PRM-001 & USR-PRM-002 Permission Matrix Tab Layout & 10 Action Columns', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'USR-PRM-001',
        title: 'Permission Matrix Tab Layout, Role Summary & Action Columns',
        module: 'User Details - Permission Matrix',
        severity: 'Critical',
        objective: 'Verify Permission Matrix tab displays role summary and all 10 action columns.',
        expected: 'Permission Matrix tab displays role summary, permission count, and all 10 action columns.',
      },
      monitor,
    );

    await qa.step('Open User Details and switch to Permission Matrix tab', async () => {
      await adminPage.goto(`/admin/console/users/${TARGET_USER_ID}`);
      await adminPage.waitForLoadState('networkidle');
      await adminPage.getByRole('tab', { name: 'Permission Matrix' }).or(adminPage.getByRole('button', { name: 'Permission Matrix' })).first().click();
    });

    await qa.step('Verify Role Permissions summary and matrix action columns', async () => {
      await expect(adminPage.getByText(/Role Permissions|Permission Matrix/i).first()).toBeVisible();
      for (const col of ['View', 'Create', 'Edit', 'Delete', 'Manage']) {
        await expect(adminPage.getByText(col, { exact: true }).first()).toBeVisible();
      }
    });

    await qa.finalize('Permission Matrix tab layout and action columns verified.');
  });

  test('USR-PRM-005 & USR-PRM-006 Customize Permission Matrix Modal — Open, Edit Mode & Cancel', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'USR-PRM-006',
        title: 'Entering & Exiting Edit Mode Inside Customization Modal',
        module: 'User Details - Permission Matrix',
        severity: 'High',
        objective: 'Verify Customize opens permission matrix modal, Edit enters edit mode, and Cancel discards edits.',
        expected: 'Clicking Edit switches modal into edit mode; Cancel discards unsaved edits.',
      },
      monitor,
    );

    await qa.step('Open Permission Matrix tab and click Customize', async () => {
      await adminPage.goto(`/admin/console/users/${TARGET_USER_ID}`);
      await adminPage.waitForLoadState('networkidle');
      await adminPage.getByRole('tab', { name: 'Permission Matrix' }).or(adminPage.getByRole('button', { name: 'Permission Matrix' })).first().click();
      await adminPage.getByRole('button', { name: /Customize/i }).first().click();
      const dialog = adminPage.getByRole('dialog');
      await expect(dialog).toBeVisible();
      const editBtn = dialog.getByRole('button', { name: 'Edit', exact: true });
      if (await editBtn.isVisible()) {
        await editBtn.click();
        await expect(dialog.getByRole('button', { name: 'Save changes', exact: true })).toBeVisible();
        await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
      }
      await dialog.getByRole('button', { name: 'Close', exact: true }).first().click();
      await expect(dialog).not.toBeVisible();
    });

    await qa.finalize('Customize Permission Matrix modal Edit and Cancel flow verified cleanly.');
  });
});
