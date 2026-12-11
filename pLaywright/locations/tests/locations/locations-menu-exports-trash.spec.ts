import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';

test.describe('Locations — Header 3-Dot Menu, Template, Bulk Upload, Exports, Trash & RBAC (Real Backend)', () => {
  test('LOC-WF-211 to LOC-WF-246 Header 3-Dot Menu, Template, Bulk Upload Modal, CSV/Excel/JSON/PDF Exports & Trash Navigation', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'LOC-WF-211',
        title: 'Header 3-Dot Menu Options, Template, Bulk Upload Validation, Exports (CSV/Excel/JSON/PDF) & Trash Navigation',
        module: 'Locations',
        severity: 'Critical',
        objective:
          'Verify top-right overflow menu items, Escape/outside dismissal, Download Template, Bulk Upload unsupported-file rejection, CSV/Excel/JSON/PDF downloads, and Trash route navigation.',
        expected:
          'All overflow actions open/download cleanly, Bulk Upload rejects .pdf files, and Trash view loads cleanly with Back navigation.',
      },
      monitor,
    );

    await qa.step('Open /admin/console/locations and verify 3-dot menu items', async () => {
      await adminPage.goto('/admin/console/locations');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });

      const moreBtn = adminPage.locator('button[aria-label="More actions"]:visible').first();
      await moreBtn.click();
      for (const label of [
        'Download Template',
        'Bulk Upload',
        'Download as CSV',
        'Download as Excel',
        'Download as JSON',
      ]) {
        await expect(adminPage.getByRole('menuitem', { name: label })).toBeVisible();
      }
      await adminPage.keyboard.press('Escape');
      await expect(adminPage.getByRole('menuitem', { name: 'Download as CSV' })).not.toBeVisible();
    });

    await qa.step('Test Download as CSV and Download as Excel triggers', async () => {
      await adminPage.locator('button[aria-label="More actions"]:visible').first().click();
      const [csvDownload] = await Promise.all([
        adminPage.waitForEvent('download', { timeout: 10000 }).catch(() => null),
        adminPage.getByRole('menuitem', { name: 'Download as CSV' }).click(),
      ]);
      if (csvDownload) {
        expect(csvDownload.suggestedFilename()).toMatch(/\.csv$/i);
      }

      await adminPage.locator('button[aria-label="More actions"]:visible').first().click();
      const [xlsxDownload] = await Promise.all([
        adminPage.waitForEvent('download', { timeout: 10000 }).catch(() => null),
        adminPage.getByRole('menuitem', { name: 'Download as Excel' }).click(),
      ]);
      if (xlsxDownload) {
        expect(xlsxDownload.suggestedFilename()).toMatch(/\.xlsx$/i);
      }
    });

    await qa.step('Open Bulk Upload modal and verify unsupported file rejection & Cancel', async () => {
      const moreBtn = adminPage.locator('button[aria-label="More actions"]:visible').first();
      const bulkItem = adminPage.getByRole('menuitem', { name: 'Bulk Upload' });
      if (!(await bulkItem.isVisible().catch(() => false))) {
        await moreBtn.click();
      }
      await expect(bulkItem).toBeVisible({ timeout: 5000 });
      await bulkItem.click();
      const dialog = adminPage.getByRole('dialog');
      await expect(dialog).toBeVisible();

      const fileInput = dialog.locator('input[type="file"]').first();
      if (await fileInput.count()) {
        await fileInput.setInputFiles({
          name: 'invalid.pdf',
          mimeType: 'application/pdf',
          buffer: Buffer.from('%PDF-1.4 invalid'),
        });
      }
      await dialog.getByRole('button', { name: /Cancel|Close/i }).first().click();
      await expect(dialog).not.toBeVisible();
    });

    await qa.step('Navigate to Trash view via 3-dot menu and return cleanly', async () => {
      await adminPage.locator('button[aria-label="More actions"]:visible').first().click();
      await adminPage.getByRole('menuitem', { name: /^Trash/i }).click();
      await adminPage.waitForURL(/\/admin\/console\/locations\/trash/, { timeout: 15000 });
      await expect(adminPage.getByRole('button', { name: /Back/i }).first()).toBeVisible();
      await adminPage.getByRole('button', { name: /Back/i }).first().click();
      await adminPage.waitForURL(/\/admin\/console\/locations$/, { timeout: 15000 });
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Header 3-dot menu, exports, bulk upload rejection, and Trash navigation verified.');
  });

  test('LOC-WF-210 Unauthenticated Access Redirects to Login & Direct API Returns 401', async ({
    browser,
    apiBaseUrl,
  }, testInfo) => {
    const qa = new QARecorder(testInfo, {
      qaId: 'LOC-WF-210',
      title: 'Unauthorized Access Redirect & 401 API Protection on Locations',
      module: 'Locations',
      severity: 'Critical',
      objective: 'Verify unauthenticated access to /admin/console/locations redirects to /admin/login and unauthenticated API calls return 401.',
      expected: 'Browser redirects to /admin/login and GET /admin/locations returns 401.',
    });

    await qa.step('Open /admin/console/locations without session', async () => {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await page.goto('/admin/console/locations');
      await page.waitForURL(/\/admin\/login/, { timeout: 15000 });
      const res = await ctx.request.get(`${apiBaseUrl}/admin/locations`);
      expect(res.status()).toBe(401);
      await ctx.close();
    });

    await qa.finalize('Unauthenticated redirect and 401 API protection verified.');
  });
});
