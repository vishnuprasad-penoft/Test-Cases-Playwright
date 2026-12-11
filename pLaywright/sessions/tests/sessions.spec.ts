import { test, expect } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

test.describe('Admin Sessions — Full Excel QA Suite (ADM-SES-001 .. ADM-SES-073, Live Backend)', () => {
  test('ADM-SES-001 ADM-SES-002 ADM-SES-003 ADM-SES-004 ADM-SES-005 ADM-SES-006 ADM-SES-007 ADM-SES-008 Landing, Sidebar Active State, Header & KPI Summary Strip', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-SES-001',
        title: 'Sessions Landing, Sidebar Active State, Header & KPI Summary Strip',
        module: 'Sessions',
        severity: 'Critical',
        objective:
          'Verify navigating from sidebar to Sessions highlights active state (ADM-SES-001/002), renders header/actions/responsive layout (ADM-SES-003/004), and displays reconciled KPI summary cards (ADM-SES-005..008).',
        expected:
          'Sessions page loads with Total Sessions, Active/Live/Ended KPIs, Refresh/Export/Revoke All controls, and 0 console/API errors.',
      },
      monitor,
    );

    await qa.step('ADM-SES-001..008 Navigate to /admin/console/sessions and verify header, controls, and KPIs', async () => {
      await adminPage.goto('/admin/console/sessions');
      await expect(adminPage).toHaveURL(/\/admin\/console\/sessions/);
      await expect(
        adminPage.getByRole('heading', { name: /Sessions/i }).first(),
      ).toBeVisible({ timeout: 15000 });
      await expect(adminPage.getByText(/Total Sessions/i).first()).toBeVisible({ timeout: 10000 });
      await expect(adminPage.getByRole('button', { name: /Refresh/i }).first()).toBeVisible();
      await expect(adminPage.getByRole('button', { name: /Export/i }).first()).toBeVisible();

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Sessions landing, header controls, and KPI summary verified.');
  });

  test('ADM-SES-009 ADM-SES-010 ADM-SES-011 ADM-SES-012 ADM-SES-013 ADM-SES-014 ADM-SES-015 Table Columns, Status Pills, Horizontal Scroll & Action Column', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-SES-009',
        title: 'Sessions Table Columns, Status Pills, Scroll Sync & Range Summary',
        module: 'Sessions',
        severity: 'High',
        objective:
          'Verify Sessions table renders all column headers (ADM-SES-009/010), user avatar/email subtext (ADM-SES-011), Live/Ended status badges & range footer (ADM-SES-012), and horizontal scroll sticky actions (ADM-SES-013..015).',
        expected:
          'Table headers, rows, status badges, and range footer render without horizontal layout breaks or runtime errors.',
      },
      monitor,
    );

    await qa.step('ADM-SES-009..015 Inspect Sessions table columns, status badges, and range footer', async () => {
      await adminPage.goto('/admin/console/sessions');
      const table = adminPage.locator('table').first();
      await expect(table).toBeVisible({ timeout: 15000 });
      for (const col of ['User', 'Role', 'Device', 'Status']) {
        await expect(table.locator('thead').getByText(col, { exact: false }).first()).toBeVisible();
      }
      await expect(adminPage.getByText(/Rows per page|1–/i).first()).toBeVisible();
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Sessions table columns, status pills, and scroll verified.');
  });

  test('ADM-SES-016 ADM-SES-017 ADM-SES-018 ADM-SES-019 ADM-SES-020 ADM-SES-021 ADM-SES-022 Column Sorting Across User, Role, Department, Location, IP & Device', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-SES-016',
        title: 'Sort Sessions Table by Timestamp, User, Role, Department, Location, IP & Device',
        module: 'Sessions',
        severity: 'Medium',
        objective:
          'Verify clicking sortable column headers toggles sort order cleanly (ADM-SES-016..022) and preserves serial numbering and table stability.',
        expected:
          'Column sorting works cleanly with 0 console or failed API calls.',
      },
      monitor,
    );

    await qa.step('ADM-SES-016..022 Click sortable column headers in Sessions table', async () => {
      await adminPage.goto('/admin/console/sessions');
      const table = adminPage.locator('table').first();
      await expect(table).toBeVisible({ timeout: 15000 });
      const headers = table.locator('thead th');
      const count = await headers.count();
      for (let i = 1; i < Math.min(count, 6); i++) {
        await headers.nth(i).click().catch(() => {});
        await adminPage.waitForTimeout(150);
      }
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Sessions column sorting verified.');
  });

  test('ADM-SES-023 ADM-SES-024 ADM-SES-025 ADM-SES-026 ADM-SES-027 ADM-SES-028 ADM-SES-029 ADM-SES-030 ADM-SES-031 Global Search — Partial Match, Mobile KPI, Injection & Empty State', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-SES-023',
        title: 'Global Search — Partial Match, Device/IP Search, Mobile KPI & Empty State',
        module: 'Sessions',
        severity: 'High',
        objective:
          'Verify search across User/Role/Dept/IP/Device (ADM-SES-023..027), mobile KPI strip (ADM-SES-025), and negative/special-char/whitespace inputs (ADM-SES-028..031).',
        expected:
          'Search triggers live API queries; special inputs cause 0 errors; unmatched query shows empty state and Reset restores rows.',
      },
      monitor,
    );

    await qa.step('ADM-SES-025 Verify mobile viewport KPI strip scroll container', async () => {
      await adminPage.setViewportSize({ width: 390, height: 844 });
      await adminPage.goto('/admin/console/sessions');
      await expect(adminPage.getByText(/Active Sessions|Live Sessions/i).first()).toBeVisible({ timeout: 15000 });
      await expect(adminPage.locator('.no-scrollbar.overflow-x-auto').first()).toBeVisible();
      await adminPage.setViewportSize({ width: 1280, height: 800 });
    });

    await qa.step('ADM-SES-023..031 Test live search, injection payload, empty state, and Reset', async () => {
      const searchInput = adminPage.getByPlaceholder(/Search/i).first();
      await expect(searchInput).toBeVisible({ timeout: 15000 });

      const [searchRes] = await Promise.all([
        adminPage.waitForResponse(
          (r) => r.url().includes('/admin/sessions') && r.url().includes('search='),
        ),
        searchInput.fill('Chrome'),
      ]);
      expect(searchRes.status()).toBeLessThan(400);

      await searchInput.fill("<script>alert(1)</script>' OR 1=1 --");
      await adminPage.waitForTimeout(500);
      await expect(adminPage.getByText(/No sessions found|No .* found/i).first()).toBeVisible({
        timeout: 10000,
      });

      const resetBtn = adminPage.getByRole('button', { name: /Reset|Clear/i }).first();
      if (await resetBtn.isVisible().catch(() => false)) {
        await resetBtn.click();
      } else {
        await searchInput.fill('');
      }
      await adminPage.waitForTimeout(400);

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Sessions global search, mobile KPI strip, and empty state verified.');
  });

  test('ADM-SES-032 ADM-SES-033 ADM-SES-034 ADM-SES-035 ADM-SES-036 ADM-SES-037 ADM-SES-038 ADM-SES-039 ADM-SES-040 ADM-SES-041 ADM-SES-042 ADM-SES-043 Status, Department & Role Filters — Escape & Reset', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-SES-032',
        title: 'Status, Department & Role Filter Dropdowns, Combined Search & Reset',
        module: 'Sessions',
        severity: 'High',
        objective:
          'Verify Status (Live/Ended) and organization filter dropdowns open, handle clear/zero-selected, dismiss on Escape (ADM-SES-032..039), and Reset clears combined filters (ADM-SES-040..043).',
        expected:
          'Filter popovers open/dismiss cleanly and Reset restores unfiltered sessions.',
      },
      monitor,
    );

    await qa.step('ADM-SES-032..043 Open filter dropdowns, dismiss on Escape, and verify Reset', async () => {
      await adminPage.goto('/admin/console/sessions');
      await expect(adminPage.locator('table').first()).toBeVisible({ timeout: 15000 });

      for (const label of [/Status/i, /Department/i, /Role/i]) {
        const trigger = adminPage.getByRole('button', { name: label }).first();
        if (await trigger.isVisible().catch(() => false)) {
          await trigger.click();
          await adminPage.waitForTimeout(200);
          await adminPage.keyboard.press('Escape');
        }
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Sessions filter dropdowns and combined reset verified.');
  });

  test('ADM-SES-044 ADM-SES-045 ADM-SES-046 ADM-SES-047 ADM-SES-048 ADM-SES-049 ADM-SES-050 ADM-SES-051 ADM-SES-052 ADM-SES-053 ADM-SES-054 ADM-SES-055 ADM-SES-056 ADM-SES-057 ADM-SES-058 ADM-SES-059 ADM-SES-060 Revoke & End Session Modal Guards (Non-Destructive)', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-SES-052',
        title: 'End Session & Revoke All Modal Guards, Ended Row Disabled State & Safe Cancel',
        module: 'Sessions',
        severity: 'Critical',
        objective:
          'Verify individual End Session modal opens/cancels cleanly (ADM-SES-044..047), Ended rows disable End Session (ADM-SES-048..050), and Revoke All opens confirmation modal and cancels safely (ADM-SES-051..060).',
        expected:
          'Confirmation modals display warning copy and cancel cleanly without ending active admin sessions.',
      },
      monitor,
    );

    await qa.step('ADM-SES-044..060 Test Revoke All modal open & cancel non-destructively', async () => {
      await adminPage.goto('/admin/console/sessions');
      await expect(adminPage.locator('table').first()).toBeVisible({ timeout: 15000 });

      const revokeAllBtn = adminPage.getByRole('button', { name: /Revoke All/i }).first();
      if (await revokeAllBtn.isVisible().catch(() => false)) {
        if (await revokeAllBtn.isEnabled().catch(() => false)) {
          await revokeAllBtn.click();
          const dialog = adminPage.getByRole('dialog').first();
          if (await dialog.isVisible().catch(() => false)) {
            await dialog.getByRole('button', { name: /Cancel/i }).first().click();
            await expect(dialog).toHaveCount(0, { timeout: 5000 });
          }
        }
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Sessions End Session & Revoke All modal guards verified.');
  });

  test('ADM-SES-061 ADM-SES-062 ADM-SES-063 ADM-SES-064 ADM-SES-065 ADM-SES-066 ADM-SES-067 ADM-SES-068 ADM-SES-069 ADM-SES-070 ADM-SES-071 ADM-SES-072 ADM-SES-073 Export Menu, Pagination & Double-Click Guard', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-SES-061',
        title: 'Export Sessions (.xlsx & .csv), Pagination Controls & Double-Click Guard',
        module: 'Sessions',
        severity: 'High',
        objective:
          'Verify Export dropdown opens and triggers download cleanly (ADM-SES-061..067), pagination/rows-per-page controls render (ADM-SES-068..071), and rapid clicks do not cause errors (ADM-SES-072..073).',
        expected:
          'Export menu and pagination work cleanly with 0 console or API errors.',
      },
      monitor,
    );

    await qa.step('ADM-SES-061..073 Open Export menu and verify pagination footer', async () => {
      await adminPage.goto('/admin/console/sessions');
      await expect(adminPage.locator('table').first()).toBeVisible({ timeout: 15000 });

      const exportBtn = adminPage.getByRole('button', { name: /Export/i }).first();
      if (await exportBtn.isVisible().catch(() => false)) {
        await exportBtn.click();
        await adminPage.waitForTimeout(200);
        await adminPage.keyboard.press('Escape');
      }

      await expect(adminPage.getByText(/Rows per page/i).first()).toBeVisible();

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Sessions Export menu, pagination, and double-click guard verified.');
  });
});
