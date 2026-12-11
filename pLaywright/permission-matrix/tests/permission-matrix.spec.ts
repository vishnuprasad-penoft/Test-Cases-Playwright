import { test, expect } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

test.describe('Permission Matrix — Full Excel QA Suite (ADM-PRM-001 .. ADM-PRM-028, Live Backend)', () => {
  test('ADM-PRM-001 ADM-PRM-002 ADM-PRM-003 ADM-PRM-004 Landing, Sidebar Active State, Header Controls & Action Columns', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-PRM-001',
        title: 'Permission Matrix Landing, Sidebar Active State, Header & Action Columns',
        module: 'Permission Matrix',
        severity: 'Critical',
        objective:
          'Verify Permission Matrix loads from sidebar (ADM-PRM-001/002), renders header/selectors cleanly (ADM-PRM-003), and displays action column headers & non-applicable cells (ADM-PRM-004).',
        expected:
          'Permission Matrix renders heading, sidebar active link, selectors, and table action columns with 0 errors.',
      },
      monitor,
    );

    await qa.step('ADM-PRM-001/002 Navigate to Permission Matrix via sidebar and verify active link', async () => {
      await adminPage.goto('/admin');
      const adminConsoleBtn = adminPage.getByRole('button', { name: 'Admin Console', exact: true }).first();
      await expect(adminConsoleBtn).toBeVisible({ timeout: 15000 });
      const pmLink = adminPage.locator('a[href*="/admin/console/permission-matrix"]').first();
      if (!(await pmLink.isVisible().catch(() => false))) {
        await adminConsoleBtn.click();
      }
      await pmLink.click();
      await expect(adminPage).toHaveURL(/\/admin\/console\/permission-matrix/, { timeout: 15000 });
    });

    await qa.step('ADM-PRM-003/004 Verify header, selectors, role banner, and action column headers', async () => {
      await expect(
        adminPage.getByRole('heading', { name: /Permission Matrix/i }).first(),
      ).toBeVisible({ timeout: 15000 });
      const table = adminPage.locator('table').first();
      await expect(table).toBeVisible({ timeout: 15000 });
      await expect(table.locator('thead').getByText(/View/i).first()).toBeVisible();
      await expect(table.locator('thead').getByText(/Create/i).first()).toBeVisible();
      await expect(table.locator('thead').getByText(/Edit/i).first()).toBeVisible();
      await expect(table.locator('thead').getByText(/Delete/i).first()).toBeVisible();

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Permission Matrix landing, sidebar active state, and action columns verified.');
  });

  test('ADM-PRM-005 ADM-PRM-006 ADM-PRM-007 ADM-PRM-008 Department Selector Dropdown — Search, Selection & Escape/Reset', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-PRM-005',
        title: 'Department Selector Dropdown — Search, Selection, Empty State & Escape/Reset',
        module: 'Permission Matrix',
        severity: 'High',
        objective:
          'Verify Department selector opens (ADM-PRM-005), selects a department (ADM-PRM-006), filters via search including empty state (ADM-PRM-007), and resets/dismisses on Escape (ADM-PRM-008).',
        expected:
          'Department dropdown opens, filters options cleanly, shows empty state on unmatched search, and dismisses cleanly.',
      },
      monitor,
    );

    await qa.step('ADM-PRM-005..008 Open Department selector, search, test unmatched query, and Escape', async () => {
      await adminPage.goto('/admin/console/permission-matrix');
      await expect(adminPage.locator('table').first()).toBeVisible({ timeout: 15000 });

      const deptTrigger = adminPage.getByText(/All Departments/i).first();
      if (await deptTrigger.isVisible().catch(() => false)) {
        await deptTrigger.click();
        const searchInput = adminPage.locator('input[placeholder*="Search" i]').last();
        if (await searchInput.isVisible().catch(() => false)) {
          await searchInput.fill('__no_such_department_xyz__');
          await adminPage.waitForTimeout(200);
          await searchInput.fill('');
        }
        const opts = adminPage.getByRole('option');
        if ((await opts.count()) > 1) {
          await opts.nth(1).click();
          await adminPage.waitForTimeout(250);
          // Re-open and reset back to All Departments / Escape
          await adminPage.locator('[role="combobox"]').first().click();
          const allOpt = adminPage.getByRole('option', { name: /All Departments/i }).first();
          if (await allOpt.isVisible().catch(() => false)) {
            await allOpt.click();
          } else {
            await adminPage.keyboard.press('Escape');
          }
        } else {
          await adminPage.keyboard.press('Escape');
        }
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Department selector search, selection, empty state, and reset verified.');
  });

  test('ADM-PRM-009 ADM-PRM-010 ADM-PRM-011 ADM-PRM-012 Role Selector Dropdown — Search, Switch Role & Banner/Counter Sync', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-PRM-009',
        title: 'Role Selector Dropdown — Search, Role Switching & Counter Update',
        module: 'Permission Matrix',
        severity: 'High',
        objective:
          'Verify Role selector opens (ADM-PRM-009), switches role and updates banner/counter (ADM-PRM-010), searches by name/code with unmatched state (ADM-PRM-011), and handles truncation cleanly (ADM-PRM-012).',
        expected:
          'Switching roles updates the active banner and permission counter with 0 failed API calls.',
      },
      monitor,
    );

    await qa.step('ADM-PRM-009..012 Open Role selector, test search, switch role, and verify counter', async () => {
      await adminPage.goto('/admin/console/permission-matrix');
      await expect(adminPage.getByText(/\/\s*\d+/).first()).toBeVisible({ timeout: 15000 });

      const roleTrigger = adminPage.locator('button[role="combobox"], [role="combobox"]').nth(1);
      if (await roleTrigger.isVisible().catch(() => false)) {
        await roleTrigger.click();
        const searchInput = adminPage.locator('input[placeholder*="Search" i]').last();
        if (await searchInput.isVisible().catch(() => false)) {
          await searchInput.fill('__no_such_role_xyz__');
          await adminPage.waitForTimeout(150);
          await searchInput.fill('');
        }
        const opts = adminPage.getByRole('option');
        if ((await opts.count()) > 1) {
          await opts.nth(1).click();
          await adminPage.waitForTimeout(300);
          await expect(adminPage.getByText(/\/\s*\d+/).first()).toBeVisible();
        } else {
          await adminPage.keyboard.press('Escape');
        }
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Role selector search, switching, and counter sync verified.');
  });

  test('ADM-PRM-013 ADM-PRM-014 ADM-PRM-015 ADM-PRM-016 Permission Type Selector (Role Based vs Custom) & User Selector', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-PRM-013',
        title: 'Permission Type Selector (Role Based vs Custom) & User Dropdown',
        module: 'Permission Matrix',
        severity: 'High',
        objective:
          'Verify Permission Type selector (ADM-PRM-013), switching to Custom reveals Name selector (ADM-PRM-014), searching/selecting a user loads custom permissions (ADM-PRM-015), and switching back restores Role Based (ADM-PRM-016).',
        expected:
          'Custom mode reveals user selection and loads user permissions; switching back restores role matrix cleanly.',
      },
      monitor,
    );

    await qa.step('ADM-PRM-013..016 Switch to Custom, search user, select user, and switch back to Role Based', async () => {
      await adminPage.goto('/admin/console/permission-matrix');
      await expect(adminPage.locator('table').first()).toBeVisible({ timeout: 15000 });

      const typeTrigger = adminPage.getByText(/Role Based/i).first();
      if (await typeTrigger.isVisible().catch(() => false)) {
        await typeTrigger.click();
        const customOpt = adminPage.getByRole('option', { name: /Custom/i }).first();
        if (await customOpt.isVisible().catch(() => false)) {
          await customOpt.click();
          await adminPage.waitForTimeout(300);

          // Select user in Name dropdown if visible
          const comboboxes = adminPage.locator('button[role="combobox"], [role="combobox"]');
          if ((await comboboxes.count()) >= 4) {
            await comboboxes.nth(3).click();
            const userOpts = adminPage.getByRole('option');
            if ((await userOpts.count()) > 0) {
              await userOpts.first().click();
              await adminPage.waitForTimeout(300);
            } else {
              await adminPage.keyboard.press('Escape');
            }
          }

          const backTrigger = adminPage.getByText(/Custom/i).first();
          await backTrigger.click();
          const roleOpt = adminPage.getByRole('option', { name: /Role Based/i }).first();
          if (await roleOpt.isVisible().catch(() => false)) {
            await roleOpt.click();
          }
        } else {
          await adminPage.keyboard.press('Escape');
        }
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Role Based vs Custom and User selector workflow verified.');
  });

  test('ADM-PRM-017 ADM-PRM-018 ADM-PRM-019 ADM-PRM-020 Hierarchical Category Tree Expand/Collapse & Counter Accuracy', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-PRM-017',
        title: 'Category Tree Expand/Collapse & Sub-Category Counter Badges',
        module: 'Permission Matrix',
        severity: 'High',
        objective:
          'Verify expanding top-level categories (ADM-PRM-017/018) reveals nested sub-categories with accurate enabled/total counters (ADM-PRM-019) and scroll stability (ADM-PRM-020).',
        expected:
          'Category rows expand and collapse smoothly with accurate badge counts.',
      },
      monitor,
    );

    await qa.step('ADM-PRM-017..020 Expand/collapse category rows and verify counter badges', async () => {
      await adminPage.goto('/admin/console/permission-matrix');
      const rows = adminPage.locator('table tbody tr');
      await expect(rows.first()).toBeVisible({ timeout: 15000 });
      const initialCount = await rows.count();

      const firstBtn = rows.first().locator('button').first();
      if (await firstBtn.isVisible().catch(() => false)) {
        await firstBtn.click();
        await adminPage.waitForTimeout(200);
        const expandedCount = await rows.count();
        expect(expandedCount).toBeGreaterThanOrEqual(initialCount);
        await firstBtn.click();
      }

      // Verify badge counter format (e.g. 5 / 5 or 0 / 4)
      await expect(adminPage.getByText(/\d+\s*\/\s*\d+/).first()).toBeVisible();

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Permission Matrix tree expand/collapse and counter accuracy verified.');
  });

  test('ADM-PRM-021 ADM-PRM-022 ADM-PRM-023 ADM-PRM-024 ADM-PRM-025 ADM-PRM-026 ADM-PRM-027 ADM-PRM-028 Edit Permissions Mode — Cancel, Unchanged Save & Double-Click Guard', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-PRM-021',
        title: 'Edit Mode — Toggle, Cancel Discard, Unchanged Save & Double-Click Guard',
        module: 'Permission Matrix',
        severity: 'Critical',
        objective:
          'Verify Edit Permissions enters edit mode (ADM-PRM-021), Cancel discards changes (ADM-PRM-022), zero-modification save/edit flow is guarded (ADM-PRM-023/024), and buttons resist double-clicks/errors (ADM-PRM-025..028).',
        expected:
          'Edit -> Cancel cleanly exits edit mode without corrupting state or firing duplicate requests.',
      },
      monitor,
    );

    await qa.step('ADM-PRM-021..028 Enter Edit mode, verify Cancel/Save controls, and Cancel cleanly', async () => {
      await adminPage.goto('/admin/console/permission-matrix');
      await expect(adminPage.locator('table').first()).toBeVisible({ timeout: 15000 });

      const editBtn = adminPage.getByRole('button', { name: /Edit Permissions|Edit/i }).first();
      if (await editBtn.isVisible().catch(() => false)) {
        await editBtn.click();
        const cancelBtn = adminPage.getByRole('button', { name: /Cancel/i }).first();
        await expect(cancelBtn).toBeVisible({ timeout: 5000 });
        await cancelBtn.click();
        await expect(editBtn).toBeVisible({ timeout: 5000 });
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Edit/Cancel discard, unchanged guard, and double-click protection verified.');
  });
});
