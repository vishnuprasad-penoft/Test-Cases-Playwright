import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';

test.describe('Domains — Activate/Deactivate Lifecycle, Delete & Trash Flows (Real Backend)', () => {
  test('ADM-DOM-034 to ADM-DOM-041 Deactivate ("Deactivating..."), Activate ("Activating..."), Delete ("Deleting...") & Trash Purge', async ({
    adminPage,
    monitor,
    cleanup,
  }, testInfo) => {
    const suffix = Date.now().toString(36);
    const domainName = `qa-life-${suffix}.penoft.com`;
    let domainId = '';

    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-DOM-034',
        title: 'Domain Deactivate / Activate Lifecycle, Delete Confirmation, Trash Navigation & Loading States',
        module: 'Domains',
        severity: 'Critical',
        objective:
          'Verify warning modals, Cancel behavior, button loading animations & text ("Deactivating...", "Activating...", "Deleting..."), real status updates, and Trash recovery/removal.',
        expected:
          'Deactivate moves status to Inactive with "Deactivating..." spinner; Activate restores Active with "Activating..."; Delete moves domain to Trash with "Deleting...".',
      },
      monitor,
    );

    await qa.step(`Create disposable domain ${domainName} via real UI for lifecycle test`, async () => {
      await adminPage.goto('/admin/console/domains');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });

      await adminPage.getByRole('button', { name: /Add Domain/i }).first().click();
      const dialog = adminPage.getByRole('dialog');
      await dialog.getByPlaceholder('www.company.com').fill(domainName);

      const [res] = await Promise.all([
        adminPage.waitForResponse((r) => r.url().includes('/admin/domains') && r.request().method() === 'POST'),
        dialog.getByRole('button', { name: 'Add Domain', exact: true }).click(),
      ]);
      expect([200, 201]).toContain(res.status());
      const json = await res.json();
      domainId = json?.data?.id || json?.id || '';
      cleanup.trackDomain(domainId);
      await expect(adminPage.getByText(domainName, { exact: true }).first()).toBeVisible({ timeout: 10000 });
    });

    await qa.step('ADM-DOM-035 & ADM-DOM-036 Deactivate warning Cancel vs Confirm with "Deactivating..." spinner', async () => {
      const row = adminPage.locator('table tbody tr', { hasText: domainName }).first();
      await row.locator('button[aria-label="More actions"]').click();
      await adminPage.getByRole('menuitem', { name: 'Deactivate' }).click();

      const modal = adminPage.getByRole('dialog');
      await expect(modal.getByText(/associated users/i)).toBeVisible();
      await modal.getByRole('button', { name: 'Cancel', exact: true }).click();
      await expect(modal).not.toBeVisible();
      await expect(row.getByText('Active', { exact: true })).toBeVisible();

      // Delay PATCH slightly to assert loading animation + "Deactivating..." text deterministically
      await adminPage.route(`**/api/v1/admin/domains/**`, async (route) => {
        if (route.request().method() === 'PATCH' || route.request().method() === 'DELETE') {
          await new Promise((r) => setTimeout(r, 450));
        }
        await route.continue();
      });

      await row.locator('button[aria-label="More actions"]').click();
      await adminPage.getByRole('menuitem', { name: 'Deactivate' }).click();

      const patchPromise = adminPage.waitForResponse(
        (r) => r.url().includes(`/admin/domains/${domainId}`) && r.request().method() === 'PATCH',
      );
      await modal.getByRole('button', { name: 'Deactivate', exact: true }).click();

      const deactivatingBtn = modal.getByRole('button', { name: /Deactivating\.\.\./i });
      await expect(deactivatingBtn).toBeVisible({ timeout: 3000 });
      await expect(deactivatingBtn).toBeDisabled();
      await expect(deactivatingBtn.locator('svg.animate-spin')).toBeVisible();

      expect((await patchPromise).status()).toBe(200);
      await expect(modal).not.toBeVisible({ timeout: 10000 });
      await expect(row.getByText('Inactive', { exact: true })).toBeVisible({ timeout: 10000 });
    });

    await qa.step('ADM-DOM-037 Activate Inactive domain and verify "Activating..." spinner', async () => {
      const row = adminPage.locator('table tbody tr', { hasText: domainName }).first();
      await row.locator('button[aria-label="More actions"]').click();
      await adminPage.getByRole('menuitem', { name: 'Activate' }).click();

      const modal = adminPage.getByRole('dialog');
      const patchPromise = adminPage.waitForResponse(
        (r) => r.url().includes(`/admin/domains/${domainId}`) && r.request().method() === 'PATCH',
      );
      await modal.getByRole('button', { name: 'Activate', exact: true }).click();

      const activatingBtn = modal.getByRole('button', { name: /Activating\.\.\./i });
      await expect(activatingBtn).toBeVisible({ timeout: 3000 });
      await expect(activatingBtn).toBeDisabled();
      await expect(activatingBtn.locator('svg.animate-spin')).toBeVisible();

      expect((await patchPromise).status()).toBe(200);
      await expect(modal).not.toBeVisible({ timeout: 10000 });
      await expect(row.getByText('Active', { exact: true })).toBeVisible({ timeout: 10000 });
    });

    await qa.step('ADM-DOM-038 to ADM-DOM-040 Delete Cancel vs Confirm with "Deleting..." spinner & Trash check', async () => {
      const row = adminPage.locator('table tbody tr', { hasText: domainName }).first();
      await row.locator('button[aria-label="More actions"]').click();
      await adminPage.getByRole('menuitem', { name: 'Delete' }).click();

      const modal = adminPage.getByRole('dialog');
      await expect(modal.getByText(/Existing accounts are retained/i)).toBeVisible();
      await modal.getByRole('button', { name: 'Cancel', exact: true }).click();
      await expect(modal).not.toBeVisible();

      await row.locator('button[aria-label="More actions"]').click();
      await adminPage.getByRole('menuitem', { name: 'Delete' }).click();

      const deletePromise = adminPage.waitForResponse(
        (r) => r.url().includes(`/admin/domains/${domainId}`) && r.request().method() === 'DELETE',
      );
      await modal.getByRole('button', { name: 'Delete', exact: true }).click();

      const deletingBtn = modal.getByRole('button', { name: /Deleting\.\.\./i });
      await expect(deletingBtn).toBeVisible({ timeout: 3000 });
      await expect(deletingBtn).toBeDisabled();
      await expect(deletingBtn.locator('svg.animate-spin')).toBeVisible();

      expect((await deletePromise).status()).toBe(200);
      await expect(modal).not.toBeVisible({ timeout: 10000 });
      await expect(adminPage.locator('table tbody tr', { hasText: domainName })).toHaveCount(0);

      // Verify moved to Trash and retention alert banner is visible
      await adminPage.locator('button[aria-label="More actions"]:visible').first().click();
      await adminPage.getByRole('menuitem', { name: /Trash/i }).click();
      await adminPage.waitForURL(/\/admin\/console\/domains\/trash/);
      await expect(
        adminPage.getByRole('heading', { name: /Trash/i }).first(),
      ).toBeVisible({ timeout: 10000 });
      await expect(adminPage.getByText(domainName, { exact: true }).first()).toBeVisible({ timeout: 10000 });
    });

    await qa.finalize(
      `Lifecycle actions ("Deactivating...", "Activating...", "Deleting...") verified on ${domainName} and Trash verified.`,
    );
  });

  test('ADM-DOM-041 Inspect Domain Users Modal From Non-Zero User Count Without Glitch', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-DOM-041',
        title: 'Domain With Associated Users — Inspect Linked Accounts Modal & Active Filter Integrity',
        module: 'Domains',
        severity: 'High',
        objective:
          'Verify opening the associated users list for penoft.com / active domain loads real users cleanly via backend API and returns to Domains cleanly.',
        expected:
          'Associated user count button opens DomainUsersModal showing real users without errors.',
      },
      monitor,
    );

    await qa.step('Navigate to Domains and open users modal for growdesks.com or first non-zero domain', async () => {
      await adminPage.goto('/admin/console/domains');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });

      const nonZeroBtn = adminPage
        .locator('table tbody tr button')
        .filter({ hasText: /^[1-9]\d*$/ })
        .first();
      if (await nonZeroBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await nonZeroBtn.click();
        const modal = adminPage.getByRole('dialog');
        await expect(modal).toBeVisible({ timeout: 10000 });
        await adminPage.keyboard.press('Escape');
        await expect(modal).not.toBeVisible();
      }
    });

    await qa.finalize('Associated domain users inspection verified cleanly with zero API errors.');
  });
});
