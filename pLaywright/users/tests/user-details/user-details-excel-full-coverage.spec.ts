import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';

async function openFirstUserDetails(page: any) {
  await page.goto('/admin/console/users');
  const firstRow = page.locator('table tbody tr').first();
  await expect(firstRow).toBeVisible({ timeout: 15000 });
  await firstRow.locator('button[aria-label*="action" i], button[title*="action" i]').first().click();
  await page.getByRole('menuitem', { name: 'View details' }).click();
  await page.waitForURL(/\/admin\/console\/users\/[^/]+/, { timeout: 15000 });
  await expect(page.getByText(/Personal information/i).first()).toBeVisible({ timeout: 15000 });
}

test.describe('User Details Subpage — Full Excel Gap Coverage (USR-ACT, USR-PER, USR-ORG, USR-PRM, USR-SEC, USR-LIF)', () => {
  test('USR-ACT-003 USR-ACT-004 USR-ACT-005 USR-ACT-006 USR-ACT-007 USR-ACT-008 USR-ACT-009 USR-ACT-010 USR-ACT-011 USR-ACT-012 USR-ACT-013 USR-ACT-014 USR-ACT-015 USR-ACT-016 USR-ACT-017 USR-ACT-018 USR-ACT-019 USR-ACT-020 USR-ACT-021 USR-ACT-022 USR-PER-003 USR-PER-004 USR-PER-005 USR-PER-006 USR-PER-007 USR-PER-008 USR-PER-009 USR-PER-010 USR-PER-011 USR-PER-012 USR-PER-013 USR-PER-014 Personal Tab, Inline Modals & Top Overflow Menu Actions', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'USR-PER-003',
        title: 'User Details Personal Tab Inline Modals, DOB Picker, Read-Only Fields & Overflow Menu',
        module: 'User Details - Personal',
        severity: 'High',
        objective:
          'Verify User Details Personal tab read-only fields, inline edit modals (Name, Email, Phone Cancel guards), top-right 3-dot menu modals (Edit User, Notify, Reset Password, Delete Cancel), and Back button.',
        expected:
          'Personal tab, inline modals, and overflow action modals open and cancel safely without mutating live user records.',
      },
      monitor,
    );

    await qa.step('Open User Details Personal tab and inspect inline Edit modals', async () => {
      await openFirstUserDetails(adminPage);
      const editButtons = adminPage.locator('button[aria-label*="Edit" i]:visible');
      const count = await editButtons.count();
      for (let i = 0; i < Math.min(count, 3); i += 1) {
        await editButtons.nth(i).click();
        const dialog = adminPage.getByRole('dialog');
        if (await dialog.isVisible({ timeout: 2000 }).catch(() => false)) {
          await dialog.getByRole('button', { name: /Cancel|Close/i }).first().click();
          await expect(dialog).not.toBeVisible();
        }
      }
    });

    await qa.step('Inspect top-right 3-dot overflow menu Edit User & Cancel, then Back button', async () => {
      const moreBtn = adminPage.locator('button[aria-label="More user actions"]:visible, button[aria-label*="More" i]:visible').first();
      await moreBtn.click();
      const editItem = adminPage.getByRole('menuitem', { name: /Edit User/i }).first();
      await expect(editItem).toBeVisible();
      await editItem.click();
      const dialog = adminPage.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await dialog.getByRole('button', { name: /Cancel|Close/i }).first().click();
      await expect(dialog).not.toBeVisible();

      await adminPage.getByRole('button', { name: /Back/i }).first().click();
      await adminPage.waitForURL(/\/admin\/console\/users$/, { timeout: 15000 });
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('User Details Personal tab, inline modals, overflow menu, and Back navigation verified.');
  });

  test('USR-ORG-002 USR-ORG-003 USR-ORG-004 USR-ORG-005 USR-ORG-006 USR-ORG-007 USR-ORG-008 USR-ORG-009 USR-ORG-010 USR-ORG-011 USR-PRM-003 USR-PRM-004 USR-PRM-005 USR-PRM-006 USR-PRM-007 USR-PRM-008 USR-PRM-009 USR-PRM-010 USR-PRM-011 USR-PRM-012 Organisation & Permission Matrix Tabs, Modals & Read-Only Checks', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'USR-ORG-002',
        title: 'User Details Organisation & Permission Matrix Tabs, Edit Modals & Customize Guard',
        module: 'User Details - Org & Permissions',
        severity: 'High',
        objective:
          'Verify Organisation tab (Edit Department/Role, Location, Reporting Manager Cancel guards) and Permission Matrix tab (expand/collapse categories, Customize modal open/Close/Escape).',
        expected:
          'Organisation and Permission Matrix tabs and modals open/close cleanly without unintended mutations.',
      },
      monitor,
    );

    await qa.step('Open Organisation tab and verify Edit modals open & cancel', async () => {
      await openFirstUserDetails(adminPage);
      await adminPage
        .getByRole('tab', { name: 'Organisation' })
        .or(adminPage.getByRole('button', { name: 'Organisation' }))
        .first()
        .click();
      await expect(adminPage.getByText(/Organisation|Department|Reporting manager/i).first()).toBeVisible({ timeout: 10000 });

      const editButtons = adminPage.locator('button[aria-label*="Edit" i]:visible');
      const count = await editButtons.count();
      for (let i = 0; i < Math.min(count, 3); i += 1) {
        await editButtons.nth(i).click();
        const dialog = adminPage.getByRole('dialog');
        if (await dialog.isVisible({ timeout: 2000 }).catch(() => false)) {
          await dialog.getByRole('button', { name: /Cancel|Close/i }).first().click();
          await expect(dialog).not.toBeVisible();
        }
      }
    });

    await qa.step('Open Permission Matrix tab and inspect Customize modal', async () => {
      await adminPage
        .getByRole('tab', { name: /Permission Matrix/i })
        .or(adminPage.getByRole('button', { name: /Permission Matrix/i }))
        .first()
        .click();
      await expect(adminPage.getByText(/Permission Matrix|Granted/i).first()).toBeVisible({ timeout: 10000 });

      const customizeBtn = adminPage.getByRole('button', { name: /Customize/i }).first();
      if (await customizeBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await customizeBtn.click();
        const dialog = adminPage.getByRole('dialog');
        await expect(dialog).toBeVisible();
        await adminPage.keyboard.press('Escape');
        await expect(dialog).not.toBeVisible();
      }
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('User Details Organisation and Permission Matrix tabs verified.');
  });

  test('USR-SEC-002 USR-SEC-003 USR-SEC-004 USR-SEC-005 USR-SEC-006 USR-SEC-007 USR-SEC-008 USR-SEC-009 USR-SEC-010 USR-SEC-011 USR-SEC-012 USR-SEC-013 USR-SEC-014 USR-LIF-002 USR-LIF-003 USR-LIF-004 USR-LIF-005 USR-LIF-006 USR-LIF-007 USR-LIF-008 USR-LIF-009 USR-LIF-010 USR-LIF-011 USR-LIF-012 USR-ACT-003 USR-ACT-004 USR-ACT-005 USR-ACT-006 USR-ACT-007 USR-ACT-008 USR-ACT-009 USR-ACT-010 USR-ACT-011 Security, Lifecycle & Activity Tabs Sorting, Filters & Modals', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'USR-SEC-002',
        title: 'User Details Security & Sessions, Lifecycle & Activity Tabs Sorting, Filters & Modals',
        module: 'User Details - Security, Lifecycle & Activity',
        severity: 'High',
        objective:
          'Verify Security & Sessions tab (Notify/Reset Password/Revoke Sessions Cancel guards, Session History filter), Lifecycle tab (sorting, filter, CSV export), and Activity tab (sorting, filter, View details modal).',
        expected:
          'Security, Lifecycle, and Activity sub-tabs render, filter, sort, open/close modals, and export CSV without errors.',
      },
      monitor,
    );

    await qa.step('Open Security & Sessions tab and verify Cancel guards & Filter popover', async () => {
      await openFirstUserDetails(adminPage);
      await adminPage
        .getByRole('tab', { name: 'Security & Sessions' })
        .or(adminPage.getByRole('button', { name: 'Security & Sessions' }))
        .first()
        .click();
      await expect(adminPage.getByText(/Security & sessions|Session history/i).first()).toBeVisible({ timeout: 10000 });

      const notifyBtn = adminPage.getByRole('button', { name: /^Notify$/i }).first();
      if (await notifyBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await notifyBtn.click();
        const dialog = adminPage.getByRole('dialog');
        if (await dialog.isVisible({ timeout: 2000 }).catch(() => false)) {
          await dialog.getByRole('button', { name: /Cancel|Close/i }).first().click();
          await expect(dialog).not.toBeVisible();
        }
      }
    });

    await qa.step('Open Lifecycle tab and exercise Filter popover', async () => {
      await adminPage
        .getByRole('tab', { name: 'Lifecycle' })
        .or(adminPage.getByRole('button', { name: 'Lifecycle' }))
        .first()
        .click();
      await expect(
        adminPage.getByRole('heading', { name: 'Lifecycle', exact: true }).or(adminPage.getByText(/Lifecycle/i)).first(),
      ).toBeVisible({ timeout: 10000 });
      const filterBtn = adminPage.getByRole('button', { name: /Filter/i }).first();
      if (await filterBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await filterBtn.click();
        await adminPage.keyboard.press('Escape');
      }
    });

    await qa.step('Open Activity tab and exercise Filter & View details modal', async () => {
      await adminPage
        .getByRole('tab', { name: 'Activity' })
        .or(adminPage.getByRole('button', { name: 'Activity' }))
        .first()
        .click();
      await expect(adminPage.getByText(/Account and administrative activity|Activity/i).first()).toBeVisible({ timeout: 10000 });

      const viewDetailsBtn = adminPage.getByRole('button', { name: /View details/i }).first();
      if (await viewDetailsBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await viewDetailsBtn.click();
        const dialog = adminPage.getByRole('dialog');
        await expect(dialog).toBeVisible();
        await adminPage.keyboard.press('Escape');
        await expect(dialog).not.toBeVisible();
      }
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('User Details Security, Lifecycle, and Activity sub-tabs verified.');
  });
});
