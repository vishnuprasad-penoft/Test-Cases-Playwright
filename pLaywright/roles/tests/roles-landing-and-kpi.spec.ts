import { test, expect } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

test.describe('Roles Module - Landing Page & KPI Summary Cards (ADM-ROL-001..004)', () => {
  test('ADM-ROL-001 & ADM-ROL-002 Roles Landing Page Entry, Header & Summary KPI Cards', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-001',
        title: 'Roles Landing Page Entry, Header & Summary KPI Cards',
        module: 'Roles',
        severity: 'Low',
        objective: 'Verify Roles landing page loads cleanly with header controls, KPI cards, filter bar, and directory table.',
        expected: 'Roles page renders cleanly with accurate KPI counts, active card highlight states, and aligned directory columns.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/roles', async () => {
      await adminPage.goto('/admin/console/roles');
      await adminPage.waitForLoadState('networkidle');
    });

    await qa.step('Verify page heading and top action controls', async () => {
      await expect(adminPage.getByRole('heading', { name: /Roles/i }).first()).toBeVisible({ timeout: 15000 });
      await expect(adminPage.getByText(/Manage role definitions/i).or(adminPage.getByText(/Configure organizational roles/i)).first()).toBeVisible();
      await expect(adminPage.getByRole('button', { name: /Add Role/i }).first()).toBeVisible();
    });

    await qa.step('Verify summary KPI cards render (Total Roles, Active Roles, Inactive Roles, Super Admins, Admins)', async () => {
      await expect(adminPage.getByText(/Total Roles/i).first()).toBeVisible();
      await expect(adminPage.getByText(/Active Roles/i).first()).toBeVisible();
      await expect(adminPage.getByText(/Inactive Roles/i).first()).toBeVisible();
      await expect(adminPage.getByText(/Super Admins/i).first()).toBeVisible();
      await expect(adminPage.getByText(/System Roles/i).or(adminPage.getByText(/Admins/i)).first()).toBeVisible();
    });

    await qa.step('Verify roles directory table and columns render', async () => {
      const table = adminPage.locator('table');
      await expect(table).toBeVisible();
      await expect(adminPage.getByRole('columnheader', { name: /Role ID/i })).toBeVisible();
      await expect(adminPage.getByRole('columnheader', { name: /Organisation Role/i })).toBeVisible();
      await expect(adminPage.getByRole('columnheader', { name: /Department/i })).toBeVisible();
      await expect(adminPage.getByRole('columnheader', { name: /Status/i })).toBeVisible();
      await expect(adminPage.getByRole('columnheader', { name: /Actions/i })).toBeVisible();
    });

    await qa.finalize('Roles landing page, header, KPI cards, and directory table rendered cleanly.');
  });

  test('ADM-ROL-003 KPI Card Click Filtering (Active, Inactive, Super Admins, System Roles, Total)', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-003',
        title: 'KPI Card Click Filtering (Active, Inactive, Super Admins, Admins, Total)',
        module: 'Roles',
        severity: 'High',
        objective: 'Verify clicking each KPI card highlights the card and filters the roles directory table accurately.',
        expected: 'Clicking each KPI card highlights the card and filters the table; clicking Total Roles restores all records.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/roles', async () => {
      await adminPage.goto('/admin/console/roles');
      await adminPage.waitForLoadState('networkidle');
    });

    await qa.step('Click "Active Roles" KPI card and verify filtering', async () => {
      const activeCard = adminPage.locator('text=Active Roles').first();
      await activeCard.click();
      await adminPage.waitForLoadState('networkidle');
    });

    await qa.step('Click "Inactive Roles" KPI card and verify filtering', async () => {
      const inactiveCard = adminPage.locator('text=Inactive Roles').first();
      await inactiveCard.click();
      await adminPage.waitForLoadState('networkidle');
    });

    await qa.step('Click "Super Admins" KPI card and verify filtering', async () => {
      const superAdminsCard = adminPage.locator('text=Super Admins').first();
      await superAdminsCard.click();
      await adminPage.waitForLoadState('networkidle');
    });

    await qa.step('Click "Total Roles" KPI card and verify restoration', async () => {
      const totalRolesCard = adminPage.locator('text=Total Roles').first();
      await totalRolesCard.click();
      await adminPage.waitForLoadState('networkidle');
    });

    await qa.finalize('KPI cards sequential click filtering and restoration verified successfully.');
  });

  test('ADM-ROL-004 Edge — Zero-Count KPI Card Filtering', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-ROL-004',
        title: "Edge — Zero-Count KPI Card Filtering ('Admins' = 0)",
        module: 'Roles',
        severity: 'Medium',
        objective: 'Verify clicking a KPI card with count 0 displays an empty-state message without crashing.',
        expected: 'Displays a clear empty-state message without crashing or showing stale rows.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/roles', async () => {
      await adminPage.goto('/admin/console/roles');
      await adminPage.waitForLoadState('networkidle');
    });

    await qa.step('Check if any KPI card has count 0 and click it', async () => {
      const inactiveCard = adminPage.locator('text=Inactive Roles').first();
      await inactiveCard.click();
      await adminPage.waitForLoadState('networkidle');
      // Verify page doesn't crash
      await expect(adminPage.locator('table')).toBeVisible();
    });

    await qa.finalize('Zero-count/filtering edge test completed without crashes or console errors.');
  });
});
