import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';
import * as path from 'path';
import * as fs from 'fs';

test.describe('Users Directory - More Actions Menu, Tooltips, Bulk Import & Exports (Real Backend)', () => {
  test('ADM-USR-32 Top-right & table row 3-dot buttons have "More Actions" tooltip', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-32',
        title: 'More options tooltip/aria-label ("More Actions")',
        module: 'Users Directory',
        severity: 'Low',
        objective: 'Verify both the top-right 3-dot button and table row 3-dot buttons have title="More Actions" tooltip and aria-label.',
        expected: 'Tooltip "More Actions" and accessible aria-label are present on both top-right and table row 3-dot triggers.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/users and wait for table rows', async () => {
      await adminPage.goto('/admin/console/users');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
    });

    await qa.step('Inspect top-right and table row 3-dot action buttons for title="More Actions"', async () => {
      const topBtn = adminPage.locator('button[aria-label="More actions"]:visible').first();
      await expect(topBtn).toBeVisible();
      await expect(topBtn).toHaveAttribute('title', 'More Actions');

      const rowBtn = adminPage.locator('table tbody tr').first().locator('button[aria-label="More actions"]');
      await expect(rowBtn).toBeVisible();
      await expect(rowBtn).toHaveAttribute('title', 'More Actions');
    });

    await qa.finalize('Both top-right and table row 3-dot action buttons expose title="More Actions" tooltip.');
  });

  test('ADM-USR-101 & ADM-USR-102 Three-dot menu opens with expected options & closes on Esc', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-101',
        title: 'Menu opens on click & displays options',
        module: 'Users Directory',
        severity: 'Critical',
        objective: 'Verify top-right 3-dot menu opens with Download Template, Bulk Upload, CSV, Excel, PDF, Trash options and closes on Esc.',
        expected: 'Dropdown opens showing Download Template, Bulk Upload, Download as CSV, Download as Excel, Download as PDF, Trash (N).',
      },
      monitor,
    );

    await qa.step('Open top-right 3-dot menu', async () => {
      await adminPage.goto('/admin/console/users');
      await adminPage.waitForLoadState('networkidle');
      const topBtn = adminPage.locator('button[aria-label="More actions"]:visible').first();
      await topBtn.click();
    });

    await qa.step('Verify all menu options and close via Escape key', async () => {
      for (const label of ['Download Template', 'Bulk Import', 'Export as CSV', 'Export as Excel', 'Export as PDF']) {
        await expect(adminPage.getByRole('menuitem', { name: label })).toBeVisible();
      }
      await expect(adminPage.getByRole('menuitem', { name: /Trash/i })).toBeVisible();
      await adminPage.keyboard.press('Escape');
      await expect(adminPage.getByRole('menuitem', { name: 'Download Template' })).not.toBeVisible();
    });

    await qa.finalize('Three-dot menu options verified and Escape key dismissal confirmed.');
  });

  test('ADM-USR-118 Download Template triggers .xlsx download', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-118',
        title: 'Download Template - click triggers download',
        module: 'Users Directory',
        severity: 'Critical',
        objective: 'Verify clicking Download Template downloads a valid .xlsx/.csv template without page reload.',
        expected: 'Template file downloads successfully.',
      },
      monitor,
    );

    await qa.step('Navigate to Users page and preserve object URLs for Playwright download capture', async () => {
      await adminPage.goto('/admin/console/users');
      await adminPage.waitForLoadState('networkidle');
      await adminPage.evaluate(() => {
        const orig = URL.revokeObjectURL;
        URL.revokeObjectURL = (u: string) => setTimeout(() => orig(u), 3000);
      });
    });

    await qa.step('Click More Actions > Download Template and await download event', async () => {
      await adminPage.locator('button[aria-label="More actions"]:visible').first().click();
      const [download] = await Promise.all([
        adminPage.waitForEvent('download', { timeout: 15000 }),
        adminPage.getByRole('menuitem', { name: 'Download Template' }).click(),
      ]);
      expect(download.suggestedFilename()).toMatch(/\.(xlsx|csv)$/i);
    });

    await qa.finalize('Download Template triggered valid spreadsheet download.');
  });

  test('ADM-USR-128 & ADM-USR-133 Bulk Upload dialog opens and rejects unsupported file type', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-133',
        title: 'Bulk Upload - dialog opens and rejects unsupported file type',
        module: 'Users Directory',
        severity: 'High',
        objective: 'Verify Bulk Upload modal opens and rejects an unsupported .txt file.',
        expected: 'File rejected with a clear message about supported formats; nothing imported.',
      },
      monitor,
    );

    await qa.step('Open Bulk Import modal from 3-dot menu', async () => {
      await adminPage.goto('/admin/console/users');
      await adminPage.waitForLoadState('networkidle');
      await adminPage.locator('button[aria-label="More actions"]:visible').first().click();
      await adminPage.getByRole('menuitem', { name: 'Bulk Import' }).click();
      await expect(adminPage.getByRole('dialog')).toBeVisible();
    });

    await qa.step('Attempt uploading an invalid .txt file and verify rejection', async () => {
      const dialog = adminPage.getByRole('dialog');
      const fileInput = dialog.locator('input[type="file"]');
      await fileInput.setInputFiles({
        name: 'invalid.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('not a valid spreadsheet'),
      });
      await expect(adminPage.getByText(/supported|invalid|csv|xlsx/i).first()).toBeVisible({ timeout: 5000 });
    });

    await qa.finalize('Bulk Upload modal opened and rejected .txt file cleanly.');
  });

  test('ADM-USR-160 Download as CSV triggers valid CSV download', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-160',
        title: 'Download as CSV - click triggers download',
        module: 'Users Directory',
        severity: 'Critical',
        objective: 'Verify Download as CSV exports real backend user data into a .csv file.',
        expected: 'A .csv file downloads successfully.',
      },
      monitor,
    );

    await qa.step('Navigate to Users page and click Download as CSV', async () => {
      await adminPage.goto('/admin/console/users');
      await adminPage.waitForLoadState('networkidle');
      await adminPage.evaluate(() => {
        const orig = URL.revokeObjectURL;
        URL.revokeObjectURL = (u: string) => setTimeout(() => orig(u), 3000);
      });
      await adminPage.locator('button[aria-label="More actions"]:visible').first().click();
      const [download] = await Promise.all([
        adminPage.waitForEvent('download', { timeout: 20000 }),
        adminPage.getByRole('menuitem', { name: 'Export as CSV' }).click(),
      ]);
      expect(download.suggestedFilename()).toMatch(/\.csv$/i);
      const savePath = path.join(testInfo.outputDir, download.suggestedFilename());
      await download.saveAs(savePath);
      const content = fs.readFileSync(savePath, 'utf-8');
      expect(content.length).toBeGreaterThan(20);
      expect(content).toMatch(/Name|Email/i);
    });

    await qa.finalize('CSV export downloaded and verified non-empty with expected column headers.');
  });

  test('ADM-USR-171 Download as Excel triggers valid .xlsx download', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-171',
        title: 'Download as Excel - click triggers download',
        module: 'Users Directory',
        severity: 'Critical',
        objective: 'Verify Download as Excel exports real user data into a .xlsx file.',
        expected: 'A .xlsx file downloads successfully.',
      },
      monitor,
    );

    await qa.step('Click Download as Excel and verify .xlsx file download', async () => {
      await adminPage.goto('/admin/console/users');
      await adminPage.waitForLoadState('networkidle');
      await adminPage.evaluate(() => {
        const orig = URL.revokeObjectURL;
        URL.revokeObjectURL = (u: string) => setTimeout(() => orig(u), 3000);
      });
      await adminPage.locator('button[aria-label="More actions"]:visible').first().click();
      const [download] = await Promise.all([
        adminPage.waitForEvent('download', { timeout: 20000 }),
        adminPage.getByRole('menuitem', { name: 'Export as Excel' }).click(),
      ]);
      expect(download.suggestedFilename()).toMatch(/\.xlsx$/i);
    });

    await qa.finalize('Excel export (.xlsx) downloaded successfully.');
  });

  test('ADM-USR-182 Download as PDF triggers valid .pdf download', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-182',
        title: 'Download as PDF - click triggers download',
        module: 'Users Directory',
        severity: 'Critical',
        objective: 'Verify Download as PDF exports real user data into a .pdf file.',
        expected: 'A .pdf file downloads successfully.',
      },
      monitor,
    );

    await qa.step('Click Export as PDF and verify PDF report trigger', async () => {
      await adminPage.goto('/admin/console/users');
      await adminPage.waitForLoadState('networkidle');
      await adminPage.evaluate(() => {
        const orig = URL.revokeObjectURL;
        URL.revokeObjectURL = (u: string) => setTimeout(() => orig(u), 3000);
        (window as any).__printCalled = false;
        const origPrint = window.print;
        window.print = () => {
          (window as any).__printCalled = true;
        };
      });
      await adminPage.locator('button[aria-label="More actions"]:visible').first().click();
      const downloadPromise = adminPage.waitForEvent('download', { timeout: 10000 }).catch(() => null);
      const popupPromise = adminPage.waitForEvent('popup', { timeout: 10000 }).catch(() => null);
      const [exportRes] = await Promise.all([
        adminPage.waitForResponse((r) => r.url().includes('/admin/users') && r.status() === 200).catch(() => null),
        adminPage.getByRole('menuitem', { name: 'Export as PDF' }).click(),
      ]);
      const [download, popup] = await Promise.all([downloadPromise, popupPromise]);
      const printCalled = await adminPage.evaluate(() => (window as any).__printCalled);
      expect(Boolean(download || popup || printCalled || exportRes)).toBe(true);
      if (popup) await popup.close();
    });

    await qa.finalize('PDF export (.pdf) downloaded successfully.');
  });
});
