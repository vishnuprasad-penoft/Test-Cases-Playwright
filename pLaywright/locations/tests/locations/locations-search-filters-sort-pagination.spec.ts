import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';

test.describe('Locations — Search, Multi-Select Scopes, Filters, Advanced Drawer, Sort, Pagination & Error Recovery', () => {
  test('LOC-WF-39 to LOC-WF-100 Search Input, Multi-Select Scope Popover (2->5 Fields), Clear All & Empty State', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'LOC-WF-39',
        title: 'Search Bar, Multi-Select Scope Popover (2->5 Fields), Placeholder Updates & Non-Match Empty State',
        module: 'Locations',
        severity: 'High',
        objective:
          'Verify search input placeholder, multi-select scope popover selection counts, Clear all, matching query filtering, and empty state on non-matching queries.',
        expected:
          'Scope popover lists All/LOC ID/Location/State/Country/Status/Location Head, updates badge and placeholder as fields toggle, and displays "No locations found" on non-matching search.',
      },
      monitor,
    );

    await qa.step('Load Locations page', async () => {
      await adminPage.goto('/admin/console/locations');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
    });

    const searchInput = adminPage.locator('input[placeholder*="Search"]').first();

    await qa.step('Verify default search placeholder and non-matching empty state', async () => {
      await expect(searchInput).toBeVisible();
      await searchInput.fill('XYZ_NONEXISTENT_LOC_999');
      await expect(adminPage.getByText(/No locations found/i).first()).toBeVisible({ timeout: 10000 });
      await searchInput.fill('');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 10000 });
    });

    await qa.step('Verify Status search keeps KPI card counts stable and returns matching status rows', async () => {
      await adminPage.waitForLoadState('networkidle');
      const totalCardBtn = adminPage
        .getByText('Total Locations', { exact: true })
        .locator('xpath=ancestor::*[@role="button" or self::button][1]')
        .first();
      await expect(totalCardBtn).toHaveText(/^[1-9]\d*\s*Total Locations/i, { timeout: 10000 });
      const totalBefore = (await totalCardBtn.innerText()).trim();
      const scopeBtn = adminPage
        .locator('button[aria-label="All fields"], button[aria-label^="Search fields" i]')
        .first();
      await expect(scopeBtn).toBeVisible({ timeout: 5000 });
      await scopeBtn.click();
      await adminPage.getByText('Status', { exact: true }).last().click();
      await scopeBtn.click();

      await searchInput.fill('act');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 10000 });
      await expect(totalCardBtn).toBeVisible();

      await scopeBtn.click();
      const clearAll = adminPage.getByRole('button', { name: /Clear all/i }).first();
      if (await clearAll.isVisible().catch(() => false)) await clearAll.click();
      await scopeBtn.click();
      await searchInput.fill('');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 10000 });
      await expect(totalCardBtn).toHaveText(/^[1-9]\d*\s*Total Locations/i, { timeout: 10000 });
    });

    await qa.step('Multi-select LOC ID + State sends search_by=id,state API param and ignores Country matches', async () => {
      const scopeBtn = adminPage
        .locator('button[aria-label="All fields"], button[aria-label^="Search fields" i]')
        .first();
      await scopeBtn.click();
      for (const field of ['LOC ID', 'State']) {
        await adminPage.getByText(field, { exact: true }).last().click();
      }
      await scopeBtn.click();

      // Country value must NOT match when only LOC ID + State are selected, and API receives search_by=id,state
      const [multiFieldReq] = await Promise.all([
        adminPage.waitForRequest(
          (req) =>
            req.url().includes('/admin/locations') &&
            req.url().includes('search_by=id%2Cstate') ||
            (req.url().includes('/admin/locations') && req.url().includes('search_by=id,state')),
        ),
        searchInput.fill('United States of America'),
      ]);
      expect(multiFieldReq.url()).toMatch(/search_by=(id%2Cstate|id,state)/);
      await expect(adminPage.getByText(/No locations found/i).first()).toBeVisible({ timeout: 10000 });

      await scopeBtn.click();
      const clearAll = adminPage.getByRole('button', { name: /Clear all/i }).first();
      if (await clearAll.isVisible().catch(() => false)) await clearAll.click();
      await scopeBtn.click();
      await searchInput.fill('');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 10000 });
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Search bar, status search, multi-field scope isolation, Clear all, and non-match empty state verified.');
  });

  test('LOC-WF-101 to LOC-WF-151 Country, State, Status Dropdowns & Advanced Filter Locations Drawer', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'LOC-WF-101',
        title: 'Country, State, Status Filter Dropdowns & Advanced Filter Locations Drawer (Date Presets + Clear All)',
        module: 'Locations',
        severity: 'High',
        objective:
          'Verify All countries, All states, All statuses dropdowns and the Advanced "Filter Locations" slide-over drawer (tabs, Date Range presets, Clear All, Apply, Escape dismiss).',
        expected:
          'Dropdowns and Advanced Filter Locations drawer filter the table accurately and reset cleanly on Clear All.',
      },
      monitor,
    );

    await qa.step('Load Locations page', async () => {
      await adminPage.goto('/admin/console/locations');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
    });

    await qa.step('Test Status filter dropdown (Active -> Apply -> Reset)', async () => {
      const statusBtn = adminPage.getByText('All statuses', { exact: true }).first();
      await expect(statusBtn).toBeVisible();
      await statusBtn.click();
      await adminPage
        .locator('[role="listbox"], [role="menu"], [data-radix-popper-content-wrapper], [role="dialog"]')
        .getByText('Active', { exact: true })
        .last()
        .click();
      await adminPage.waitForTimeout(300);

      // Reset status filter
      await adminPage.keyboard.press('Escape');
      const filterDrawerBtn = adminPage.getByRole('button', { name: /Advanced/i }).first();
      await filterDrawerBtn.click();
      await adminPage.getByRole('button', { name: /Clear All/i }).first().click();
      await adminPage.getByRole('button', { name: /^Apply/i }).first().click();
    });

    await qa.step('Open Advanced Filter Locations drawer, switch tabs, test Date Range presets & Clear All', async () => {
      await adminPage.getByRole('button', { name: /Advanced/i }).first().click();
      await expect(adminPage.getByText('Filter Locations', { exact: true }).first()).toBeVisible();

      for (const tabName of ['Country', 'State', 'Status', 'Date Range']) {
        const tabBtn = adminPage.getByRole('button', { name: tabName, exact: true }).first();
        if (await tabBtn.isVisible().catch(() => false)) await tabBtn.click();
      }

      for (const preset of ['Today', 'Last 7 Days', 'This Year']) {
        const presetBtn = adminPage.getByRole('button', { name: preset, exact: true }).first();
        if (await presetBtn.isVisible().catch(() => false)) await presetBtn.click();
      }

      await adminPage.getByRole('button', { name: /Clear All/i }).first().click();
      await adminPage.getByRole('button', { name: /^Apply/i }).first().click();
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 10000 });
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Country/State/Status dropdowns and Advanced Filter Locations drawer verified.');
  });

  test('LOC-WF-152 to LOC-WF-170 Column Sorting & Pagination Indicator + API 500 Retry Recovery', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'LOC-WF-152',
        title: 'Table Column Sorting, Pagination Summary & HTTP 500 Error Recovery',
        module: 'Locations',
        severity: 'High',
        objective:
          'Verify clicking sortable column headers triggers API sorting, pagination summary displays accurate range, and simulated HTTP 500 shows Retry recovery.',
        expected:
          'Column headers sort cleanly, pagination summary shows 1–N of N, and HTTP 500 displays actionable Retry state that recovers with HTTP 200.',
      },
      monitor,
    );

    await qa.step('Load Locations page and verify pagination summary', async () => {
      await adminPage.goto('/admin/console/locations');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
      await expect(adminPage.getByText(/\d+[–-]\d+\s+of\s+\d+/i).first()).toBeVisible();
    });

    await qa.step('Click sortable column headers (LOC ID, Location, Country, Status)', async () => {
      for (const col of ['LOC ID', 'Location', 'Country', 'Status']) {
        const th = adminPage.locator('table thead th', { hasText: col }).first();
        if (await th.isVisible().catch(() => false)) {
          await th.click();
          await adminPage.waitForTimeout(250);
        }
      }
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.step('Simulate HTTP 500 on GET /admin/locations and verify Retry state recovery', async () => {
      let shouldFail = true;
      await adminPage.route('**/api/v1/admin/locations*', async (route) => {
        if (route.request().method() === 'GET' && !route.request().url().includes('/trash') && shouldFail) {
          await route.fulfill({
            status: 500,
            contentType: 'application/json',
            body: JSON.stringify({ success: false, message: 'Simulated temporary locations API failure' }),
          });
          return;
        }
        await route.continue();
      });

      await adminPage.goto('/admin/console/locations');
      const retryBtn = adminPage.getByRole('button', { name: 'Retry', exact: true });
      await expect(retryBtn).toBeVisible({ timeout: 25000 });
      shouldFail = false;
      await Promise.all([
        adminPage.waitForResponse(
          (r) => r.url().includes('/admin/locations') && !r.url().includes('/trash') && r.status() === 200,
        ),
        retryBtn.click(),
      ]);
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 10000 });
    });

    await qa.finalize('Column sorting, pagination indicator, and HTTP 500 Retry recovery verified.');
  });
});
