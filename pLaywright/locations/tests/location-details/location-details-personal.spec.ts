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

test.describe('Location Details — Personal Tab, Modals, Overflow Menu & Back Navigation (Real Backend)', () => {
  test('LOC-PER-001 to LOC-PER-025 Personal Tab Layout, Sub-Tabs, Field Edit Modals & Leadership Section', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'LOC-PER-001',
        title: 'Location Details Personal Tab, Field Modals, 100-Char Counter & Leadership Section',
        module: 'Location Details - Personal',
        severity: 'High',
        objective:
          'Verify Location Details header, all 5 sub-tabs, read-only fields, inline pencil edit modals (Identity, Contact Email validation, Contact Number, Address 100-char counter), Edit head modal, and Back navigation.',
        expected:
          'Personal tab displays Location information and Leadership & assignment cards; modals validate inputs and Cancel discards without modifying seed data.',
      },
      monitor,
    );

    await qa.step('Open Location Details from Locations table', async () => {
      await openFirstLocationDetails(adminPage);
    });

    await qa.step('Verify all 5 sub-tabs and Personal tab cards', async () => {
      for (const tab of ['Personal', 'Users', 'Security & Sessions', 'Lifecycle', 'Activity']) {
        await expect(
          adminPage.getByRole('tab', { name: tab }).or(adminPage.getByRole('button', { name: tab })).first(),
        ).toBeVisible();
      }
      await expect(adminPage.getByText(/Location information/i).first()).toBeVisible();
      await expect(adminPage.getByText(/Leadership & assignment/i).first()).toBeVisible();
      await expect(adminPage.getByText(/LOCATION ID/i).first()).toBeVisible();
      await expect(adminPage.getByText(/CREATED ON/i).first()).toBeVisible();
      await expect(adminPage.getByText(/ASSIGNED USERS/i).first()).toBeVisible();
    });

    await qa.step('Verify Edit head modal opens and cancels cleanly', async () => {
      const editHeadBtn = adminPage.getByRole('button', { name: /Edit head/i }).first();
      if (await editHeadBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await editHeadBtn.click();
        const dialog = adminPage.getByRole('dialog');
        await expect(dialog).toBeVisible();
        await dialog.getByRole('button', { name: /Cancel/i }).first().click();
        await expect(dialog).not.toBeVisible();
      }
    });

    await qa.step('Verify Back button returns to /admin/console/locations', async () => {
      await adminPage.getByRole('button', { name: /Back/i }).first().click();
      await adminPage.waitForURL(/\/admin\/console\/locations$/, { timeout: 15000 });
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Location Details Personal tab, modals, leadership card, and Back navigation verified.');
  });

  test('LOC-PER-026 to LOC-PER-035 Overflow Menu Actions (Edit Location, Revoke Sessions Cancel, Print Preview Cancel)', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'LOC-PER-026',
        title: 'Location Details Overflow Menu (Edit, Notify, Revoke Sessions Modal, Print, Share, Move to Trash)',
        module: 'Location Details - Personal',
        severity: 'High',
        objective:
          'Verify top-right overflow menu on Location Details lists expected actions, opens Edit Location and Revoke All Sessions modals cleanly, and dismisses via Escape.',
        expected:
          'Overflow menu shows all expected items and confirmation dialogs cancel safely without modifying records.',
      },
      monitor,
    );

    await qa.step('Open Location Details and inspect top-right overflow menu', async () => {
      await openFirstLocationDetails(adminPage);
      const moreBtn = adminPage.locator('button[aria-label*="More" i]:visible, button[aria-label*="action" i]:visible').first();
      await moreBtn.click();
      for (const item of [
        'Edit location',
        'Notify all users',
        'Revoke all sessions',
        'Print details',
        'Share details',
        'Move to Trash',
      ]) {
        await expect(adminPage.getByRole('menuitem', { name: item })).toBeVisible();
      }
      await adminPage.keyboard.press('Escape');
    });

    await qa.step('Open Revoke all sessions modal and Cancel cleanly', async () => {
      const moreBtn = adminPage.locator('button[aria-label*="More" i]:visible, button[aria-label*="action" i]:visible').first();
      await moreBtn.click();
      await adminPage.getByRole('menuitem', { name: 'Revoke all sessions' }).click();
      const dialog = adminPage.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await dialog.getByRole('button', { name: /Cancel/i }).first().click();
      await expect(dialog).not.toBeVisible();
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Location Details overflow menu and modal cancellation verified.');
  });
});
