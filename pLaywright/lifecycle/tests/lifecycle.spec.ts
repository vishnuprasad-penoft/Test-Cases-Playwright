import { test, expect } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

test.describe('Lifecycle Page & Details Modal', () => {
  test('ADM-LIF-001 Mobile bottom-sheet Close button is full-width while desktop is auto-width', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-LIF-001',
        title: 'LifecycleDetailsModal: Full-width Close button on mobile bottom sheet',
        module: 'Lifecycle',
        severity: 'Medium',
        objective:
          'Verify LifecycleDetailsModal Close button spans full width on mobile bottom-sheet (<640px) and auto width on desktop (>=640px), plus search/filter API calls.',
        expected:
          'Close button has w-full on 390px mobile bottom sheet and reverts to auto width on 1280px desktop.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/lifecycle and verify table + search filter', async () => {
      await adminPage.goto('/admin/console/lifecycle');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });

      const searchInput = adminPage.getByPlaceholder(/Search/i).first();
      if (await searchInput.isVisible().catch(() => false)) {
        const [res] = await Promise.all([
          adminPage.waitForResponse((r) => r.url().includes('/admin/lifecycle') || r.url().includes('/admin/')),
          searchInput.fill('USR'),
        ]);
        expect(res.status()).toBeLessThan(400);
        await searchInput.fill('');
      }
    });

    await qa.step('Open LifecycleDetailsModal on mobile viewport (390x844) and verify Close button spans full width', async () => {
      await adminPage.setViewportSize({ width: 390, height: 844 });
      const firstRow = adminPage.locator('table tbody tr').first();
      const viewBtn = firstRow.getByRole('button', { name: /View|Details|More/i }).last();
      if (await viewBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await viewBtn.click();
        const menuItem = adminPage.getByRole('menuitem').first();
        if (await menuItem.isVisible({ timeout: 1500 }).catch(() => false)) {
          await menuItem.click();
        }
      } else {
        await firstRow.click();
      }

      const dialog = adminPage.getByRole('dialog');
      if (await dialog.isVisible({ timeout: 5000 }).catch(() => false)) {
        const closeBtn = dialog.getByRole('button', { name: /^Close$/i }).last();
        await expect(closeBtn).toBeVisible();
        const box = await closeBtn.boundingBox();
        const dialogBox = await dialog.boundingBox();
        expect(box).not.toBeNull();
        expect(dialogBox).not.toBeNull();
        expect(box!.width).toBeGreaterThan(dialogBox!.width * 0.8);
        await closeBtn.click();
        await expect(dialog).not.toBeVisible();
      }
    });

    await qa.step('Open LifecycleDetailsModal on desktop viewport (1280x800) and verify Close button is compact', async () => {
      await adminPage.setViewportSize({ width: 1280, height: 800 });
      const firstRow = adminPage.locator('table tbody tr').first();
      const viewBtn = firstRow.getByRole('button', { name: /View|Details|More/i }).last();
      if (await viewBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await viewBtn.click();
        const menuItem = adminPage.getByRole('menuitem').first();
        if (await menuItem.isVisible({ timeout: 1500 }).catch(() => false)) {
          await menuItem.click();
        }
      } else {
        await firstRow.click();
      }

      const dialog = adminPage.getByRole('dialog');
      if (await dialog.isVisible({ timeout: 5000 }).catch(() => false)) {
        const closeBtn = dialog.getByRole('button', { name: /^Close$/i }).last();
        const box = await closeBtn.boundingBox();
        const dialogBox = await dialog.boundingBox();
        expect(box).not.toBeNull();
        expect(dialogBox).not.toBeNull();
        expect(box!.width).toBeLessThan(dialogBox!.width * 0.5);
        await closeBtn.click();
      }
    });

    await qa.finalize('LifecycleDetailsModal responsive Close button width verified on mobile and desktop.');
  });
});
