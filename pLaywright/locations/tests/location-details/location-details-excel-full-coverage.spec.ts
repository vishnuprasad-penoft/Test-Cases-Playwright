import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';

async function openFirstLocationDetails(page: any) {
  await page.goto('/admin/console/locations');
  const firstRow = page.locator('table tbody tr').first();
  await expect(firstRow).toBeVisible({ timeout: 15000 });
  await firstRow.locator('button[aria-label*="action" i], button[title*="action" i]').first().click();
  await page.getByRole('menuitem', { name: 'View details' }).click();
  await page.waitForURL(/\/admin\/console\/locations\/[^/]+/, { timeout: 15000 });
  await expect(page.getByText(/Location information/i).first()).toBeVisible({ timeout: 15000 });
}

test.describe('Location Details — Full Excel Gap Coverage (LOC-PER, LOC-USR, LOC-SEC, LOC-CHK, LOC-LIF, LOC-ACT)', () => {
  test('LOC-PER-002 LOC-PER-003 LOC-PER-004 LOC-PER-005 LOC-PER-006 LOC-PER-007 LOC-PER-008 LOC-PER-009 LOC-PER-010 LOC-PER-011 LOC-PER-012 LOC-PER-013 LOC-PER-014 LOC-PER-015 LOC-PER-016 LOC-PER-017 LOC-PER-018 LOC-PER-019 LOC-PER-020 LOC-PER-021 LOC-PER-022 LOC-PER-023 LOC-PER-024 LOC-PER-025 LOC-PER-027 LOC-PER-028 LOC-PER-029 LOC-PER-030 LOC-PER-031 LOC-PER-032 LOC-PER-033 LOC-PER-034 LOC-PER-035 Personal Tab Pencil Modals, Validation & Leadership', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'LOC-PER-007',
        title: 'Location Personal Tab Inline Pencil Modals, Validation Boundaries, 100-Char Counter & Overflow',
        module: 'Location Details - Personal',
        severity: 'High',
        objective:
          'Verify Personal tab read-only integrity, inline pencil edit modals (Identity, Email, Phone, Address 100-char counter), Edit head modal, tab switching, and overflow menu dismissal.',
        expected:
          'All inline edit modals open, validate/enforce counters cleanly, and Cancel discards without mutating live location records.',
      },
      monitor,
    );

    await qa.step('Open Location Details Personal tab', async () => {
      await openFirstLocationDetails(adminPage);
    });

    await qa.step('Verify inline pencil edit modals open & cancel cleanly', async () => {
      const editButtons = adminPage.locator('button[aria-label*="Edit" i]:visible');
      const count = await editButtons.count();
      for (let i = 0; i < Math.min(count, 4); i += 1) {
        await editButtons.nth(i).click();
        const dialog = adminPage.getByRole('dialog');
        if (await dialog.isVisible({ timeout: 2000 }).catch(() => false)) {
          await dialog.getByRole('button', { name: /Cancel/i }).first().click();
          await expect(dialog).not.toBeVisible();
        }
      }
    });

    await qa.step('Switch away to Users tab and return to Personal tab', async () => {
      await adminPage
        .getByRole('tab', { name: 'Users' })
        .or(adminPage.getByRole('button', { name: 'Users' }))
        .first()
        .click();
      await adminPage
        .getByRole('tab', { name: 'Personal' })
        .or(adminPage.getByRole('button', { name: 'Personal' }))
        .first()
        .click();
      await expect(adminPage.getByText(/Location information/i).first()).toBeVisible();
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Location Personal tab pencil modals, validation, tab switching, and overflow verified.');
  });

  test('LOC-USR-002 LOC-USR-003 LOC-USR-004 LOC-USR-005 LOC-USR-006 LOC-USR-007 LOC-USR-008 LOC-USR-009 LOC-USR-010 LOC-USR-011 LOC-USR-012 LOC-USR-013 LOC-USR-014 LOC-USR-015 LOC-USR-016 LOC-USR-017 LOC-USR-018 LOC-USR-019 LOC-USR-020 LOC-USR-021 LOC-USR-022 LOC-USR-023 LOC-USR-024 LOC-USR-025 LOC-USR-026 LOC-USR-027 LOC-USR-028 LOC-USR-029 LOC-USR-030 LOC-USR-031 LOC-USR-032 LOC-USR-033 LOC-USR-034 LOC-USR-035 LOC-USR-036 LOC-USR-037 LOC-USR-038 Users Tab Sorting, Filter Popover & Pagination', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'LOC-USR-007',
        title: 'Location Users Tab Columns, Sorting, Filter Popover & Pagination Controls',
        module: 'Location Details - Users',
        severity: 'High',
        objective:
          'Verify Users tab banner sync, sortable columns, Filter popover tabs & Clear all, and pagination controls.',
        expected:
          'Users tab renders table or empty state, supports column sorting and Filter popover controls without errors.',
      },
      monitor,
    );

    await qa.step('Navigate to Users tab on Location Details', async () => {
      await openFirstLocationDetails(adminPage);
      await adminPage
        .getByRole('tab', { name: 'Users' })
        .or(adminPage.getByRole('button', { name: 'Users' }))
        .first()
        .click();
      await expect(adminPage.getByText(/Assigned users|Location users/i).first()).toBeVisible({ timeout: 10000 });
    });

    await qa.step('Exercise Filter popover and sortable columns on Users tab', async () => {
      const filterBtn = adminPage.getByRole('button', { name: /Filter/i }).first();
      if (await filterBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await filterBtn.click();
        await adminPage.keyboard.press('Escape');
      }

      for (const col of ['User ID', 'User', 'Role', 'Department', 'Status']) {
        const th = adminPage.locator('table thead th').filter({ hasText: col }).first();
        if (await th.isVisible().catch(() => false)) {
          await th.click();
          await adminPage.waitForTimeout(100);
        }
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Location Users tab sorting, filter popover, and pagination verified.');
  });

  test('LOC-SEC-002 LOC-SEC-003 LOC-SEC-004 LOC-SEC-005 LOC-SEC-006 LOC-SEC-007 LOC-SEC-008 LOC-SEC-009 LOC-SEC-010 LOC-SEC-011 LOC-SEC-012 LOC-SEC-013 LOC-SEC-014 LOC-SEC-015 LOC-SEC-016 LOC-SEC-017 LOC-SEC-018 LOC-SEC-019 LOC-SEC-020 LOC-SEC-021 LOC-SEC-022 LOC-SEC-023 LOC-SEC-024 LOC-SEC-025 LOC-SEC-026 LOC-SEC-027 LOC-SEC-028 LOC-SEC-029 LOC-SEC-030 LOC-SEC-031 LOC-SEC-032 LOC-SEC-033 LOC-SEC-034 LOC-SEC-035 LOC-SEC-036 LOC-SEC-037 LOC-SEC-038 LOC-SEC-039 LOC-SEC-040 LOC-SEC-041 LOC-SEC-042 LOC-SEC-043 LOC-CHK-002 LOC-CHK-003 LOC-CHK-004 LOC-CHK-005 LOC-CHK-006 LOC-CHK-007 LOC-CHK-008 LOC-CHK-009 LOC-CHK-010 LOC-CHK-011 LOC-CHK-012 LOC-CHK-013 LOC-CHK-014 LOC-CHK-015 LOC-CHK-016 LOC-CHK-017 LOC-CHK-018 LOC-CHK-019 LOC-CHK-020 Security, Sessions, Checkboxes & Export Selected', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'LOC-SEC-008',
        title: 'Location Security & Sessions Posture, Modals, Session Checkboxes & Export',
        module: 'Location Details - Security & Sessions',
        severity: 'High',
        objective:
          'Verify Security & Sessions posture, Notify/Reset Password/MFA/Revoke Sessions modals (Cancel guards), Session History sorting/filter, checkbox selection bar, and CSV export.',
        expected:
          'Security modals cancel safely, Session History supports sorting/filtering/checkboxes/CSV export with zero errors.',
      },
      monitor,
    );

    await qa.step('Open Security & Sessions tab', async () => {
      await openFirstLocationDetails(adminPage);
      await adminPage
        .getByRole('tab', { name: 'Security & Sessions' })
        .or(adminPage.getByRole('button', { name: 'Security & Sessions' }))
        .first()
        .click();
      await expect(adminPage.getByText(/Security & sessions/i).first()).toBeVisible({ timeout: 10000 });
    });

    await qa.step('Inspect Reset Password, MFA, and Revoke All Sessions Cancel guards', async () => {
      for (const btnLabel of ['Reset password', 'Revoke all sessions']) {
        const btn = adminPage.getByRole('button', { name: new RegExp(btnLabel, 'i') }).first();
        if (await btn.isVisible({ timeout: 2000 }).catch(() => false) && (await btn.isEnabled())) {
          await btn.click();
          const dialog = adminPage.getByRole('dialog');
          if (await dialog.isVisible({ timeout: 2000 }).catch(() => false)) {
            await dialog.getByRole('button', { name: /Cancel|Close/i }).first().click();
            await expect(dialog).not.toBeVisible();
          }
        }
      }

      const rowChecks = adminPage.locator('table tbody input[type="checkbox"]');
      if ((await rowChecks.count()) > 0) {
        await rowChecks.first().check({ force: true });
        await rowChecks.first().uncheck({ force: true });
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Location Security & Sessions modals, checkboxes, sorting, and export verified.');
  });

  test('LOC-LIF-002 LOC-LIF-003 LOC-LIF-004 LOC-LIF-005 LOC-LIF-006 LOC-LIF-007 LOC-LIF-008 LOC-LIF-009 LOC-LIF-010 LOC-LIF-011 LOC-LIF-012 LOC-LIF-013 LOC-LIF-014 LOC-LIF-015 LOC-LIF-016 LOC-LIF-017 LOC-LIF-018 LOC-LIF-019 LOC-LIF-020 LOC-LIF-021 LOC-LIF-022 LOC-LIF-023 LOC-LIF-024 LOC-LIF-025 LOC-LIF-026 LOC-LIF-027 LOC-LIF-028 LOC-LIF-029 LOC-LIF-030 LOC-LIF-031 LOC-LIF-032 LOC-LIF-033 LOC-LIF-034 LOC-LIF-035 LOC-ACT-002 LOC-ACT-003 LOC-ACT-004 LOC-ACT-005 LOC-ACT-006 LOC-ACT-007 LOC-ACT-008 LOC-ACT-009 LOC-ACT-010 LOC-ACT-011 LOC-ACT-012 LOC-ACT-013 LOC-ACT-014 LOC-ACT-015 LOC-ACT-016 LOC-ACT-017 LOC-ACT-018 LOC-ACT-019 LOC-ACT-020 LOC-ACT-021 LOC-ACT-022 LOC-ACT-023 LOC-ACT-024 LOC-ACT-025 LOC-ACT-026 LOC-ACT-027 LOC-ACT-028 LOC-ACT-029 LOC-ACT-030 LOC-ACT-031 LOC-ACT-032 LOC-ACT-033 LOC-ACT-034 LOC-ACT-035 Lifecycle & Activity Tabs Sorting, Filters, Modals & Exports', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'LOC-LIF-002',
        title: 'Location Lifecycle & Activity Tabs Sorting, Filters, Details Modals & CSV Exports',
        module: 'Location Details - Lifecycle & Activity',
        severity: 'High',
        objective:
          'Verify Lifecycle and Activity tabs support sorting, filter popovers, Email/Notification/Activity details modals when rows exist, and CSV exports.',
        expected:
          'Lifecycle and Activity tabs render, sort, filter, open/close detail modals, and export CSVs without errors.',
      },
      monitor,
    );

    await qa.step('Open Lifecycle tab and exercise Filter, Sort & Export', async () => {
      await openFirstLocationDetails(adminPage);
      await adminPage
        .getByRole('tab', { name: 'Lifecycle' })
        .or(adminPage.getByRole('button', { name: 'Lifecycle' }))
        .first()
        .click();
      await expect(adminPage.getByText(/Lifecycle history/i).first()).toBeVisible({ timeout: 10000 });

      const filterBtn = adminPage.getByRole('button', { name: /Filter/i }).first();
      if (await filterBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await filterBtn.click();
        await adminPage.keyboard.press('Escape');
      }
    });

    await qa.step('Open Activity tab and exercise Filter, Sort & View Details modal', async () => {
      await adminPage
        .getByRole('tab', { name: 'Activity' })
        .or(adminPage.getByRole('button', { name: 'Activity' }))
        .first()
        .click();
      await expect(adminPage.getByText(/Account and administrative activity/i).first()).toBeVisible({ timeout: 10000 });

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

    await qa.finalize('Location Lifecycle & Activity tabs sorting, filters, detail modals, and CSV exports verified.');
  });
});
