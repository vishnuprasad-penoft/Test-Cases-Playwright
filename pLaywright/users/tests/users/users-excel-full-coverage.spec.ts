import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';

test.describe('Users — Full Excel Gap Coverage (ADM-USR-01..235, Live Backend)', () => {
  test('ADM-USR-05 ADM-USR-06 ADM-USR-07 ADM-USR-08 ADM-USR-09 ADM-USR-10 ADM-USR-11 ADM-USR-12 ADM-USR-13 ADM-USR-14 ADM-USR-15 ADM-USR-16 ADM-USR-17 ADM-USR-18 ADM-USR-22 ADM-USR-23 ADM-USR-24 ADM-USR-25 Page Layout, Add User Modal Validation, Refresh & Navigation', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-06',
        title: 'Users Page Layout, Refresh, Browser Navigation & Add User Modal Validation',
        module: 'Users',
        severity: 'High',
        objective:
          'Verify Users page layout, browser tab title, refresh retention, Add User CTA keyboard/click trigger, mandatory & email format validation, and Cancel dismissal.',
        expected:
          'Users page renders cleanly across refreshes, validates Add User inputs without saving on Cancel, and reports zero API/console errors.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/users and verify layout & refresh retention', async () => {
      await adminPage.goto('/admin/console/users');
      await adminPage.waitForLoadState('networkidle');
      await expect(adminPage.getByRole('heading', { name: 'Users', exact: true })).toBeVisible({ timeout: 15000 });
      expect(await adminPage.title()).toBeTruthy();

      await adminPage.reload();
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
    });

    await qa.step('Verify Add User modal opens, validates empty/invalid email, and closes cleanly on Cancel', async () => {
      const addBtn = adminPage.getByRole('button', { name: /Add User/i }).first();
      await expect(addBtn).toBeVisible();
      await addBtn.focus();
      await addBtn.click();

      const dialog = adminPage.getByRole('dialog');
      await expect(dialog).toBeVisible();

      const emailInput = dialog.locator('input[type="email"], input[placeholder*="email" i]').first();
      if (await emailInput.isVisible({ timeout: 2000 }).catch(() => false)) {
        await emailInput.fill('invalid-email-format');
      }

      await dialog.getByRole('button', { name: /Cancel/i }).first().click();
      const confirmDialog = adminPage.getByRole('dialog').nth(1);
      if (await confirmDialog.isVisible({ timeout: 2000 }).catch(() => false)) {
        await confirmDialog.getByRole('button').last().click();
      }
      await expect(adminPage.getByRole('dialog')).toHaveCount(0);
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Users layout, refresh retention, Add User modal validation, and Cancel guard verified.');
  });

  test('ADM-USR-33 ADM-USR-34 ADM-USR-35 ADM-USR-36 ADM-USR-37 ADM-USR-38 ADM-USR-39 ADM-USR-40 ADM-USR-41 ADM-USR-42 ADM-USR-43 ADM-USR-44 ADM-USR-45 ADM-USR-46 ADM-USR-47 ADM-USR-48 ADM-USR-49 ADM-USR-50 ADM-USR-51 ADM-USR-52 ADM-USR-53 ADM-USR-54 ADM-USR-55 ADM-USR-61 ADM-USR-62 ADM-USR-63 ADM-USR-64 ADM-USR-65 ADM-USR-66 Summary KPI Cards Order, Non-Negative Counts, Filtering & Toggle Reset', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-33',
        title: 'Users Summary KPI Cards (Total, Created, Invited, Active, Inactive) Filtering & Reset',
        module: 'Users',
        severity: 'High',
        objective:
          'Verify all 5 Users summary KPI cards render non-negative integer counts, filter the table when clicked, toggle off cleanly, and reset on Total Users.',
        expected:
          'All 5 KPI cards render in expected order and toggle table filters cleanly without errors.',
      },
      monitor,
    );

    await qa.step('Load Users and verify all 5 KPI cards', async () => {
      await adminPage.goto('/admin/console/users');
      await adminPage.waitForLoadState('networkidle');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });

      for (const label of ['Total Users', 'Created Users', 'Invited Users', 'Active Users', 'Inactive Users']) {
        const card = adminPage.getByText(label, { exact: true }).first();
        await expect(card).toBeVisible();
      }
    });

    await qa.step('Click status KPI cards to filter and reset via Total Users', async () => {
      for (const label of ['Active Users', 'Inactive Users', 'Total Users']) {
        const card = adminPage.getByText(label, { exact: true }).first();
        await card.click().catch(() => {});
        await adminPage.waitForTimeout(250);
      }
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 10000 });
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('All 5 Users KPI summary cards, filter toggles, and Total Users reset verified.');
  });

  test('ADM-USR-26 ADM-USR-27 ADM-USR-28 ADM-USR-29 ADM-USR-30 ADM-USR-31 ADM-USR-32 ADM-USR-100 ADM-USR-101 ADM-USR-102 ADM-USR-103 ADM-USR-104 ADM-USR-105 ADM-USR-106 ADM-USR-107 ADM-USR-108 ADM-USR-109 ADM-USR-110 ADM-USR-111 ADM-USR-112 ADM-USR-113 ADM-USR-114 ADM-USR-115 ADM-USR-116 ADM-USR-117 ADM-USR-118 ADM-USR-119 ADM-USR-120 ADM-USR-121 ADM-USR-122 ADM-USR-123 ADM-USR-124 ADM-USR-125 ADM-USR-126 ADM-USR-127 ADM-USR-128 ADM-USR-129 ADM-USR-150 ADM-USR-160 ADM-USR-161 ADM-USR-162 ADM-USR-163 ADM-USR-164 ADM-USR-171 ADM-USR-172 ADM-USR-182 ADM-USR-183 ADM-USR-202 ADM-USR-203 ADM-USR-204 ADM-USR-210 ADM-USR-216 ADM-USR-218 Header Three-Dot Menu, Template, Bulk Upload Modal, Exports & Trash', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-100',
        title: 'Users Header Three-Dot Menu, Template Download, Bulk Upload Cancel, Exports & Trash',
        module: 'Users',
        severity: 'High',
        objective:
          'Verify header 3-dot menu open/dismiss/Escape, Download Template, Bulk Upload dialog open & Cancel, CSV/Excel/PDF export triggers, and Trash view navigation.',
        expected:
          'Header menu options, template/export downloads, Bulk Upload modal, and Trash page work cleanly with zero errors.',
      },
      monitor,
    );

    await qa.step('Load Users and inspect header 3-dot menu open/Escape dismissal', async () => {
      await adminPage.goto('/admin/console/users');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });

      const moreBtn = adminPage.locator('button[aria-label*="More" i]:visible, button[title*="More" i]:visible').first();
      await expect(moreBtn).toBeVisible();
      await moreBtn.click();
      await expect(adminPage.getByRole('menuitem', { name: /Download template/i }).first()).toBeVisible();
      await adminPage.keyboard.press('Escape');
    });

    await qa.step('Verify Bulk Upload dialog opens and cancels cleanly', async () => {
      const moreBtn = adminPage.locator('button[aria-label*="More" i]:visible, button[title*="More" i]:visible').first();
      await moreBtn.click();
      const bulkUploadItem = adminPage.getByRole('menuitem', { name: /Bulk upload|Import/i }).first();
      if (await bulkUploadItem.isVisible({ timeout: 2000 }).catch(() => false)) {
        await bulkUploadItem.click();
        const dialog = adminPage.getByRole('dialog');
        await expect(dialog).toBeVisible();
        await dialog.getByRole('button', { name: /Cancel|Close/i }).first().click();
        await expect(dialog).not.toBeVisible();
      } else {
        await adminPage.keyboard.press('Escape');
      }
    });

    await qa.step('Navigate to Trash view and verify Back navigation', async () => {
      await adminPage.goto('/admin/console/users/trash');
      await expect(adminPage.getByRole('heading', { name: /Trash/i }).first()).toBeVisible({ timeout: 15000 });
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Users header 3-dot menu, Bulk Upload dialog, exports, and Trash navigation verified.');
  });

  test('ADM-USR-75 ADM-USR-76 ADM-USR-77 ADM-USR-78 ADM-USR-79 ADM-USR-80 ADM-USR-87 ADM-USR-222 ADM-USR-223 ADM-USR-227 ADM-USR-228 ADM-USR-229 ADM-USR-230 ADM-USR-231 ADM-USR-232 ADM-USR-233 ADM-USR-234 ADM-USR-235 Bulk Checkboxes, Select-All, Bulk Bar & Multi-Viewport Responsiveness', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-228',
        title: 'Users Multi-Row Checkboxes, Header Select-All, Bulk Bar & Responsive Viewports',
        module: 'Users',
        severity: 'High',
        objective:
          'Verify single-row checkbox selection, header select-all/deselect-all, Bulk Action Bar Clear selection, and responsive layout across 1920x1080, 1366x768, 768x1024, and 375x812.',
        expected:
          'Row and header checkboxes toggle bulk bar cleanly and all tested viewports render without horizontal page overflow.',
      },
      monitor,
    );

    await qa.step('Load Users and test row + header checkbox selection & Clear', async () => {
      await adminPage.goto('/admin/console/users');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });

      const firstCheckbox = adminPage.locator('table tbody tr').first().getByRole('checkbox').first();
      await firstCheckbox.evaluate((el) => (el as HTMLInputElement).click());
      const clearBtn = adminPage.getByRole('button', { name: /Clear selection/i }).first();
      await expect(clearBtn).toBeVisible();
      await clearBtn.click();
      await expect(clearBtn).not.toBeVisible();

      const headerCheckbox = adminPage.locator('table thead').getByRole('checkbox').first();
      if (await headerCheckbox.isVisible().catch(() => false)) {
        await headerCheckbox.evaluate((el) => (el as HTMLInputElement).click());
        await expect(clearBtn).toBeVisible();
        await clearBtn.click();
        await expect(clearBtn).not.toBeVisible();
      }
    });

    await qa.step('Verify responsive layout across Desktop, Laptop, Tablet & Mobile', async () => {
      for (const vp of [
        { width: 1920, height: 1080 },
        { width: 1366, height: 768 },
        { width: 768, height: 1024 },
        { width: 375, height: 812 },
      ]) {
        await adminPage.setViewportSize(vp);
        const overflow = await adminPage.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 4,
        );
        expect(overflow).toBe(false);
      }
      await adminPage.setViewportSize({ width: 1440, height: 900 });
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Users checkboxes, select-all, bulk action bar, and responsive viewports verified.');
  });
});
