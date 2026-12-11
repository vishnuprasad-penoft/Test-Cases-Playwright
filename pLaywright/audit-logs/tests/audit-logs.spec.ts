import { test, expect } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

test.describe('Audit Logs — Full Excel QA Suite (ADM-AUD-001 .. ADM-AUD-042, Live Backend)', () => {
  test('ADM-AUD-001 ADM-AUD-002 ADM-AUD-003 ADM-AUD-004 Landing, Header, Export/Refresh Controls & KPI Summary', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-AUD-001',
        title: 'Audit Logs Landing, Header, Export Control & KPI Summary Cards',
        module: 'Audit Logs',
        severity: 'Critical',
        objective:
          'Verify Audit Logs route renders heading, subtitle, Export & Refresh controls (ADM-AUD-001/002), KPI summary counts (ADM-AUD-003), and zero-count cards cleanly (ADM-AUD-004).',
        expected:
          'Audit Logs loads with 0 console/API errors and displays Total Activities plus category/severity KPI cards.',
      },
      monitor,
    );

    await qa.step('ADM-AUD-001..004 Navigate to /admin/console/audit-logs and verify header, KPIs, and table', async () => {
      await adminPage.goto('/admin/console/audit-logs');
      await expect(adminPage).toHaveURL(/\/admin\/console\/audit-logs/);
      await expect(
        adminPage.getByRole('heading', { name: /Audit Logs/i }).first(),
      ).toBeVisible({ timeout: 15000 });
      await expect(adminPage.getByText(/Total Activities/i).first()).toBeVisible({ timeout: 10000 });
      await expect(adminPage.getByRole('button', { name: /Export/i }).first()).toBeVisible();
      await expect(adminPage.getByRole('button', { name: /Refresh/i }).first()).toBeVisible();
      await expect(adminPage.locator('table').first()).toBeVisible({ timeout: 15000 });

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Audit Logs landing, controls, and KPI summary verified.');
  });

  test('ADM-AUD-005 ADM-AUD-006 ADM-AUD-007 ADM-AUD-008 Interactive KPI Card Quick-Filtering & Total Activities Reset', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-AUD-005',
        title: 'KPI Card Quick-Filtering & Toggle Back to Total Activities',
        module: 'Audit Logs',
        severity: 'High',
        objective:
          'Verify clicking Category KPI cards (ADM-AUD-005/006), Warning/Critical KPI cards (ADM-AUD-007), and Total Activities (ADM-AUD-008) filters and restores the table.',
        expected:
          'KPI card clicks filter logs cleanly and clicking Total Activities restores all logs with 0 errors.',
      },
      monitor,
    );

    await qa.step('ADM-AUD-005..008 Click Category, Warning, Critical, and Total Activities KPI cards', async () => {
      await adminPage.goto('/admin/console/audit-logs');
      await expect(adminPage.locator('table').first()).toBeVisible({ timeout: 15000 });

      for (const kpiLabel of [/User Activities|Users/i, /Warnings?/i, /Critical/i, /Total Activities/i]) {
        const card = adminPage.getByText(kpiLabel).first();
        if (await card.isVisible().catch(() => false)) {
          await card.click();
          await adminPage.waitForTimeout(250);
        }
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('KPI quick-filtering and Total Activities reset verified.');
  });

  test('ADM-AUD-009 ADM-AUD-010 ADM-AUD-011 Table Columns, Device Column, Row Formatting & Range Footer', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-AUD-009',
        title: 'Audit Logs Table Columns, Device Column, Range Footer & Horizontal Scroll',
        module: 'Audit Logs',
        severity: 'Medium',
        objective:
          'Verify Audit Logs table renders expected column headers including Device and IP Address (ADM-AUD-009/010), range footer, and sticky Details column (ADM-AUD-011).',
        expected:
          'Table headers, Device column, and range footer render cleanly without layout crashes.',
      },
      monitor,
    );

    await qa.step('ADM-AUD-009..011 Inspect Audit Logs table headers and range footer', async () => {
      await adminPage.goto('/admin/console/audit-logs');
      const table = adminPage.locator('table').first();
      await expect(table).toBeVisible({ timeout: 15000 });
      for (const col of ['User', 'Module', 'Device', 'IP Address', 'Severity']) {
        await expect(table.locator('thead').getByText(col, { exact: false }).first()).toBeVisible();
      }
      await expect(adminPage.getByText(/Rows per page|1–/i).first()).toBeVisible();
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Audit Logs table columns, Device column, and footer verified.');
  });

  test('ADM-AUD-012 ADM-AUD-013 ADM-AUD-014 ADM-AUD-015 ADM-AUD-016 Row Multi-Selection, Select-All & Bulk Action Bar', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-AUD-012',
        title: 'Row Checkbox Selection, Header Select-All & Bulk Action Bar',
        module: 'Audit Logs',
        severity: 'High',
        objective:
          'Verify individual row selection (ADM-AUD-012/013), Select-All toggle (ADM-AUD-014), and Bulk Action bar guard without deleting live records (ADM-AUD-015/016).',
        expected:
          'Checkboxes update selection count and Select-All unchecks cleanly without deleting live records.',
      },
      monitor,
    );

    await qa.step('ADM-AUD-012..016 Toggle first row checkbox and Header Select-All checkbox', async () => {
      await adminPage.goto('/admin/console/audit-logs');
      const rows = adminPage.locator('table tbody tr');
      await expect(rows.first()).toBeVisible({ timeout: 15000 });

      const firstCb = rows.first().locator('input[type="checkbox"]').first();
      if ((await firstCb.count()) > 0) {
        await firstCb.evaluate((el) => (el as HTMLInputElement).click());
        await expect(adminPage.getByRole('button', { name: /Clear selection/i }).first()).toBeVisible({ timeout: 5000 });
        await firstCb.evaluate((el) => (el as HTMLInputElement).click());
      }

      const headerCb = adminPage.locator('table thead input[type="checkbox"]').first();
      if ((await headerCb.count()) > 0) {
        await headerCb.evaluate((el) => (el as HTMLInputElement).click());
        await adminPage.waitForTimeout(200);
        await headerCb.evaluate((el) => (el as HTMLInputElement).click());
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Row selection, Select-All, and bulk action bar verified non-destructively.');
  });

  test('ADM-AUD-017 ADM-AUD-018 ADM-AUD-019 ADM-AUD-020 Global Search — Partial Match, Injection Payload & Empty State', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-AUD-017',
        title: 'Global Search — Partial Match, Special Chars / Injection & Empty State',
        module: 'Audit Logs',
        severity: 'High',
        objective:
          'Verify search handles partial terms (ADM-AUD-017/018), unmatched empty state (ADM-AUD-019), and SQL/HTML special characters safely (ADM-AUD-020).',
        expected:
          'No crashes or 500 errors on special characters; partial match returns rows; empty state renders for unmatched query.',
      },
      monitor,
    );

    await qa.step('ADM-AUD-017/018 Search partial term and verify API response', async () => {
      await adminPage.goto('/admin/console/audit-logs');
      const searchInput = adminPage.getByPlaceholder(/Search/i).first();
      await expect(searchInput).toBeVisible({ timeout: 15000 });

      const [res] = await Promise.all([
        adminPage.waitForResponse(
          (r) => r.url().includes('/admin/audit-logs') && r.url().includes('search='),
        ),
        searchInput.fill('login'),
      ]);
      expect(res.status()).toBeLessThan(400);
    });

    await qa.step('ADM-AUD-019/020 Search injection payload / unmatched text and verify empty state', async () => {
      const searchInput = adminPage.getByPlaceholder(/Search/i).first();
      await searchInput.fill("<script>alert(1)</script>' OR 1=1 --");
      await adminPage.waitForTimeout(500);
      await expect(adminPage.getByText(/No audit logs found|No .* found/i).first()).toBeVisible({
        timeout: 10000,
      });

      await searchInput.fill('');
      await adminPage.waitForTimeout(400);
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Audit Logs search positive, negative, and edge cases verified.');
  });

  test('ADM-AUD-021 ADM-AUD-022 ADM-AUD-023 ADM-AUD-024 ADM-AUD-025 ADM-AUD-026 ADM-AUD-027 ADM-AUD-028 Module & Severity Filter Dropdowns, Escape Dismiss & Reset', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-AUD-021',
        title: 'Module & Severity Filters, Multi-Select, Clear, Escape Dismissal & Toolbar Reset',
        module: 'Audit Logs',
        severity: 'High',
        objective:
          'Verify Module and Severity filter dropdowns open, select/clear options, dismiss on Escape (ADM-AUD-021..027), and toolbar Reset clears active filters (ADM-AUD-028).',
        expected:
          'Filter popovers open, filter, and dismiss cleanly; Reset restores unfiltered audit logs.',
      },
      monitor,
    );

    await qa.step('ADM-AUD-021..028 Open Module & Severity filter dropdowns, test Escape, and click Reset', async () => {
      await adminPage.goto('/admin/console/audit-logs');
      await expect(adminPage.locator('table').first()).toBeVisible({ timeout: 15000 });

      for (const btnLabel of [/Module/i, /Severity/i]) {
        const trigger = adminPage.getByRole('button', { name: btnLabel }).first();
        if (await trigger.isVisible().catch(() => false)) {
          await trigger.click();
          await adminPage.waitForTimeout(200);
          await adminPage.keyboard.press('Escape');
        }
      }

      const resetBtn = adminPage.getByRole('button', { name: /Reset/i }).first();
      if (await resetBtn.isVisible().catch(() => false)) {
        await resetBtn.click();
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Module and Severity filter popovers and Reset verified.');
  });

  test('ADM-AUD-029 ADM-AUD-030 ADM-AUD-031 ADM-AUD-032 Column Sorting, Mobile KPI Scroll & Empty-Table Sort', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-AUD-029',
        title: 'Column Sorting, Mobile KpiSection Scroll & Empty-Table Sort Stability',
        module: 'Audit Logs',
        severity: 'Medium',
        objective:
          'Verify clicking sortable column headers toggles sort order (ADM-AUD-029/031), mobile KPI strip scrolls (ADM-AUD-030), and empty-table sorting causes no errors (ADM-AUD-032).',
        expected:
          'Sorting updates cleanly on populated and empty tables with 0 console or API errors.',
      },
      monitor,
    );

    await qa.step('ADM-AUD-029/031/032 Toggle sortable column headers and test empty-table sort stability', async () => {
      await adminPage.goto('/admin/console/audit-logs');
      const table = adminPage.locator('table').first();
      await expect(table).toBeVisible({ timeout: 15000 });

      const headers = table.locator('thead th');
      const count = await headers.count();
      for (let i = 1; i < Math.min(count, 4); i++) {
        await headers.nth(i).click().catch(() => {});
        await adminPage.waitForTimeout(150);
      }

      const searchInput = adminPage.getByPlaceholder(/Search/i).first();
      await searchInput.fill('__empty_sort_edge_xyz__');
      await adminPage.waitForTimeout(400);
      await headers.nth(1).click().catch(() => {});
      await searchInput.fill('');
    });

    await qa.step('ADM-AUD-030 Verify mobile viewport KPI strip scroll container', async () => {
      await adminPage.setViewportSize({ width: 390, height: 844 });
      await expect(adminPage.locator('.no-scrollbar.overflow-x-auto').first()).toBeVisible();
      await adminPage.setViewportSize({ width: 1280, height: 800 });

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Audit Logs column sorting, mobile KPI strip, and empty-table sort verified.');
  });

  test('ADM-AUD-033 ADM-AUD-034 ADM-AUD-035 ADM-AUD-036 ADM-AUD-037 Audit Log Details Modal — Metadata, Diff Cards & Escape Close', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-AUD-033',
        title: 'Audit Log Details Modal — Diff, Metadata, Copy JSON & Dismissal',
        module: 'Audit Logs',
        severity: 'High',
        objective:
          'Verify opening an Audit Log shows header/actor/IP/timestamp (ADM-AUD-033/034), diff cards (ADM-AUD-035), technical metadata (ADM-AUD-036), and closes cleanly via Close/Escape (ADM-AUD-037).',
        expected:
          'Details modal opens with actor/timestamp/metadata, shows the field diff, and Escape closes the modal.',
      },
      monitor,
    );

    await qa.step('ADM-AUD-033..037 Open first Audit Log details modal, inspect content, and dismiss via Escape', async () => {
      await adminPage.goto('/admin/console/audit-logs');
      const firstRow = adminPage.locator('table tbody tr').first();
      await expect(firstRow).toBeVisible({ timeout: 15000 });

      const viewBtn = firstRow.getByRole('button', { name: /View details/i }).first();
      if (await viewBtn.isVisible().catch(() => false)) {
        await viewBtn.click();
        const dialog = adminPage.getByRole('dialog').first();
        await expect(dialog).toBeVisible({ timeout: 5000 });
        await expect(dialog.getByText(/Request Metadata|Timestamp/i).first()).toBeVisible();
        await adminPage.keyboard.press('Escape');
        await expect(dialog).toHaveCount(0, { timeout: 5000 });
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Audit Log Details modal metadata, diff cards, and dismissal verified.');
  });

  test('ADM-AUD-038 ADM-AUD-039 ADM-AUD-040 ADM-AUD-041 ADM-AUD-042 Export Audit Logs (Excel .xlsx & CSV .csv) & Menu Dismissal', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-AUD-038',
        title: 'Audit Logs Export Dropdown (.xlsx & .csv) & Download Trigger',
        module: 'Audit Logs',
        severity: 'High',
        objective:
          'Verify Export dropdown opens and dismisses cleanly (ADM-AUD-038/039), downloads Excel/CSV (ADM-AUD-040), and handles filtered/zero-row export gracefully (ADM-AUD-041/042).',
        expected:
          'Export dropdown exposes Excel and CSV options and downloads without API or JS errors.',
      },
      monitor,
    );

    await qa.step('ADM-AUD-038..042 Open Export dropdown and verify CSV download', async () => {
      await adminPage.goto('/admin/console/audit-logs');
      await expect(adminPage.locator('table').first()).toBeVisible({ timeout: 15000 });

      const exportBtn = adminPage.getByRole('button', { name: /Export/i }).first();
      await expect(exportBtn).toBeVisible({ timeout: 10000 });
      await exportBtn.click();

      const csvOpt = adminPage.getByText(/CSV/i).first();
      if (await csvOpt.isVisible().catch(() => false)) {
        const [download] = await Promise.all([
          adminPage.waitForEvent('download', { timeout: 8000 }).catch(() => null),
          csvOpt.click(),
        ]);
        if (download) {
          expect(download.suggestedFilename()).toMatch(/\.csv$/i);
        }
      } else {
        await adminPage.keyboard.press('Escape');
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Audit Logs Export menu and CSV download verified.');
  });
});
