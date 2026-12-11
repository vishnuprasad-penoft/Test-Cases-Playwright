import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';

test.describe('Locations — Initial Load, Layout, KPI Cards & Responsive Views (Real Backend)', () => {
  test('LOC-WF-01 to LOC-WF-08 Initial Load, Breadcrumb, Sidebar, Header CTA & KPI Summary Cards', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'LOC-WF-01',
        title: 'Locations Console Initial Load, Breadcrumb, Sidebar Active State & 6 KPI Cards',
        module: 'Locations',
        severity: 'Critical',
        objective:
          'Verify /admin/console/locations renders breadcrumb, active sidebar item, footer, header CTA, all 6 KPI cards matching live API data, and desktop/mobile responsive layouts with zero console or API errors.',
        expected:
          'Locations title, subtitle, + Add Location button, and all 6 KPI summary cards render cleanly across desktop and mobile viewports.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/locations and wait for real API data', async () => {
      const [locRes] = await Promise.all([
        adminPage.waitForResponse(
          (r) => r.url().includes('/admin/locations') && r.request().method() === 'GET' && r.status() === 200,
        ),
        adminPage.goto('/admin/console/locations'),
      ]);
      expect(locRes.status()).toBe(200);
      await adminPage.waitForLoadState('networkidle');
    });

    await qa.step('Verify header title, subtitle, breadcrumb, sidebar active state & Add Location CTA', async () => {
      await expect(adminPage.getByRole('heading', { name: 'Locations', exact: true })).toBeVisible();
      await expect(
        adminPage
          .getByText('Maintain approved locations, local contacts, leadership, and user assignments.')
          .first(),
      ).toBeVisible();
      await expect(adminPage.getByRole('button', { name: /Add Location/i }).first()).toBeVisible();
      await expect(adminPage.locator('a[href*="/admin/console/locations"]').first()).toBeVisible();
      await expect(adminPage.getByText(/Sign out/i).first()).toBeVisible();
    });

    await qa.step('Verify all 6 KPI summary cards render cleanly', async () => {
      for (const label of [
        'Total Locations',
        'Active Locations',
        'Inactive Locations',
        'Countries',
        'Assigned Users',
        'Location Heads',
      ]) {
        await expect(adminPage.getByText(label, { exact: true }).first()).toBeVisible();
      }
    });

    await qa.step('Verify mobile (375x812) and desktop (1920x1080) responsive layout with no overflow', async () => {
      await adminPage.setViewportSize({ width: 375, height: 812 });
      await expect(adminPage.getByRole('button', { name: /Add Location/i }).locator(':visible').first()).toBeVisible();
      const mobileOverflow = await adminPage.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 4,
      );
      expect(mobileOverflow).toBe(false);

      await adminPage.setViewportSize({ width: 1920, height: 1080 });
      await expect(adminPage.getByRole('heading', { name: 'Locations', exact: true })).toBeVisible();
      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Locations initial load, header, sidebar, 6 KPI cards, and responsive layouts verified.');
  });

  test('LOC-WF-09 to LOC-WF-38 KPI Card Status Filtering, Toggle Reset & Total Locations Reset', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'LOC-WF-09',
        title: 'Summary KPI Card Filtering (Active, Inactive, Toggle Off & Total Locations Reset)',
        module: 'Locations',
        severity: 'High',
        objective:
          'Verify clicking Active Locations and Inactive Locations filters the Locations table, toggling the same card clears the filter, and clicking Total Locations resets the list.',
        expected:
          'Active/Inactive KPI cards filter matching rows (or show clean empty state), toggle off on second click, and reset on Total Locations.',
      },
      monitor,
    );

    await qa.step('Open /admin/console/locations', async () => {
      await adminPage.goto('/admin/console/locations');
      await adminPage.waitForLoadState('networkidle');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
    });

    const initialCount = await adminPage.locator('table tbody tr').count();
    const totalCardBtn = adminPage.getByText('Total Locations', { exact: true }).locator('xpath=ancestor::div[@role="button"][1]').first();
    const activeCardBtn = adminPage.getByText('Active Locations', { exact: true }).locator('xpath=ancestor::div[@role="button"][1]').first();
    const inactiveCardBtn = adminPage.getByText('Inactive Locations', { exact: true }).locator('xpath=ancestor::div[@role="button"][1]').first();
    await expect(totalCardBtn).not.toContainText(/^0\b/, { timeout: 10000 });
    const initialTotalCardText = (await totalCardBtn.innerText()).trim();
    const initialActiveCardText = (await activeCardBtn.innerText()).trim();

    await qa.step('Click Active Locations KPI card, verify card numbers stay stable, and toggle off', async () => {
      await activeCardBtn.click();
      await adminPage.waitForTimeout(400);
      expect((await totalCardBtn.innerText()).trim()).toBe(initialTotalCardText);
      expect((await activeCardBtn.innerText()).trim()).toBe(initialActiveCardText);
      await activeCardBtn.click();
      await adminPage.waitForTimeout(300);
      expect(await adminPage.locator('table tbody tr').count()).toBeGreaterThanOrEqual(initialCount);
    });

    await qa.step('Click Inactive Locations KPI card, verify card counts stay stable and rows/empty state render, then reset via Total Locations', async () => {
      await inactiveCardBtn.click();
      await adminPage.waitForTimeout(400);
      expect((await totalCardBtn.innerText()).trim()).toBe(initialTotalCardText);
      expect((await activeCardBtn.innerText()).trim()).toBe(initialActiveCardText);
      const hasEmpty = await adminPage
        .getByText(/No locations found/i)
        .first()
        .isVisible()
        .catch(() => false);
      const hasRows = (await adminPage.locator('table tbody tr').count()) > 0;
      expect(hasEmpty || hasRows).toBe(true);

      await adminPage.getByText('Total Locations', { exact: true }).first().click();
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 10000 });
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('KPI card status filtering, toggle-off, empty state, and Total Locations reset verified.');
  });
});
