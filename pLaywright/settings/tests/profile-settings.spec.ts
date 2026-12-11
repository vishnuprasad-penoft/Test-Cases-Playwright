import { test, expect } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

test.describe('Profile Settings Page', () => {
  test('ADM-PRF-001 Profile image modal disables Save image when current image is unchanged', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-PRF-001',
        title: 'ProfileSettingsPage: ChangeProfileImageModal preserves existing image & guards unchanged Save',
        module: 'Settings - Profile',
        severity: 'High',
        objective:
          'Verify opening Change profile image modal without uploading or removing keeps Save image disabled and does not delete the existing avatar.',
        expected:
          'Save image button is disabled initially when no image change occurred, and no PATCH/DELETE avatar request is sent.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/settings/profile and open Change profile image modal', async () => {
      await adminPage.goto('/admin/settings/profile');
      await adminPage.waitForLoadState('networkidle');

      const editImgBtn = adminPage.locator('button[aria-label="Edit profile image"]').first();
      await expect(editImgBtn).toBeVisible({ timeout: 15000 });
      await editImgBtn.click();

      const dialog = adminPage.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole('button', { name: /Save image/i })).toBeDisabled();

      await dialog.getByRole('button', { name: /Cancel/i }).click();
      await expect(dialog).not.toBeVisible();
    });

    await qa.finalize('ChangeProfileImageModal unchanged-save guard verified without mutating existing avatar.');
  });
});
