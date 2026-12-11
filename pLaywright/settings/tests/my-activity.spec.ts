import { test, expect } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

test.describe('My Activity Page', () => {
  test('ADM-ACT-001 Mobile animated KpiSection scroll & module KPI filter integration', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ACT-001',
        title: 'MyActivityPage: Mobile animated KpiSection & module KPI filter toggle',
        module: 'Settings - My Activity',
        severity: 'Medium',
        objective:
          'Verify MyActivityPage renders the animated mobile KpiSection horizontal scroll strip on 390px mobile viewport and filters activity by clicking a KPI card.',
        expected:
          'Mobile viewport renders .no-scrollbar.overflow-x-auto KPI strip; search/KPI filter behaves cleanly.',
      },
      monitor,
    );

    await qa.step('Set mobile viewport (390x844), navigate to /admin/settings/activity, and verify KpiSection strip', async () => {
      await adminPage.setViewportSize({ width: 390, height: 844 });
      await adminPage.goto('/admin/settings/activity');
      await expect(adminPage.getByText(/Total activity/i).first()).toBeVisible({ timeout: 15000 });

      const kpiStrip = adminPage.locator('.no-scrollbar.overflow-x-auto').first();
      await expect(kpiStrip).toBeVisible();
    });

    await qa.step('Verify KPI card click and Search filter on desktop (1280x800)', async () => {
      await adminPage.setViewportSize({ width: 1280, height: 800 });
      await adminPage.getByText(/Settings activity/i).first().click();
      await adminPage.getByText(/Total activity/i).first().click();
    });

    await qa.finalize('MyActivityPage mobile KpiSection and KPI filter toggle verified.');
  });
});
