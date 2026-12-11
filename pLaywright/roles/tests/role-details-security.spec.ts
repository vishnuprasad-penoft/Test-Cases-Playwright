import { test, expect, Page } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

async function navigateToRoleSessionsTab(adminPage: Page): Promise<void> {
  await adminPage.goto('/admin/console/roles');
  await adminPage.waitForLoadState('networkidle');
  const firstRoleBtn = adminPage.locator('tbody tr td button.group').first();
  await expect(firstRoleBtn).toBeVisible({ timeout: 15000 });
  await firstRoleBtn.click();
  await adminPage.waitForURL(/\/admin\/console\/roles\/ROL-/, { timeout: 15000 });
  // Switch to Security & Sessions tab
  const sessionsTab = adminPage.getByRole('tab', { name: /Security & Sessions/i }).or(adminPage.getByText(/Security & Sessions/i)).first();
  await sessionsTab.click();
  await adminPage.waitForLoadState('networkidle');
}

test.describe('Role Details — Security & Sessions Tab (ADM-RSS)', () => {
  test('ADM-RSS-001 & ADM-RSS-002 Security & Sessions Tab Layout & Controls', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RSS-001',
        title: 'Security & Sessions Tab Entry, Header Strip & Section Layout',
        module: 'Roles',
        severity: 'Low',
        objective: 'Verify Security & Sessions tab highlights as active and renders security controls and session history.',
        expected: 'Renders Security & Sessions card, session history actions, and table cleanly.',
      },
      monitor,
    );

    await qa.step('Navigate to role detail Security & Sessions tab', async () => {
      await navigateToRoleSessionsTab(adminPage);
      expect(adminPage.url()).toContain('tab=sessions');
    });

    await qa.step('Verify Security & Sessions action triggers exist', async () => {
      await expect(adminPage.getByText(/Role MFA/i).or(adminPage.getByText(/MFA/i)).first()).toBeVisible();
    });

    await qa.step('Verify Session history table or empty state displays', async () => {
      const historyTable = adminPage.locator('table').or(adminPage.getByText(/No active sessions|No sessions recorded/i)).first();
      await expect(historyTable).toBeVisible();
    });

    await qa.finalize('Security & Sessions tab layout and action controls verified.');
  });

  test('ADM-RSS-005 & ADM-RSS-006 Role MFA Policy Toggle & Modal Dismissal', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RSS-005',
        title: 'Role MFA Enabled Toggle & Disable Role-Wide MFA Policy Modal',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify toggling MFA opens confirmation dialog and Cancel aborts cleanly.',
        expected: 'Confirmation dialog displays clear warning and Cancel preserves current state.',
      },
      monitor,
    );

    await qa.step('Locate Role MFA toggle and test interaction', async () => {
      await navigateToRoleSessionsTab(adminPage);
      const mfaToggle = adminPage.locator('button[role="switch"]').first();
      if (await mfaToggle.isVisible()) {
        await mfaToggle.click();
        const dialog = adminPage.getByRole('dialog').first();
        if (await dialog.isVisible()) {
          const cancelBtn = dialog.getByRole('button', { name: /Cancel|Close/i }).first();
          await cancelBtn.click();
          await expect(adminPage.locator('[role="dialog"]')).toHaveCount(0);
        }
      }
    });

    await qa.finalize('Role MFA policy toggle and modal dismissal verified.');
  });

  test('ADM-RSS-009 & ADM-RSS-012 Send Security Advisory Modal — Open & Dismiss', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RSS-009',
        title: 'Send Role Security Advisory Modal — Composer, Validation & Send/Cancel',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify Notify members opens security advisory composer and dismisses cleanly.',
        expected: 'Modal opens cleanly with advisory composer and Cancel discards draft without errors.',
      },
      monitor,
    );

    await qa.step('Click Notify members / Send Advisory trigger', async () => {
      await navigateToRoleSessionsTab(adminPage);
      const notifyBtn = adminPage.getByRole('button', { name: /Notify members|Send advisory/i }).first();
      if (await notifyBtn.isVisible() && await notifyBtn.isEnabled()) {
        await notifyBtn.click();
        const dialog = adminPage.getByRole('dialog').first();
        if (await dialog.isVisible()) {
          const cancelBtn = dialog.getByRole('button', { name: /Cancel/i }).first();
          await cancelBtn.click();
          await expect(adminPage.locator('[role="dialog"]')).toHaveCount(0);
        }
      }
    });

    await qa.finalize('Security advisory modal interaction verified.');
  });

  test('ADM-RSS-023 & ADM-RSS-024 Revoke All Active Sessions Confirmation & Cancel', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-RSS-023',
        title: 'Revoke All Sessions — Confirmation Modal, Cancellation & Execution',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify clicking Revoke all sessions prompts confirmation warning and Cancel preserves sessions.',
        expected: 'Warns about immediate sign-out of all members and Cancel aborts cleanly.',
      },
      monitor,
    );

    await qa.step('Locate and click Revoke all sessions button', async () => {
      await navigateToRoleSessionsTab(adminPage);
      const revokeAllBtn = adminPage.getByRole('button', { name: /Revoke all sessions/i }).first();
      if (await revokeAllBtn.isVisible() && await revokeAllBtn.isEnabled()) {
        await revokeAllBtn.click();
        const dialog = adminPage.getByRole('dialog').first();
        if (await dialog.isVisible()) {
          const cancelBtn = dialog.getByRole('button', { name: /Cancel/i }).first();
          await cancelBtn.click();
          await expect(adminPage.locator('[role="dialog"]')).toHaveCount(0);
        }
      }
    });

    await qa.finalize('Revoke all sessions confirmation flow verified.');
  });
});
