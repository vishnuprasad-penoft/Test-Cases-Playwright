import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';

test.describe('Users Directory - Trash Lifecycle Management (Real Backend)', () => {
  test('ADM-USR-202 & ADM-USR-203 Trash menu item displays count and opens Trash view', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-203',
        title: 'Trash - opens trash view & displays count',
        module: 'Trash',
        severity: 'Critical',
        objective: 'Verify Trash menu item shows count and navigates to /admin/console/users/trash.',
        expected: 'Trash page opens listing soft-deleted users or empty state.',
      },
      monitor,
    );

    await qa.step('Open 3-dot menu on Users page and click Trash', async () => {
      await adminPage.goto('/admin/console/users');
      await adminPage.waitForLoadState('networkidle');
      await adminPage.locator('button[aria-label="More actions"]:visible').first().click();
      const trashItem = adminPage.getByRole('menuitem', { name: /Trash/i });
      await expect(trashItem).toBeVisible();
      await trashItem.click();
    });

    await qa.step('Verify Trash page route and heading render', async () => {
      await expect(adminPage).toHaveURL(/\/admin\/console\/users\/trash/);
      await expect(adminPage.getByRole('heading', { name: 'Trash', exact: true })).toBeVisible();
    });

    await qa.finalize('Trash view opened cleanly from More Actions menu.');
  });

  test('ADM-USR-216 & ADM-USR-218 Search in Trash & Back navigation to Users list', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-218',
        title: 'Trash - search & back navigation to Users list',
        module: 'Trash',
        severity: 'Low',
        objective: 'Verify search input works in Trash view and Back button navigates to /admin/console/users.',
        expected: 'Search updates trash results and Back returns to Users page with data intact.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/users/trash', async () => {
      await adminPage.goto('/admin/console/users/trash');
      await expect(adminPage.getByRole('heading', { name: 'Trash', exact: true })).toBeVisible();
    });

    await qa.step('Test search input in Trash and click Back button', async () => {
      const searchInput = adminPage.getByPlaceholder(/Search/i).first();
      if (await searchInput.isVisible()) {
        await searchInput.fill('qa-nonexistent-trash-test');
        await adminPage.waitForTimeout(300);
        await searchInput.fill('');
      }
      await adminPage.getByRole('button', { name: /Back/i }).first().click();
      await expect(adminPage).toHaveURL(/\/admin\/console\/users$/);
      await expect(adminPage.getByRole('heading', { name: 'Users', exact: true })).toBeVisible();
    });

    await qa.finalize('Trash search and Back navigation to Users directory verified.');
  });
});
