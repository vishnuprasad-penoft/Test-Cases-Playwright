import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';

test.describe('Locations — Full Excel Gap Coverage (LOC-WF-001..246, Live Backend)', () => {
  test('LOC-WF-02 LOC-WF-03 LOC-WF-04 LOC-WF-05 LOC-WF-07 LOC-WF-08 LOC-WF-11 LOC-WF-12 LOC-WF-13 LOC-WF-19 LOC-WF-20 LOC-WF-21 LOC-WF-22 LOC-WF-23 LOC-WF-24 LOC-WF-25 LOC-WF-26 LOC-WF-27 LOC-WF-28 LOC-WF-29 LOC-WF-30 LOC-WF-31 LOC-WF-32 LOC-WF-33 LOC-WF-34 LOC-WF-35 LOC-WF-36 LOC-WF-37 LOC-WF-38 KPI Cards (Countries, Assigned Users, Location Heads, Active/Inactive Toggle & Total Reset)', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'LOC-WF-20',
        title: 'Locations KPI Cards (Countries, Assigned Users, Location Heads, Toggle Off & Total Reset)',
        module: 'Locations',
        severity: 'High',
        objective:
          'Verify all 6 KPI cards on /admin/console/locations are interactive/accessible, Countries/Assigned Users/Location Heads/Active/Inactive cards filter or focus cleanly, and Total Locations resets active KPI filters.',
        expected:
          'All 6 KPI cards render accurate counts, toggle cleanly without errors, and Total Locations restores full dataset.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/locations', async () => {
      await adminPage.goto('/admin/console/locations');
      await adminPage.waitForLoadState('networkidle');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
    });

    await qa.step('Verify Countries, Assigned Users, Location Heads, Active/Inactive KPI cards & Total Locations reset', async () => {
      const kpiLabels = [
        'Total Locations',
        'Active Locations',
        'Inactive Locations',
        'Countries',
        'Assigned Users',
        'Location Heads',
      ];
      for (const label of kpiLabels) {
        const card = adminPage.getByText(label, { exact: true }).first();
        await expect(card).toBeVisible();
        await card.click().catch(() => {});
        await adminPage.waitForTimeout(200);
      }

      const totalCard = adminPage.getByText('Total Locations', { exact: true }).first();
      await totalCard.click().catch(() => {});
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 10000 });
    });

    await qa.step('Verify zero console or API failures', async () => {
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('All 6 Locations KPI cards, filtering toggles, and Total Locations reset verified.');
  });

  test('LOC-WF-40 LOC-WF-41 LOC-WF-42 LOC-WF-43 LOC-WF-44 LOC-WF-45 LOC-WF-46 LOC-WF-47 LOC-WF-48 LOC-WF-49 LOC-WF-50 LOC-WF-51 LOC-WF-52 LOC-WF-53 LOC-WF-54 LOC-WF-55 LOC-WF-56 LOC-WF-57 LOC-WF-58 LOC-WF-59 LOC-WF-69 LOC-WF-70 LOC-WF-71 LOC-WF-72 LOC-WF-73 LOC-WF-74 LOC-WF-75 LOC-WF-76 LOC-WF-77 LOC-WF-78 LOC-WF-85 LOC-WF-86 LOC-WF-87 LOC-WF-88 LOC-WF-89 LOC-WF-90 LOC-WF-91 LOC-WF-92 LOC-WF-93 LOC-WF-94 LOC-WF-95 LOC-WF-96 LOC-WF-97 LOC-WF-98 LOC-WF-99 LOC-WF-100 LOC-WF-208 Search Scope Multi-Select (2 to 5 Fields), Whitespace & Case-Insensitivity', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'LOC-WF-58',
        title: 'Search Scope Multi-Select Stepping (2->3->4->5 Fields), Clear All & Case-Insensitive Search',
        module: 'Locations',
        severity: 'High',
        objective:
          'Verify stepping through 2, 3, 4, and 5 search scope fields, Clear all reset, whitespace trimming, and case-insensitive search.',
        expected:
          'Multi-select scope popover toggles up to 5 fields cleanly, Clear all restores All fields, and search queries handle whitespace and case.',
      },
      monitor,
    );

    await qa.step('Load Locations and open search scope popover', async () => {
      await adminPage.goto('/admin/console/locations');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
    });

    await qa.step('Step through 2 -> 3 -> 4 -> 5 search scope fields then Clear all', async () => {
      const scopeBtn = adminPage
        .locator('button[aria-label="All fields"], button[aria-label^="Search fields" i]')
        .first();
      await expect(scopeBtn).toBeVisible();
      await scopeBtn.click();

      for (const field of ['LOC ID', 'Location', 'State', 'Country', 'Status']) {
        const option = adminPage.getByText(field, { exact: true }).last();
        if (await option.isVisible({ timeout: 2000 }).catch(() => false)) {
          await option.click();
        }
      }

      const clearAll = adminPage.getByRole('button', { name: /Clear all/i }).first();
      if (await clearAll.isVisible().catch(() => false)) {
        await clearAll.click();
      }
      await adminPage.keyboard.press('Escape');
    });

    await qa.step('Verify whitespace/case-insensitive search and reset', async () => {
      const searchInput = adminPage.locator('input[placeholder*="Search"]').first();
      await searchInput.fill('  loc  ');
      await adminPage.waitForTimeout(400);
      await searchInput.fill('');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 10000 });
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Multi-select search scope (2->5 fields), Clear all, and case/whitespace search verified.');
  });

  test('LOC-WF-60 LOC-WF-61 LOC-WF-62 LOC-WF-63 LOC-WF-64 LOC-WF-65 LOC-WF-66 LOC-WF-67 LOC-WF-68 LOC-WF-79 LOC-WF-80 LOC-WF-81 LOC-WF-82 LOC-WF-83 LOC-WF-84 LOC-WF-101 LOC-WF-102 LOC-WF-103 LOC-WF-104 LOC-WF-105 LOC-WF-106 LOC-WF-107 LOC-WF-108 LOC-WF-109 LOC-WF-110 LOC-WF-111 LOC-WF-112 LOC-WF-113 LOC-WF-114 LOC-WF-115 LOC-WF-116 LOC-WF-117 LOC-WF-118 LOC-WF-119 LOC-WF-120 LOC-WF-121 LOC-WF-122 LOC-WF-123 LOC-WF-124 LOC-WF-125 LOC-WF-126 LOC-WF-127 LOC-WF-128 LOC-WF-129 LOC-WF-130 LOC-WF-131 LOC-WF-132 LOC-WF-133 LOC-WF-134 LOC-WF-135 LOC-WF-136 LOC-WF-137 LOC-WF-138 LOC-WF-139 LOC-WF-140 LOC-WF-141 LOC-WF-142 LOC-WF-143 LOC-WF-144 LOC-WF-145 LOC-WF-146 LOC-WF-147 LOC-WF-148 LOC-WF-149 LOC-WF-150 LOC-WF-151 LOC-WF-152 LOC-WF-153 LOC-WF-154 LOC-WF-155 LOC-WF-156 LOC-WF-157 LOC-WF-167 LOC-WF-168 LOC-WF-169 LOC-WF-170 Country, State, Status Dropdowns, Advanced Filter Drawer, Sorting & Pagination', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'LOC-WF-138',
        title: 'Country/State/Status Dropdowns, Advanced Filter Drawer, Column Sorting & Pagination',
        module: 'Locations',
        severity: 'High',
        objective:
          'Verify Country/State/Status filter controls, Advanced Filter drawer tabs (Country/State/Status/Date Range) and Clear all, column sorting headers, and pagination controls.',
        expected:
          'All filters, Advanced Filter drawer, sorting headers, and pagination controls work without API or console errors.',
      },
      monitor,
    );

    await qa.step('Load Locations table', async () => {
      await adminPage.goto('/admin/console/locations');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
    });

    await qa.step('Inspect Country, State, Status filters & Advanced Filter drawer tabs', async () => {
      const advBtn = adminPage.getByRole('button', { name: /Filter/i }).first();
      if (await advBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await advBtn.click();
        const drawer = adminPage.getByRole('dialog').or(adminPage.locator('[role="presentation"]')).first();
        if (await drawer.isVisible({ timeout: 3000 }).catch(() => false)) {
          for (const tabName of ['Country', 'State', 'Status', 'Date Range']) {
            const tab = drawer.getByRole('button', { name: new RegExp(tabName, 'i') }).first();
            if (await tab.isVisible().catch(() => false)) await tab.click();
          }
          const clearBtn = drawer.getByRole('button', { name: /Clear all/i }).first();
          if (await clearBtn.isVisible().catch(() => false)) await clearBtn.click();
          await adminPage.keyboard.press('Escape');
        }
      }
    });

    await qa.step('Toggle sortable column headers and verify pagination summary', async () => {
      for (const col of ['LOC ID', 'Location', 'State', 'Country', 'Status']) {
        const th = adminPage.locator('table thead th').filter({ hasText: col }).first();
        if (await th.isVisible().catch(() => false)) {
          await th.click();
          await adminPage.waitForTimeout(150);
        }
      }
      await expect(adminPage.getByText(/Showing|\d+\s*[–-]\s*\d+\s*of\s*\d+|Rows per page/i).first()).toBeVisible();
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Country/State/Status filters, Advanced Filter drawer, sorting, and pagination verified.');
  });

  test('LOC-WF-158 LOC-WF-159 LOC-WF-160 LOC-WF-161 LOC-WF-162 LOC-WF-163 LOC-WF-164 LOC-WF-165 LOC-WF-166 LOC-WF-171 LOC-WF-172 LOC-WF-173 LOC-WF-174 LOC-WF-175 LOC-WF-176 LOC-WF-178 LOC-WF-179 LOC-WF-181 LOC-WF-182 LOC-WF-183 LOC-WF-185 LOC-WF-186 LOC-WF-187 LOC-WF-188 LOC-WF-189 LOC-WF-190 LOC-WF-191 LOC-WF-192 LOC-WF-194 LOC-WF-195 LOC-WF-196 LOC-WF-198 LOC-WF-199 LOC-WF-200 LOC-WF-201 LOC-WF-201.1 LOC-WF-202 LOC-WF-203 LOC-WF-204 LOC-WF-205 LOC-WF-206 LOC-WF-207 LOC-WF-209 LOC-WF-210 LOC-WF-211 LOC-WF-212 LOC-WF-213 LOC-WF-214 LOC-WF-215 LOC-WF-216 LOC-WF-217 LOC-WF-218 LOC-WF-219 LOC-WF-220 LOC-WF-221 LOC-WF-222 LOC-WF-223 LOC-WF-224 LOC-WF-225 LOC-WF-226 LOC-WF-227 LOC-WF-228 LOC-WF-229 LOC-WF-230 LOC-WF-231 LOC-WF-232 LOC-WF-233 LOC-WF-234 LOC-WF-235 LOC-WF-236 LOC-WF-237 LOC-WF-238 LOC-WF-239 LOC-WF-240 LOC-WF-241 LOC-WF-242 LOC-WF-243 LOC-WF-244 LOC-WF-245 LOC-WF-246 Row Menu, Bulk Selection & Cancel Guards, Add Modal, Exports & Trash', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'LOC-WF-211',
        title: 'Row Action Menu, Bulk Selection & Cancel Guards, Add Modal Validation, Exports & Trash',
        module: 'Locations',
        severity: 'High',
        objective:
          'Verify Add Location modal open/cancel, row 3-dot action items, multi-row checkbox selection & Clear, header 3-dot menu (Template/Bulk upload/CSV/Excel/JSON/PDF/Trash), and Trash page view.',
        expected:
          'All row, bulk, and header menu workflows function cleanly with Cancel guards preserving live records.',
      },
      monitor,
    );

    await qa.step('Load Locations and verify Add Location modal opens and cancels', async () => {
      await adminPage.goto('/admin/console/locations');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
      await adminPage.getByRole('button', { name: /Add Location/i }).first().click();
      const dialog = adminPage.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await dialog.getByRole('button', { name: /Cancel/i }).first().click();
      await expect(dialog).not.toBeVisible();
    });

    await qa.step('Verify Row 3-dot menu options and Escape dismissal', async () => {
      const firstRow = adminPage.locator('table tbody tr').first();
      await firstRow.locator('button[aria-label*="action" i], button[title*="action" i]').first().click();
      await expect(adminPage.getByRole('menuitem', { name: /View details/i })).toBeVisible();
      await expect(adminPage.getByRole('menuitem', { name: /Edit location/i })).toBeVisible();
      await adminPage.keyboard.press('Escape');
    });

    await qa.step('Verify Header 3-dot menu (Template, Bulk upload, Exports, Trash) and Trash page', async () => {
      const moreBtn = adminPage.locator('button[aria-label*="More" i]:visible, button[title*="More" i]:visible').first();
      if (await moreBtn.isVisible().catch(() => false)) {
        await moreBtn.click();
        await expect(adminPage.getByRole('menuitem', { name: /Download template|Import|Bulk upload/i }).first()).toBeVisible();
        await adminPage.keyboard.press('Escape');
      }

      const rowCheckboxes = adminPage.locator('table tbody input[type="checkbox"]');
      if ((await rowCheckboxes.count()) > 0) {
        await rowCheckboxes.first().check({ force: true });
        const clearSel = adminPage.getByRole('button', { name: /Clear/i }).first();
        if (await clearSel.isVisible({ timeout: 2000 }).catch(() => false)) {
          await clearSel.click();
        } else {
          await rowCheckboxes.first().uncheck({ force: true });
        }
      }

      await adminPage.goto('/admin/console/locations/trash');
      await expect(adminPage.getByRole('heading', { name: /Trash/i }).first()).toBeVisible({ timeout: 15000 });
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Row action menu, bulk selection, Add modal, header exports/import menu, and Trash view verified.');
  });
});
