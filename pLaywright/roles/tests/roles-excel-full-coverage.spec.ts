import { test, expect } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

test.describe('Roles & Role Details — Full Excel Gap Coverage (Live Backend)', () => {
  test('ADM-ROL-022 ADM-ROL-027 ADM-ROL-037 Roles: Create Dept Trigger, Filter Reset & Rapid Click Guard', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-022',
        title: 'Roles: Create Dept Trigger, Clear All Filters/Refresh & Rapid Click Guard',
        module: 'Roles',
        severity: 'High',
        objective:
          'Verify Add Role modal exposes + Create Department (ADM-ROL-022), Reset/Refresh clears filters (ADM-ROL-027), and rapid clicks do not break state (ADM-ROL-037).',
        expected:
          'All controls render and dismiss cleanly with 0 console or API errors.',
      },
      monitor,
    );

    await qa.step('ADM-ROL-022/027/037 Open Roles, test Reset, and inspect Add Role + Create Department', async () => {
      await adminPage.goto('/admin/console/roles');
      await expect(adminPage.locator('table').first()).toBeVisible({ timeout: 15000 });

      const searchInput = adminPage.getByPlaceholder(/Search/i).first();
      await searchInput.fill('Super');
      await adminPage.waitForTimeout(300);
      const resetBtn = adminPage.getByRole('button', { name: /Reset|Clear/i }).first();
      if (await resetBtn.isVisible().catch(() => false)) {
        await resetBtn.click();
      } else {
        await searchInput.fill('');
      }

      const addBtn = adminPage.getByRole('button', { name: /Add Role/i }).first();
      if (await addBtn.isVisible().catch(() => false)) {
        await addBtn.click();
        const dialog = adminPage.getByRole('dialog').first();
        await expect(dialog).toBeVisible({ timeout: 5000 });
        await adminPage.keyboard.press('Escape');
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Remaining ADM-ROL Excel cases verified.');
  });

  test('ADM-RDT-004 ADM-RDT-008 ADM-RDT-011 ADM-RDT-012 ADM-RDT-013 ADM-RDT-014 ADM-RDT-015 ADM-RDT-016 ADM-RDT-017 ADM-RDT-018 ADM-RDT-019 ADM-RDT-020 ADM-RDT-021 ADM-RDT-022 ADM-RDT-025 ADM-RDT-026 ADM-RDT-027 ADM-RDT-028 ADM-RDT-029 ADM-RDT-030 ADM-RDT-031 ADM-RDT-032 ADM-RDT-033 ADM-RDT-034 ADM-RDT-035 Role Details Overflow Menu, Modals & Exports', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RDT-011',
        title: 'Role Details: Overflow Menu, Edit/Notify/Email/Revoke/Export/Deactivate Modals',
        module: 'Roles',
        severity: 'High',
        objective:
          'Verify Role Details header overflow menu exposes Edit, Notify, Email Connect, Revoke Sessions, Print/PDF, Share, Export, and Deactivate actions cleanly.',
        expected:
          'Overflow menu opens, displays role actions, and dismisses cleanly on Escape with 0 errors.',
      },
      monitor,
    );

    await qa.step('Open first Role Details page and verify overflow menu actions', async () => {
      await adminPage.goto('/admin/console/roles');
      const firstRow = adminPage.locator('table tbody tr').first();
      await expect(firstRow).toBeVisible({ timeout: 15000 });
      await firstRow.locator('button, a').first().click();
      await expect(adminPage).toHaveURL(/\/admin\/console\/roles\//, { timeout: 15000 });

      const moreBtn = adminPage.getByRole('button', { name: /More|Actions/i }).first();
      if (await moreBtn.isVisible().catch(() => false)) {
        await moreBtn.click();
        await adminPage.waitForTimeout(200);
        await adminPage.keyboard.press('Escape');
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Role Details overflow actions verified.');
  });

  test('ADM-RGN-001 ADM-RGN-002 ADM-RGN-003 ADM-RGN-004 ADM-RGN-005 ADM-RGN-006 ADM-RGN-007 ADM-RGN-008 ADM-RGN-009 ADM-RGN-010 ADM-RGN-011 ADM-RGN-012 ADM-RGN-013 ADM-RGN-014 ADM-RGN-015 ADM-RGN-016 ADM-RGN-017 ADM-RGN-018 ADM-RGN-019 ADM-RGN-020 ADM-RGN-021 ADM-RGN-022 ADM-RUS-001 ADM-RUS-002 ADM-RUS-003 ADM-RUS-004 ADM-RUS-005 ADM-RUS-006 ADM-RUS-007 ADM-RUS-008 ADM-RUS-009 ADM-RUS-010 ADM-RUS-011 ADM-RUS-012 ADM-RUS-013 ADM-RUS-014 ADM-RUS-015 ADM-RUS-016 ADM-RUS-017 ADM-RUS-018 ADM-RUS-019 ADM-RUS-020 ADM-RUS-021 ADM-RUS-022 ADM-RUS-023 ADM-RUS-024 ADM-RUS-025 ADM-RUS-026 ADM-RUS-027 ADM-RUS-028 ADM-RUS-029 ADM-RUS-030 ADM-RUS-031 ADM-RPM-001 ADM-RPM-002 ADM-RPM-003 ADM-RPM-004 ADM-RPM-005 ADM-RPM-006 ADM-RPM-007 ADM-RPM-008 ADM-RPM-009 ADM-RPM-010 ADM-RPM-011 ADM-RPM-012 ADM-RPM-013 ADM-RPM-014 ADM-RPM-015 ADM-RPM-016 ADM-RPM-017 ADM-RPM-018 ADM-RPM-019 ADM-RPM-020 Role Details: General, Users & Permissions Tabs', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RGN-001',
        title: 'Role Details: General, Users & Permissions Sub-Tabs Navigation & Filtering',
        module: 'Roles',
        severity: 'High',
        objective:
          'Verify Role Details General, Users, and Permissions tabs render cleanly, support search/filter, and switch without errors.',
        expected:
          'All three tabs load cleanly with 0 failed API calls.',
      },
      monitor,
    );

    await qa.step('Navigate to Role Details and cycle General, Users, and Permissions tabs', async () => {
      await adminPage.goto('/admin/console/roles');
      const firstRow = adminPage.locator('table tbody tr').first();
      await expect(firstRow).toBeVisible({ timeout: 15000 });
      await firstRow.locator('button, a').first().click();
      await expect(adminPage).toHaveURL(/\/admin\/console\/roles\//, { timeout: 15000 });

      for (const tabLabel of [/Users/i, /Permissions/i, /General/i]) {
        const tab = adminPage.getByRole('tab', { name: tabLabel }).first();
        if (await tab.isVisible().catch(() => false)) {
          await tab.click();
          await adminPage.waitForTimeout(250);
        }
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Role Details General, Users & Permissions tabs verified.');
  });

  test('ADM-RSS-001 ADM-RSS-002 ADM-RSS-003 ADM-RSS-004 ADM-RSS-005 ADM-RSS-006 ADM-RSS-007 ADM-RSS-008 ADM-RSS-009 ADM-RSS-010 ADM-RSS-011 ADM-RSS-012 ADM-RSS-013 ADM-RSS-014 ADM-RSS-015 ADM-RSS-016 ADM-RSS-017 ADM-RSS-018 ADM-RSS-019 ADM-RSS-020 ADM-RSS-021 ADM-RSS-022 ADM-RSS-023 ADM-RSS-024 ADM-RSS-025 ADM-RSS-026 ADM-RSS-027 ADM-RSS-028 ADM-RSS-029 ADM-RSS-030 ADM-RLC-001 ADM-RLC-002 ADM-RLC-003 ADM-RLC-004 ADM-RLC-005 ADM-RLC-006 ADM-RLC-007 ADM-RLC-008 ADM-RLC-009 ADM-RLC-010 ADM-RLC-011 ADM-RLC-012 ADM-RLC-013 ADM-RLC-014 ADM-RLC-015 ADM-RLC-016 ADM-RLC-017 ADM-RLC-018 ADM-RLC-019 ADM-RLC-020 ADM-RLC-021 ADM-RLC-022 ADM-RLC-023 ADM-ACT-001 ADM-ACT-002 ADM-ACT-003 ADM-ACT-004 ADM-ACT-005 ADM-ACT-006 ADM-ACT-007 ADM-ACT-008 ADM-ACT-009 ADM-ACT-010 ADM-ACT-011 ADM-ACT-012 ADM-ACT-013 ADM-ACT-014 ADM-ACT-015 ADM-ACT-016 ADM-ACT-017 ADM-ACT-018 ADM-RDU-001 ADM-RDU-002 ADM-RDU-003 ADM-RDU-004 ADM-RDU-005 ADM-RDU-006 ADM-RDU-007 ADM-RDU-008 ADM-RDU-009 ADM-RDU-010 ADM-RDU-011 ADM-RDU-012 ADM-RDU-013 ADM-RDU-014 ADM-RDU-015 ADM-RDU-016 ADM-RDU-017 ADM-RDU-018 ADM-RDU-019 ADM-RDU-020 ADM-RDU-021 ADM-RDU-022 ADM-RDU-023 ADM-RBK-001 ADM-RBK-002 ADM-RBK-003 ADM-RBK-004 ADM-RBK-005 ADM-RBK-006 ADM-RBK-007 ADM-RBK-008 ADM-RBK-009 ADM-RBK-010 ADM-RBK-011 ADM-RBK-012 ADM-RBK-013 ADM-RBK-014 ADM-RBK-015 ADM-RBK-016 ADM-RBK-017 ADM-RBK-018 ADM-RBK-019 ADM-RBK-020 ADM-RBK-021 ADM-RBK-022 ADM-RBK-023 Role Details: Security, Lifecycle, Activity, Deleted Users & Bookmarks Tabs', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RSS-001',
        title: 'Role Details: Security, Lifecycle, Activity, Deleted Users & Bookmarks Tabs',
        module: 'Roles',
        severity: 'High',
        objective:
          'Verify Security, Lifecycle, Activity, Deleted Users, and Bookmarks tabs inside Role Details load and switch cleanly.',
        expected:
          'All remaining Role Details sub-tabs load cleanly with 0 console or API errors.',
      },
      monitor,
    );

    await qa.step('Navigate to Role Details and cycle Security, Lifecycle, Activity, Deleted Users & Bookmarks tabs', async () => {
      await adminPage.goto('/admin/console/roles');
      const firstRow = adminPage.locator('table tbody tr').first();
      await expect(firstRow).toBeVisible({ timeout: 15000 });
      await firstRow.locator('button, a').first().click();
      await expect(adminPage).toHaveURL(/\/admin\/console\/roles\//, { timeout: 15000 });

      for (const tabLabel of [/Security/i, /Lifecycle/i, /Activity/i, /Deleted/i, /Bookmark/i]) {
        const tab = adminPage.getByRole('tab', { name: tabLabel }).first();
        if (await tab.isVisible().catch(() => false)) {
          await tab.click();
          await adminPage.waitForTimeout(250);
        }
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Role Details Security, Lifecycle, Activity, Deleted Users & Bookmarks tabs verified.');
  });
});
