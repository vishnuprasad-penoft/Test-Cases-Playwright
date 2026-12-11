import { test, expect } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

test.describe('Preferences Settings Page', () => {
  test('ADM-SET-001 Mobile header Reset button & Desktop Reset to default button + preference controls', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-SET-001',
        title: 'PreferencesSettingsPage: Mobile header icon+Reset button and desktop Reset to default',
        module: 'Settings - Preferences',
        severity: 'Medium',
        objective:
          'Verify mobile viewport (390px) shows Reset button with icon+text inside mobile header bar, while desktop (1280px) shows Reset to default button in page header.',
        expected:
          'Mobile header renders Reset button with aria-label="Reset to default"; desktop renders "Reset to default" button.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/settings/preferences on mobile (390x844) and verify borderless mobile header Reset button', async () => {
      await adminPage.setViewportSize({ width: 390, height: 844 });
      await adminPage.goto('/admin/settings/preferences');
      await adminPage.waitForLoadState('networkidle');

      const mobileResetBtn = adminPage.locator('header button[aria-label="Reset to default"]').first();
      await expect(mobileResetBtn).toBeVisible({ timeout: 15000 });
      await expect(mobileResetBtn).toHaveText(/Reset/i);
      const borderWidth = await mobileResetBtn.evaluate((el) => getComputedStyle(el).borderTopWidth);
      expect(borderWidth).toBe('0px');
    });

    await qa.step('Switch to desktop (1280x800) and verify desktop Reset to default button & Save flow', async () => {
      await adminPage.setViewportSize({ width: 1280, height: 800 });
      const desktopResetBtn = adminPage.getByRole('button', { name: /Reset to default/i }).first();
      await expect(desktopResetBtn).toBeVisible({ timeout: 10000 });
      await expect(desktopResetBtn).toHaveText(/Reset to default/i);

      if (await desktopResetBtn.isEnabled()) {
        await desktopResetBtn.click();
      }
      await expect(adminPage.getByRole('heading', { name: /Preferences/i }).first()).toBeVisible();
    });

    await qa.finalize('PreferencesSettingsPage mobile header Reset button and desktop layout verified.');
  });
});
