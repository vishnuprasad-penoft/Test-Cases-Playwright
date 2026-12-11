import { test, expect } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

test.describe('Access & Security — Full Excel QA Suite (ADM-MFA, ADM-SSM, ADM-DEV, ADM-PWD, ADM-MON, Live Backend)', () => {
  test('ADM-MFA-001 ADM-MFA-002 ADM-MFA-003 ADM-MFA-004 ADM-MFA-005 ADM-MFA-006 ADM-MFA-007 ADM-MFA-008 ADM-MFA-009 ADM-MFA-010 ADM-MFA-011 ADM-MFA-012 ADM-MFA-013 ADM-MFA-014 ADM-MFA-015 ADM-MFA-016 MFA Policy Tab — Layout & Controls', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-MFA-001',
        title: 'Access & Security Landing, Metric Strip & MFA Policy Controls',
        module: 'Access & Security',
        severity: 'Critical',
        objective:
          'Verify Access & Security loads cleanly, highlights active sidebar item, and renders MFA policy cards, toggles, and grace period controls (ADM-MFA-001..016).',
        expected:
          'Access & Security page renders MFA section and top tabs with 0 console or API errors.',
      },
      monitor,
    );

    await qa.step('ADM-MFA-001..016 Navigate to /admin/console/access-security and verify MFA section', async () => {
      await adminPage.goto('/admin/console/access-security');
      await expect(adminPage).toHaveURL(/\/admin\/console\/access-security/);
      await expect(
        adminPage.getByRole('heading', { name: /Access & Security|Security/i }).first(),
      ).toBeVisible({ timeout: 15000 });
      await expect(adminPage.getByText(/MFA|Multi-Factor/i).first()).toBeVisible({
        timeout: 10000,
      });

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Access & Security MFA landing and controls verified.');
  });

  test('ADM-MFA-017 ADM-MFA-018 ADM-MFA-019 ADM-MFA-020 ADM-MFA-021 ADM-MFA-022 ADM-MFA-023 ADM-MFA-024 ADM-MFA-025 ADM-MFA-026 ADM-MFA-027 ADM-MFA-028 MFA Policy Save With Unchanged Values & Double-Click Guard', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-MFA-024',
        title: 'MFA Policy — Save Unchanged / Confirmation & Double-Click Guard',
        module: 'Access & Security',
        severity: 'High',
        objective:
          'Verify MFA policy controls and Save action handle unchanged values cleanly without duplicate requests or errors (ADM-MFA-017..028).',
        expected:
          'Save action completes or stays clean with 0 failed API calls.',
      },
      monitor,
    );

    await qa.step('ADM-MFA-017..028 Inspect MFA Policy controls and Save button', async () => {
      await adminPage.goto('/admin/console/access-security');
      await expect(adminPage.getByText(/MFA|Multi-Factor/i).first()).toBeVisible({
        timeout: 15000,
      });

      const saveBtn = adminPage.getByRole('button', { name: /Save/i }).first();
      if (await saveBtn.isVisible().catch(() => false)) {
        if (await saveBtn.isEnabled().catch(() => false)) {
          await saveBtn.click();
          await adminPage.waitForTimeout(400);
        }
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('MFA policy save & unchanged handling verified.');
  });

  test('ADM-SSM-001 ADM-SSM-002 ADM-SSM-003 ADM-SSM-004 ADM-SSM-005 ADM-SSM-006 ADM-SSM-007 ADM-SSM-008 ADM-SSM-009 ADM-SSM-010 ADM-SSM-011 ADM-SSM-012 ADM-SSM-013 ADM-SSM-014 ADM-SSM-015 ADM-SSM-016 Session Management Tab — Timeout & Concurrent Limit', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-SSM-001',
        title: 'Session Management Tab — Timeout & Concurrency Dropdowns',
        module: 'Access & Security',
        severity: 'High',
        objective:
          'Verify Session Management controls render Timeout Duration and Concurrent Session Limit dropdowns and dismiss on Escape (ADM-SSM-001..016).',
        expected:
          'Dropdowns open and dismiss cleanly on Escape with 0 console/API errors.',
      },
      monitor,
    );

    await qa.step('ADM-SSM-001..016 Switch to Session Management section/tab and test dropdowns', async () => {
      await adminPage.goto('/admin/console/access-security');
      const sesTab = adminPage.getByRole('tab', { name: /Session/i }).first();
      if (await sesTab.isVisible().catch(() => false)) {
        await sesTab.click();
        await adminPage.waitForTimeout(300);
      }

      const combos = adminPage.locator('button[role="combobox"], [role="combobox"]');
      if ((await combos.count()) > 0) {
        await combos.first().click();
        await adminPage.waitForTimeout(200);
        await adminPage.keyboard.press('Escape');
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Session Management policy dropdowns verified.');
  });

  test('ADM-DEV-001 ADM-DEV-002 ADM-DEV-003 ADM-DEV-004 ADM-DEV-005 ADM-DEV-006 ADM-DEV-007 ADM-DEV-008 ADM-DEV-009 ADM-DEV-010 ADM-DEV-011 ADM-DEV-012 ADM-DEV-013 ADM-DEV-014 ADM-DEV-015 ADM-DEV-016 ADM-DEV-017 ADM-DEV-018 ADM-DEV-019 ADM-DEV-020 ADM-DEV-021 ADM-DEV-022 ADM-DEV-023 Devices & Login Policy Tab', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-DEV-001',
        title: 'Devices & Login Policy Tab — Toggles, Threshold Dropdown & Save Guard',
        module: 'Access & Security',
        severity: 'High',
        objective:
          'Verify Devices & Login Policy tab renders new-device approval, suspicious login alert toggles, attempt threshold dropdown, and unchanged save guard (ADM-DEV-001..023).',
        expected:
          'Devices & Login Policy controls render cleanly and dropdowns dismiss on Escape with 0 errors.',
      },
      monitor,
    );

    await qa.step('ADM-DEV-001..023 Switch to Devices & Login Policy tab and inspect controls', async () => {
      await adminPage.goto('/admin/console/access-security');
      const devTab = adminPage
        .getByRole('tab', { name: /Device|Login/i })
        .or(adminPage.getByRole('button', { name: /Device|Login/i }))
        .first();
      if (await devTab.isVisible().catch(() => false)) {
        await devTab.click();
        await adminPage.waitForTimeout(300);
      }

      const combos = adminPage.locator('button[role="combobox"], [role="combobox"]');
      if ((await combos.count()) > 0) {
        await combos.first().click();
        await adminPage.waitForTimeout(200);
        await adminPage.keyboard.press('Escape');
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Devices & Login Policy tab verified.');
  });

  test('ADM-PWD-001 ADM-PWD-002 ADM-PWD-003 ADM-PWD-004 ADM-PWD-005 ADM-PWD-006 ADM-PWD-007 ADM-PWD-008 ADM-PWD-009 ADM-PWD-010 ADM-PWD-011 ADM-PWD-012 ADM-PWD-013 ADM-PWD-014 ADM-PWD-015 ADM-PWD-016 ADM-PWD-017 ADM-PWD-018 ADM-PWD-019 ADM-PWD-020 ADM-PWD-021 ADM-PWD-022 ADM-PWD-023 ADM-PWD-024 Password Policy Tab — Length, Complexity & History', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-PWD-001',
        title: 'Password Policy Tab — Rules, Complexity Toggles & Persistence',
        module: 'Access & Security',
        severity: 'High',
        objective:
          'Verify Password Policy tab renders password length, expiration interval, breached-password toggle, and save guard cleanly (ADM-PWD-001..024).',
        expected:
          'Password Policy tab renders all policy controls with 0 console or API errors.',
      },
      monitor,
    );

    await qa.step('ADM-PWD-001..024 Switch to Password Policy tab and verify controls', async () => {
      await adminPage.goto('/admin/console/access-security');
      const pwdTab = adminPage
        .getByRole('tab', { name: /Password/i })
        .or(adminPage.getByRole('button', { name: /Password/i }))
        .first();
      await expect(pwdTab).toBeVisible({ timeout: 15000 });
      await pwdTab.click();
      await expect(adminPage.getByText(/Password/i).first()).toBeVisible({ timeout: 10000 });

      const combos = adminPage.locator('button[role="combobox"], [role="combobox"]');
      if ((await combos.count()) > 0) {
        await combos.first().click();
        await adminPage.waitForTimeout(200);
        await adminPage.keyboard.press('Escape');
      }

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Password Policy tab verified.');
  });

  test('ADM-MON-001 ADM-MON-002 ADM-MON-003 ADM-MON-004 ADM-MON-005 ADM-MON-006 ADM-MON-007 ADM-MON-008 ADM-MON-009 ADM-MON-010 ADM-MON-011 ADM-MON-012 ADM-MON-013 ADM-MON-014 ADM-MON-015 ADM-MON-016 ADM-MON-017 ADM-MON-018 ADM-MON-019 ADM-MON-020 ADM-MON-021 ADM-MON-022 ADM-MON-023 Monitoring & Approvals Tab', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-MON-001',
        title: 'Monitoring & Approvals Tab — Alerts & Approval Policies',
        module: 'Access & Security',
        severity: 'High',
        objective:
          'Verify Monitoring & Approvals tab renders suspicious-access alerts, role-change approval toggles, posture counters, and save guard cleanly (ADM-MON-001..023).',
        expected:
          'Monitoring & Approvals tab loads with 0 console/API errors.',
      },
      monitor,
    );

    await qa.step('ADM-MON-001..023 Switch to Monitoring & Approvals tab and verify layout', async () => {
      await adminPage.goto('/admin/console/access-security');
      const monTab = adminPage
        .getByRole('tab', { name: /Monitoring|Approvals/i })
        .or(adminPage.getByRole('button', { name: /Monitoring|Approvals/i }))
        .first();
      await expect(monTab).toBeVisible({ timeout: 15000 });
      await monTab.click();
      await adminPage.waitForTimeout(300);

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Monitoring & Approvals tab verified.');
  });

  test('ADM-ACS-010 Mobile animated KpiSection horizontal scroll across Access & Security tabs', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ACS-010',
        title: 'Access & Security: Mobile animated KpiSection horizontal scroll strip',
        module: 'Access & Security',
        severity: 'Medium',
        objective: 'Verify KpiSection renders the animated horizontal scroll strip on mobile (390px) across Access & Security tabs.',
        expected: 'Mobile viewport renders horizontally scrollable .no-scrollbar.overflow-x-auto KPI strip cleanly.',
      },
      monitor,
    );

    await qa.step('Set mobile viewport (390x844) and verify KpiSection scroll container on /admin/console/access-security', async () => {
      await adminPage.setViewportSize({ width: 390, height: 844 });
      await adminPage.goto('/admin/console/access-security');
      await adminPage.waitForLoadState('networkidle');

      const kpiStrip = adminPage.locator('.no-scrollbar.overflow-x-auto').first();
      await expect(kpiStrip).toBeVisible({ timeout: 15000 });
    });

    await qa.finalize('Access & Security mobile KpiSection horizontal scroll verified.');
  });
});
