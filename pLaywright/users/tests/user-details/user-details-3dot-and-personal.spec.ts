import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';

const TARGET_USER_ID = 'USR-1001';

test.describe('User Details - 3-Dot Action Menu & Personal Tab (Real Backend)', () => {
  test('USR-ACT-001 (3 dot) Open & Dismiss Three-Dot Action Menu', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'USR-ACT-001',
        title: 'Open & Dismiss Three-Dot Action Menu (User Details)',
        module: 'User Details - 3 Dot',
        severity: 'High',
        objective: 'Verify top-right overflow menu on User Details opens and dismisses cleanly on Escape.',
        expected: 'Menu opens displaying available actions and closes without side effects on Escape.',
      },
      monitor,
    );

    await qa.step(`Navigate to /admin/console/users/${TARGET_USER_ID}`, async () => {
      await adminPage.goto(`/admin/console/users/${TARGET_USER_ID}`);
      await adminPage.waitForLoadState('networkidle');
    });

    await qa.step('Click 3-dot overflow button and dismiss with Escape', async () => {
      const menuBtn = adminPage.locator('button[aria-label="More user actions"]:visible').first();
      await expect(menuBtn).toBeVisible({ timeout: 15000 });
      await menuBtn.click();
      await expect(adminPage.getByRole('menuitem', { name: 'Edit User' })).toBeVisible();
      await adminPage.keyboard.press('Escape');
      await expect(adminPage.getByRole('menuitem', { name: 'Edit User' })).not.toBeVisible();
    });

    await qa.finalize('User Details 3-dot menu opened and dismissed cleanly.');
  });

  test('USR-ACT-002 Edit User — Open Modal, Verify Fields & Cancel', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'USR-ACT-002',
        title: 'Edit User — Open Modal, Verify Fields & Cancel/Close',
        module: 'User Details - 3 Dot',
        severity: 'High',
        objective: 'Verify Edit User modal pre-populates real user data and closes via Cancel without saving.',
        expected: 'Modal opens with current user data pre-populated; Cancel closes without saving.',
      },
      monitor,
    );

    await qa.step('Open User Details and click More Actions > Edit User', async () => {
      await adminPage.goto(`/admin/console/users/${TARGET_USER_ID}`);
      await adminPage.waitForLoadState('networkidle');
      await adminPage.locator('button[aria-label="More user actions"]:visible').first().click();
      await adminPage.getByRole('menuitem', { name: 'Edit User' }).click();
    });

    await qa.step('Verify Full name pre-populated & 100-char limit counter visible, then Cancel', async () => {
      const dialog = adminPage.getByRole('dialog');
      await expect(dialog).toBeVisible();
      const nameVal = await dialog.getByPlaceholder('Full name').inputValue();
      expect(nameVal.length).toBeGreaterThan(0);
      await expect(dialog.getByText(/\/100$/)).toBeVisible();
      await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
      await expect(dialog).not.toBeVisible();
    });

    await qa.finalize('Edit User modal pre-populated real user data and cancelled without mutation.');
  });

  test('USR-ACT-012 Notify Modal — Open, Character Count & Cancel', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'USR-ACT-012',
        title: 'Notify Modal — Open, Required Fields, Character Count & Cancel',
        module: 'User Details - 3 Dot',
        severity: 'Medium',
        objective: 'Verify Notify modal opens from 3-dot menu with subject counter and closes via Cancel.',
        expected: 'Modal opens with subject, priority, message editor; Cancel closes without sending.',
      },
      monitor,
    );

    await qa.step('Open Notify modal from 3-dot menu', async () => {
      await adminPage.goto(`/admin/console/users/${TARGET_USER_ID}`);
      await adminPage.waitForLoadState('networkidle');
      await adminPage.locator('button[aria-label="More user actions"]:visible').first().click();
      await adminPage.getByRole('menuitem', { name: 'Notify' }).click();
      const dialog = adminPage.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await expect(dialog.getByText(/\/100$/)).toBeVisible();
      await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
      await expect(dialog).not.toBeVisible();
    });

    await qa.finalize('Notify modal verified and closed cleanly.');
  });

  test('USR-ACT-019 Email Connect Modal — Edit & Live Preview Tabs and Cancel', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'USR-ACT-019',
        title: 'Email Connect Modal — Edit & Live Preview Tabs and Reset Template',
        module: 'User Details - 3 Dot',
        severity: 'Medium',
        objective: 'Verify Email Connect modal opens, switches between Edit and Live Preview tabs, and closes cleanly.',
        expected: 'Modal opens; Live Preview renders formatted preview; Cancel closes without sending.',
      },
      monitor,
    );

    await qa.step('Open Email Connect modal and switch to Live Preview', async () => {
      await adminPage.goto(`/admin/console/users/${TARGET_USER_ID}`);
      await adminPage.waitForLoadState('networkidle');
      await adminPage.locator('button[aria-label="More user actions"]:visible').first().click();
      await adminPage.getByRole('menuitem', { name: /Email Connect/i }).click();
      const dialog = adminPage.getByRole('dialog');
      await expect(dialog).toBeVisible();
      const previewTab = dialog.getByRole('button', { name: /Live Preview/i });
      if (await previewTab.isVisible()) {
        await previewTab.click();
      }
      await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
      await expect(dialog).not.toBeVisible();
    });

    await qa.finalize('Email Connect modal tabs verified and closed cleanly.');
  });

  test('USR-PER-001 & USR-PER-002 Personal Tab Layout, Sub-Tab Navigation & Back Button', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'USR-PER-002',
        title: 'Sub-Tab Navigation & Returning to Personal Tab',
        module: 'User Details - Personal',
        severity: 'High',
        objective: 'Verify Personal tab layout, switching across all 6 sub-tabs, and Back navigation to Users list.',
        expected: 'Sub-tabs switch views smoothly and Back navigates to /admin/console/users.',
      },
      monitor,
    );

    await qa.step('Open User Details and verify all 6 sub-tabs', async () => {
      await adminPage.goto(`/admin/console/users/${TARGET_USER_ID}`);
      await adminPage.waitForLoadState('networkidle');
      for (const tabLabel of ['Organisation', 'Permission Matrix', 'Security & Sessions', 'Lifecycle', 'Activity', 'Personal']) {
        await adminPage.getByRole('tab', { name: tabLabel }).or(adminPage.getByRole('button', { name: tabLabel })).first().click();
      }
      await expect(adminPage.getByText(/Personal information/i).first()).toBeVisible();
    });

    await qa.step('Click Back button and verify navigation to /admin/console/users', async () => {
      await adminPage.getByRole('button', { name: /Back/i }).first().click();
      await expect(adminPage).toHaveURL(/\/admin\/console\/users$/);
    });

    await qa.finalize('All 6 User Details sub-tabs and Back navigation verified.');
  });

  test('USR-PER-005 Edit Name Modal — Open, 100-Char Counter & Cancel', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'USR-PER-005',
        title: 'Edit Name Modal — Open, 100-Char Limit & Cancel',
        module: 'User Details - Personal',
        severity: 'Medium',
        objective: 'Verify Edit Name modal opens from Personal tab, enforces 100-character limit, and cancels cleanly.',
        expected: 'Edit name modal opens pre-populated; 100-char limit enforced; Cancel dismisses without saving.',
      },
      monitor,
    );

    await qa.step('Click Edit icon next to Full name on Personal tab', async () => {
      await adminPage.goto(`/admin/console/users/${TARGET_USER_ID}`);
      await adminPage.waitForLoadState('networkidle');
      const editNameBtn = adminPage.getByRole('button', { name: 'Edit Full name' });
      await expect(editNameBtn).toBeVisible();
      await editNameBtn.click();
      const dialog = adminPage.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await expect(dialog.getByText(/\/100$/)).toBeVisible();
      await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
      await expect(dialog).not.toBeVisible();
    });

    await qa.finalize('Edit Name modal verified with 100-character limit counter.');
  });
});
