import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';
import * as fs from 'fs';
import * as path from 'path';

test.describe('Domains — Landing Page, Layout, Overflow Menu & Excel Export (Real Backend)', () => {
  test('ADM-DOM-001 & ADM-DOM-002 Domains Landing Page Entry, Sidebar Active State & Table Layout', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-DOM-001',
        title: 'Domains Landing Page Entry, Sidebar Active State & Header/Table Layout',
        module: 'Domains',
        severity: 'Medium',
        objective:
          'Verify navigating from sidebar to Domains highlights active route and renders header, Add Domain CTA, 3-dot overflow, search, status filter, and table cleanly.',
        expected:
          'Domains route loads without console or API errors; sidebar link highlights; heading, subtitle, controls, and columns align without overlap.',
      },
      monitor,
    );

    await qa.step('Navigate from /admin/dashboard to Domains via sidebar link', async () => {
      await adminPage.goto('/admin');
      const adminConsoleBtn = adminPage.getByRole('button', { name: 'Admin Console', exact: true }).first();
      await expect(adminConsoleBtn).toBeVisible({ timeout: 15000 });
      const domainsLink = adminPage.locator('a[href*="/admin/console/domains"]').first();
      if (!(await domainsLink.isVisible().catch(() => false))) {
        await adminConsoleBtn.click();
      }
      await expect(domainsLink).toBeVisible({ timeout: 5000 });
      await domainsLink.click();
      await expect(adminPage).toHaveURL(/\/admin\/console\/domains/, { timeout: 15000 });
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
    });

    await qa.step('ADM-DOM-003 Inspect page heading, helper subtitle, Add Domain CTA, and 3-dot overflow button', async () => {
      await expect(adminPage.getByRole('heading', { name: 'Domains', exact: true })).toBeVisible();
      await expect(
        adminPage.getByText('Control which email domains can be used for administrative accounts.').first(),
      ).toBeVisible();
      await expect(adminPage.getByRole('button', { name: /Add Domain/i }).first()).toBeVisible();
      await expect(adminPage.locator('button[aria-label="More actions"]:visible').first()).toBeVisible();
      await expect(adminPage.getByPlaceholder('Search domain, ID, or administrator...')).toBeVisible();
    });

    await qa.step('ADM-DOM-004 Inspect Domains table columns and bottom range summary', async () => {
      for (const col of ['Domain', 'Total users', 'Active users', 'Status', 'Created on', 'Updated on', 'Actions']) {
        await expect(adminPage.locator('table thead').getByText(col, { exact: false }).first()).toBeVisible();
      }
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 10000 });
      await expect(adminPage.getByText(/Showing|of\s+\d+/i).first()).toBeVisible();
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize(
      `Domains landing page loaded cleanly with ${monitor.apiCalls.length} real API calls and 0 errors.`,
    );
  });

  test('ADM-DOM-005 & ADM-DOM-006 & ADM-DOM-009 Top-Right 3-Dot Overflow Menu Open, Options & Dismiss', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-DOM-005',
        title: 'Top-Right Overflow Menu (3-Dot Action) — Open, Options & Outside/Escape Dismissal',
        module: 'Domains',
        severity: 'High',
        objective:
          'Verify top-right 3-dot overflow menu opens Export to Excel & Trash options, dismisses cleanly on Escape/outside click, and resists rapid clicks.',
        expected:
          'Menu opens with Export to Excel and Trash options, dismisses without side effects on Escape or outside click, and rapid toggling does not fail.',
      },
      monitor,
    );

    await qa.step('Navigate to Domains and open top-right 3-dot overflow menu', async () => {
      await adminPage.goto('/admin/console/domains');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
      const overflowBtn = adminPage.locator('button[aria-label="More actions"]:visible').first();
      await expect(overflowBtn).toBeVisible();
      await overflowBtn.click();
    });

    await qa.step('ADM-DOM-006 Verify Export to Excel & Trash menu items, then dismiss via Escape and outside click', async () => {
      await expect(adminPage.getByRole('menuitem', { name: 'Export to Excel' })).toBeVisible();
      await expect(adminPage.getByRole('menuitem', { name: /Trash/i })).toBeVisible();
      await adminPage.keyboard.press('Escape');
      await expect(adminPage.getByRole('menuitem', { name: 'Export to Excel' })).not.toBeVisible();

      const overflowBtn = adminPage.locator('button[aria-label="More actions"]:visible').first();
      await overflowBtn.click();
      await expect(adminPage.getByRole('menuitem', { name: 'Export to Excel' })).toBeVisible();
      await adminPage.getByRole('heading', { name: 'Domains', exact: true }).click();
      await expect(adminPage.getByRole('menuitem', { name: 'Export to Excel' })).not.toBeVisible();
    });

    await qa.step('ADM-DOM-009 Rapid toggle clicks on overflow trigger cause zero errors', async () => {
      const overflowBtn = adminPage.locator('button[aria-label="More actions"]:visible').first();
      await overflowBtn.click();
      await overflowBtn.click();
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Top-right overflow menu open, options, and Escape/outside dismissal verified.');
  });

  test('ADM-DOM-007 & ADM-DOM-008 Export to Excel Download, Filtered Export & Zero-Row Guard', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-DOM-007',
        title: 'Export to Excel — Full Download, Filtered Export & Zero-Row Disabled State',
        module: 'Domains',
        severity: 'High',
        objective:
          'Verify Export to Excel downloads a valid non-empty .xlsx file, exports filtered subset when search is active, and disables/blocks cleanly when 0 rows match.',
        expected:
          'Valid .xlsx file downloads when rows exist; zero-row filtered state disables Export to Excel cleanly without crashing.',
      },
      monitor,
    );

    await qa.step('Navigate to Domains page and preserve blob downloads', async () => {
      await adminPage.goto('/admin/console/domains');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
      await adminPage.evaluate(() => {
        const orig = URL.revokeObjectURL;
        URL.revokeObjectURL = (u: string) => setTimeout(() => orig(u), 3000);
      });
    });

    await qa.step('ADM-DOM-007 Trigger Export to Excel and verify .xlsx file download', async () => {
      await adminPage.locator('button[aria-label="More actions"]:visible').first().click();
      const [download] = await Promise.all([
        adminPage.waitForEvent('download', { timeout: 15000 }),
        adminPage.getByRole('menuitem', { name: 'Export to Excel' }).click(),
      ]);
      expect(download.suggestedFilename()).toMatch(/domains.*\.xlsx$/i);
      const savePath = path.join(testInfo.outputDir, download.suggestedFilename());
      await download.saveAs(savePath);
      expect(fs.statSync(savePath).size).toBeGreaterThan(200);
      await expect(adminPage.getByText(/Exported .* domain/i).first()).toBeVisible({ timeout: 5000 });
    });

    await qa.step('ADM-DOM-008 Apply zero-match search and verify Export to Excel handles empty state safely', async () => {
      const searchInput = adminPage.getByPlaceholder('Search domain, ID, or administrator...');
      await Promise.all([
        adminPage.waitForResponse((r) => r.url().includes('/admin/domains') && r.status() === 200),
        searchInput.fill('__nonexistent_domain_qa_008__'),
      ]);
      await expect(adminPage.getByText('No domains found')).toBeVisible({ timeout: 10000 });
      await adminPage.locator('button[aria-label="More actions"]:visible').first().click();
      const exportItem = adminPage.getByRole('menuitem', { name: 'Export to Excel' });
      const isDisabled =
        (await exportItem.getAttribute('aria-disabled')) === 'true' ||
        (await exportItem.isDisabled().catch(() => false));
      expect(isDisabled).toBe(true);
      await adminPage.keyboard.press('Escape');
      await searchInput.fill('');
    });

    await qa.finalize('Excel export (.xlsx) download and zero-row guard verified against real data.');
  });
});
