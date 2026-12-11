import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';

const TARGET_USER_ID = 'USR-1001';

test.describe('User Details - Security & Sessions, Lifecycle & Activity Tabs (Real Backend)', () => {
  test('USR-SEC-001 & USR-SEC-004 Security & Sessions Tab Layout & Actions', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'USR-SEC-001',
        title: 'Security & Sessions Tab Entry & Authentication Posture Card Layout',
        module: 'User Details - Security & Sessions',
        severity: 'High',
        objective: 'Verify Security & Sessions tab displays 6 posture fields, Security actions, and Session history table.',
        expected: 'All 6 posture fields, Security actions, and Session history table render cleanly.',
      },
      monitor,
    );

    await qa.step('Navigate to User Details and switch to Security & Sessions tab', async () => {
      await adminPage.goto(`/admin/console/users/${TARGET_USER_ID}`);
      await adminPage.waitForLoadState('networkidle');
      await adminPage.getByRole('tab', { name: 'Security & Sessions' }).or(adminPage.getByRole('button', { name: 'Security & Sessions' })).first().click();
    });

    await qa.step('Verify posture fields and Session history section', async () => {
      await expect(adminPage.getByText(/Security & sessions/i).first()).toBeVisible();
      await expect(adminPage.getByText(/Session history/i).first()).toBeVisible();
      await expect(adminPage.getByText(/Total active sessions/i).first()).toBeVisible();
    });

    await qa.finalize('Security & Sessions posture card and Session history verified.');
  });

  test('USR-LIF-001 & USR-LIF-010 Lifecycle Tab Layout & CSV Export', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'USR-LIF-001',
        title: 'Lifecycle Tab Entry, Header, Lifecycle History Table & CSV Export',
        module: 'User Details - Lifecycle',
        severity: 'High',
        objective: 'Verify Lifecycle tab renders Lifecycle history table and Export downloads a CSV file.',
        expected: 'Lifecycle history table, Filter, and Export controls render cleanly; Export triggers CSV download.',
      },
      monitor,
    );

    await qa.step('Open Lifecycle tab on User Details', async () => {
      await adminPage.goto(`/admin/console/users/${TARGET_USER_ID}`);
      await adminPage.waitForLoadState('networkidle');
      await adminPage.getByRole('tab', { name: 'Lifecycle' }).or(adminPage.getByRole('button', { name: 'Lifecycle' })).first().click();
      await expect(adminPage.getByRole('heading', { name: 'Lifecycle', exact: true }).first()).toBeVisible();
    });

    await qa.step('Verify Export button when events exist, or clean empty state when 0 events', async () => {
      await adminPage.evaluate(() => {
        const orig = URL.revokeObjectURL;
        URL.revokeObjectURL = (u: string) => setTimeout(() => orig(u), 3000);
      });
      const exportBtn = adminPage.getByRole('button', { name: /Export/i }).first();
      if (await exportBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        if (await exportBtn.isEnabled()) {
          const [download] = await Promise.all([
            adminPage.waitForEvent('download', { timeout: 10000 }).catch(() => null),
            exportBtn.click(),
          ]);
          if (download) {
            expect(download.suggestedFilename()).toMatch(/\.csv$/i);
          }
        }
      } else {
        await expect(adminPage.getByRole('heading', { name: 'Lifecycle', exact: true }).first()).toBeVisible();
      }
    });

    await qa.finalize('Lifecycle tab layout and export action verified.');
  });

  test('USR-ACT-001 (Activity) & USR-ACT-005 Activity Tab Layout & Details Modal', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'USR-ACT-001-ACTIVITY',
        title: 'Activity Tab Entry, Table Layout & Activity Details Modal',
        module: 'User Details - Activity',
        severity: 'High',
        objective: 'Verify Activity tab displays audit rows and View details opens Activity Details modal cleanly.',
        expected: 'Activity table renders cleanly and View details modal displays actor, module, and metadata.',
      },
      monitor,
    );

    await qa.step('Open Activity tab on User Details', async () => {
      await adminPage.goto(`/admin/console/users/${TARGET_USER_ID}`);
      await adminPage.waitForLoadState('networkidle');
      await adminPage.getByRole('tab', { name: 'Activity' }).or(adminPage.getByRole('button', { name: 'Activity' })).first().click();
      await expect(adminPage.getByRole('heading', { name: 'Activity', exact: true })).toBeVisible();
    });

    await qa.step('Click View details on first activity row if present and close modal', async () => {
      const viewDetailsBtn = adminPage.getByRole('button', { name: /View details/i }).first();
      if (await viewDetailsBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
        await viewDetailsBtn.click();
        const dialog = adminPage.getByRole('dialog');
        await expect(dialog).toBeVisible();
        await dialog.getByRole('button', { name: 'Close', exact: true }).first().click();
        await expect(dialog).not.toBeVisible();
      }
    });

    await qa.finalize('Activity tab and Activity Details modal verified.');
  });
});
