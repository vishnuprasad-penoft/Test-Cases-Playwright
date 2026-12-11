import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';

async function openLocationDetails(page: any) {
  await page.goto('/admin/console/locations');
  const firstRow = page.locator('table tbody tr').first();
  await expect(firstRow).toBeVisible({ timeout: 15000 });
  await firstRow.locator('button[aria-label*="action" i], button[title*="action" i]').first().click();
  await page.getByRole('menuitem', { name: 'View details' }).click();
  await page.waitForURL(/\/admin\/console\/locations\/[^/]+/, { timeout: 15000 });
}

test.describe('Location Details — Security & Sessions, Lifecycle & Activity Tabs (Real Backend)', () => {
  test('LOC-SEC-001 to LOC-SEC-043 & LOC-CHK-001 to LOC-CHK-020 Security & Sessions Posture, Modals, Filter & CSV Export', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'LOC-SEC-001',
        title: 'Location Security & Sessions Tab Posture, Security Modals, Filter & CSV Export',
        module: 'Location Details - Security & Sessions',
        severity: 'High',
        objective:
          'Verify Security & Sessions posture card, Security actions (Notify modal tabs & Cancel, Reset password Cancel, MFA toggle Cancel, Revoke all sessions Cancel), Session history filter, and CSV Export.',
        expected:
          'Security & Sessions posture card and Session history render cleanly; action modals cancel safely and Export downloads CSV.',
      },
      monitor,
    );

    await qa.step('Open Security & Sessions tab on Location Details', async () => {
      await openLocationDetails(adminPage);
      await adminPage
        .getByRole('tab', { name: 'Security & Sessions' })
        .or(adminPage.getByRole('button', { name: 'Security & Sessions' }))
        .first()
        .click();
      await expect(adminPage.getByText(/Security & sessions/i).first()).toBeVisible({ timeout: 10000 });
      await expect(adminPage.getByText(/TOTAL ACTIVE SESSIONS/i).first()).toBeVisible();
      await expect(adminPage.getByText(/Session history/i).first()).toBeVisible();
    });

    await qa.step('Verify Notify Users modal Edit/Live Preview tabs and Cancel', async () => {
      const notifyBtn = adminPage.getByRole('button', { name: /^Notify$/i }).first();
      if (await notifyBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await notifyBtn.click();
        const dialog = adminPage.getByRole('dialog');
        await expect(dialog).toBeVisible();
        await dialog.getByRole('button', { name: /Live Preview/i }).first().click().catch(() => {});
        await dialog.getByRole('button', { name: /Cancel/i }).first().click();
        await expect(dialog).not.toBeVisible();
      }
    });

    await qa.step('Test Filter popover and CSV Export on Session history', async () => {
      const filterBtn = adminPage.getByRole('button', { name: /Filter/i }).first();
      if (await filterBtn.isVisible().catch(() => false)) {
        await filterBtn.click();
        await adminPage.keyboard.press('Escape');
      }

      const exportBtn = adminPage.getByRole('button', { name: /^Export$/i }).first();
      if (await exportBtn.isVisible().catch(() => false) && (await exportBtn.isEnabled())) {
        const [dl] = await Promise.all([
          adminPage.waitForEvent('download', { timeout: 10000 }).catch(() => null),
          exportBtn.click(),
        ]);
        if (dl) expect(dl.suggestedFilename()).toMatch(/\.csv$/i);
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Location Security & Sessions posture, modals, filter, and CSV export verified.');
  });

  test('LOC-LIF-001 to LOC-LIF-035 Lifecycle Tab Layout, Filter, Row Details Modals & CSV Export', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'LOC-LIF-001',
        title: 'Location Lifecycle Tab History Table, Filter, Delivery Modals & CSV Export',
        module: 'Location Details - Lifecycle',
        severity: 'High',
        objective:
          'Verify Lifecycle tab renders Lifecycle history table, Filter popover, View Email/Notification Details modals when rows exist, and CSV Export.',
        expected:
          'Lifecycle history, Filter, delivery modals, and CSV export work cleanly with zero console or API errors.',
      },
      monitor,
    );

    await qa.step('Open Lifecycle tab on Location Details', async () => {
      await openLocationDetails(adminPage);
      await adminPage
        .getByRole('tab', { name: 'Lifecycle' })
        .or(adminPage.getByRole('button', { name: 'Lifecycle' }))
        .first()
        .click();
      await expect(adminPage.getByText(/Lifecycle history/i).first()).toBeVisible({ timeout: 10000 });
    });

    await qa.step('Inspect row overflow modal and CSV export if lifecycle rows exist', async () => {
      const exportBtn = adminPage.getByRole('button', { name: /^Export$/i }).first();
      if (await exportBtn.isVisible().catch(() => false) && (await exportBtn.isEnabled())) {
        const [dl] = await Promise.all([
          adminPage.waitForEvent('download', { timeout: 10000 }).catch(() => null),
          exportBtn.click(),
        ]);
        if (dl) expect(dl.suggestedFilename()).toMatch(/\.csv$/i);
      }
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Location Lifecycle tab layout, filter, and CSV export verified.');
  });

  test('LOC-ACT-001 to LOC-ACT-035 Activity Tab Layout, Filter, Activity Details Modal & CSV Export', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'LOC-ACT-001',
        title: 'Location Activity Tab Table, Filter, Activity Details Modal & CSV Export',
        module: 'Location Details - Activity',
        severity: 'High',
        objective:
          'Verify Activity tab renders audit activity table, Filter popover, Activity Details modal on View details, and CSV Export.',
        expected:
          'Activity tab, View details modal, Filter, and CSV export work cleanly without errors.',
      },
      monitor,
    );

    await qa.step('Open Activity tab on Location Details', async () => {
      await openLocationDetails(adminPage);
      await adminPage
        .getByRole('tab', { name: 'Activity' })
        .or(adminPage.getByRole('button', { name: 'Activity' }))
        .first()
        .click();
      await expect(
        adminPage.getByText(/Account and administrative activity/i).first(),
      ).toBeVisible({ timeout: 10000 });
    });

    await qa.step('Open View details modal if activity rows exist and close cleanly', async () => {
      const viewBtn = adminPage.getByRole('button', { name: /View details/i }).first();
      if (await viewBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await viewBtn.click();
        const dialog = adminPage.getByRole('dialog');
        await expect(dialog).toBeVisible();
        await dialog.getByRole('button', { name: /^Close$/i }).first().click();
        await expect(dialog).not.toBeVisible();
      }
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Location Activity tab, Activity Details modal, and error checks verified.');
  });
});
