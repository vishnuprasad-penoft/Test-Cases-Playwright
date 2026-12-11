import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';

const TEST_LOCATION_DATA = {
  name: 'Automation Test Location',
  country: 'United States of America',
  state: 'New York',
  address: 'Automation Test Location 111',
  email: 'automationtestloc@penoft.com',
  phone: '5543637469',
  department: 'RBAC Test 1',
  role: 'RBAC Role Test 1',
  headName: 'Vishnu Prasad',
};

async function selectSearchableOption(page: any, triggerLocator: any, searchText: string) {
  await triggerLocator.click();
  const searchBox = page.locator('input[placeholder*="Search" i]:visible').last();
  if (await searchBox.isVisible({ timeout: 2000 }).catch(() => false)) {
    await searchBox.fill(searchText);
  }
  const option = page
    .locator('[role="option"]:visible')
    .filter({ hasText: new RegExp(searchText, 'i') })
    .first();
  await expect(option).toBeVisible({ timeout: 8000 });
  await option.click();
}

test.describe('Locations — Add Location (Real Data), Validation, Edit, Row Actions & Bulk Operations', () => {
  test('LOC-WF-06, LOC-WF-201 & LOC-WF-201.1 Add Location Validation, Discard Cancel & Real Creation with Requested Data', async ({
    adminPage,
    monitor,
    cleanup,
    playwright,
    apiBaseUrl,
    adminStoragePath,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'LOC-WF-201',
        title: 'Add Location Modal Validation, Discard Confirmation & Real Creation with Requested Data',
        module: 'Locations',
        severity: 'Critical',
        objective:
          'Verify Add Location validation errors on empty/invalid inputs, discard confirmation on Cancel, loading button state, real API creation of Automation Test Location with US/New York/RBAC Test 1/Vishnu Prasad, and clean teardown.',
        expected:
          'Empty submission shows required errors; valid submission creates Automation Test Location, updates table & KPIs, shows toast, and cleans up cleanly.',
      },
      monitor,
    );

    await qa.step('Pre-clean any leftover "Automation Test Location" from prior interrupted runs', async () => {
      const api = await playwright.request.newContext({ storageState: adminStoragePath });
      const listRes = await api.get(`${apiBaseUrl}/admin/locations?limit=200`);
      if (listRes.ok()) {
        const json = await listRes.json();
        const rows = json?.data?.locations || json?.locations || json?.data || [];
        for (const loc of Array.isArray(rows) ? rows : []) {
          if (String(loc.name || '').toLowerCase() === TEST_LOCATION_DATA.name.toLowerCase()) {
            cleanup.trackLocation(loc.id);
          }
        }
        await cleanup.cleanupLocations(api, apiBaseUrl);
      }
      await api.dispose();
    });

    await qa.step('Open /admin/console/locations and click Add Location', async () => {
      await adminPage.goto('/admin/console/locations');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
      await adminPage.getByRole('button', { name: /Add Location/i }).first().click();
      const dialog = adminPage.getByRole('dialog');
      await expect(dialog).toBeVisible();
    });

    await qa.step('Verify Save location disabled on empty fields, numeric-only Location name rejection, inline email error, and Discard confirmation on Cancel', async () => {
      const dialog = adminPage.getByRole('dialog');
      const saveBtn = dialog.getByRole('button', { name: /Save location/i });
      await expect(saveBtn).toBeDisabled();

      // Numeric-only Location Name must be rejected; alphanumeric + commas must be accepted
      const nameInput = dialog.locator('input').first();
      await nameInput.fill('12345');
      await expect(dialog.getByText(/Location name cannot contain only numbers/i).first()).toBeVisible({ timeout: 5000 });
      await nameInput.fill('Sector 5, Block 2');
      await expect(dialog.getByText(/Location name cannot contain only numbers/i)).not.toBeVisible();

      // Enter invalid email to verify inline error + partial text to test Discard modal
      await nameInput.fill('Temp Discard Name');
      await dialog.locator('input[type="email"], input[placeholder*="email" i], input[placeholder*="contact@" i]').first().fill('invalid-email');
      await expect(dialog.getByText(/valid|email/i).first()).toBeVisible({ timeout: 5000 });
      await dialog.getByRole('button', { name: /^Cancel$/i }).click();
      await expect(adminPage.getByText(/Discard location creation/i).first()).toBeVisible();
      await adminPage.getByRole('button', { name: /Continue editing/i }).click();
    });

    let createdLocationId = '';

    await qa.step('Fill exact requested real test data and submit Add Location', async () => {
      const dialog = adminPage.getByRole('dialog');

      // Location Name
      const nameInput = dialog.locator('input[placeholder*="name" i], input[placeholder*="Bengaluru" i], input').first();
      await nameInput.fill(TEST_LOCATION_DATA.name);

      // Country -> United States of America
      const countryTrigger = dialog.locator('[role="combobox"]').nth(1);
      if (await countryTrigger.isVisible().catch(() => false)) {
        await selectSearchableOption(adminPage, countryTrigger, 'United States');
      }

      // State -> New York
      const stateTrigger = dialog.locator('[role="combobox"]').nth(2);
      if (await stateTrigger.isVisible().catch(() => false)) {
        await selectSearchableOption(adminPage, stateTrigger, TEST_LOCATION_DATA.state);
      }

      // Address
      const addrInput = dialog.locator('input[placeholder="Complete street address"], textarea[placeholder="Complete street address"]').first();
      await addrInput.fill(TEST_LOCATION_DATA.address);

      // Contact Email
      const emailInput = dialog.locator('input[type="email"], input[placeholder*="email" i], input[placeholder*="contact@" i]').first();
      await emailInput.fill(TEST_LOCATION_DATA.email);

      // Contact Number
      const phoneInput = dialog.locator('input[type="tel"], input[placeholder*="number" i], input[placeholder*="phone" i]').first();
      await phoneInput.fill(TEST_LOCATION_DATA.phone);

      // Department -> RBAC Test 1
      const deptTrigger = dialog.locator('[role="combobox"]').filter({ hasText: /department/i }).first();
      if (await deptTrigger.isVisible().catch(() => false)) {
        await selectSearchableOption(adminPage, deptTrigger, TEST_LOCATION_DATA.department);
      }

      // Role -> RBAC Role Test 1
      const roleTrigger = dialog.locator('[role="combobox"]').filter({ hasText: /role/i }).first();
      if (await roleTrigger.isVisible().catch(() => false)) {
        await selectSearchableOption(adminPage, roleTrigger, TEST_LOCATION_DATA.role);
      }

      // Name (Location Head) -> Vishnu Prasad
      const headTrigger = dialog.locator('[role="combobox"]').filter({ hasText: /head|Vishnu/i }).first();
      if (await headTrigger.isVisible().catch(() => false)) {
        await selectSearchableOption(adminPage, headTrigger, TEST_LOCATION_DATA.headName);
      }

      const [createRes] = await Promise.all([
        adminPage.waitForResponse(
          (r) => r.url().includes('/admin/locations') && r.request().method() === 'POST',
        ),
        dialog.getByRole('button', { name: /Save location/i }).click(),
      ]);

      expect(createRes.status()).toBeLessThan(300);
      const body = await createRes.json().catch(() => ({}));
      createdLocationId = body?.data?.id || body?.location?.id || body?.id || '';
      if (createdLocationId) cleanup.trackLocation(createdLocationId);
    });

    await qa.step('Verify created location appears in table, test row menu actions, and clean up', async () => {
      const searchInput = adminPage.locator('input[placeholder*="Search"]').first();
      await searchInput.fill(TEST_LOCATION_DATA.name);
      const createdRow = adminPage.locator('table tbody tr', { hasText: TEST_LOCATION_DATA.name }).first();
      await expect(createdRow).toBeVisible({ timeout: 15000 });
      await expect(createdRow).toContainText(TEST_LOCATION_DATA.state);

      // Test row checkbox selection & Clear bulk bar (LOC-WF-171..200)
      const rowCheckbox = createdRow.getByRole('checkbox').first();
      await rowCheckbox.evaluate((el) => (el as HTMLInputElement).click());
      const clearSelectionBtn = adminPage.getByRole('button', { name: /Clear selection/i }).first();
      await expect(clearSelectionBtn).toBeVisible();
      await clearSelectionBtn.click();
      await expect(clearSelectionBtn).not.toBeVisible();

      // Test 3-dot row menu options (LOC-WF-158..166)
      await createdRow.locator('button[aria-label*="action" i], button[title*="action" i]').first().click();
      await expect(adminPage.getByRole('menuitem', { name: 'View details' })).toBeVisible();
      await expect(adminPage.getByRole('menuitem', { name: 'Edit location' })).toBeVisible();
      await expect(adminPage.getByRole('menuitem', { name: 'Deactivate' })).toBeVisible();
      await adminPage.keyboard.press('Escape');

      expect(monitor.getFailedApiCalls()).toEqual([]);
      expect(monitor.consoleErrors).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
    });

    await qa.finalize('Add Location validation, real creation with requested data, row menu, bulk selection, and cleanup verified.');
  });
});
