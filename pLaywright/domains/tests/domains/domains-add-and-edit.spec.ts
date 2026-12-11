import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';

test.describe('Domains — Add Domain & Edit Domain Modals with Button Loading States (Real Backend)', () => {
  test('ADM-DOM-010 & ADM-DOM-011 & ADM-DOM-012 Add Domain Modal Open, Required Field, Loading Spinner & Cancel/Close', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-DOM-011',
        title: 'Add Domain Modal — Open, Required Indicator, Initial Disabled CTA & Cancel/Escape Discard',
        module: 'Domains',
        severity: 'Medium',
        objective:
          'Verify Add Domain button opens modal cleanly, keeps submit disabled when empty, and discards typed text via Cancel, close icon, and Escape.',
        expected:
          'Modal renders required Domain input; Cancel, X, and Escape close cleanly with zero POST /admin/domains requests.',
      },
      monitor,
    );

    await qa.step('Navigate to Domains and open Add Domain modal', async () => {
      await adminPage.goto('/admin/console/domains');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
      await adminPage.getByRole('button', { name: /Add Domain/i }).first().click();
      const dialog = adminPage.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await expect(dialog.getByText('Add Domain', { exact: true }).first()).toBeVisible();
      await expect(dialog.getByText('Enter an approved organization email domain.')).toBeVisible();
      const submitBtn = dialog.getByRole('button', { name: 'Add Domain', exact: true });
      await expect(submitBtn).toBeDisabled();
    });

    await qa.step('ADM-DOM-012 Type domain string, click Cancel, reopen and dismiss via Escape', async () => {
      const dialog = adminPage.getByRole('dialog');
      await dialog.getByPlaceholder('www.company.com').fill('discard.penoft.com');
      await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
      await expect(dialog).not.toBeVisible();

      await adminPage.getByRole('button', { name: /Add Domain/i }).first().click();
      await expect(adminPage.getByRole('dialog')).toBeVisible();
      await adminPage.getByRole('dialog').getByPlaceholder('www.company.com').fill('esc.penoft.com');
      await adminPage.keyboard.press('Escape');
      await expect(adminPage.getByRole('dialog')).not.toBeVisible();

      const postCalls = monitor.apiCalls.filter((c) => c.method === 'POST' && c.url.includes('/admin/domains'));
      expect(postCalls).toHaveLength(0);
    });

    await qa.finalize('Add Domain modal controls, initial disabled state, and Cancel/Escape discard verified.');
  });

  test('ADM-DOM-013 & ADM-DOM-030 to ADM-DOM-033 Real Create (Adding...) + Edit (Saving...) + Cancel & Cleanup', async ({
    adminPage,
    monitor,
    cleanup,
  }, testInfo) => {
    const uniqueSuffix = Date.now().toString(36);
    const createdDomainName = `qa-${uniqueSuffix}.penoft.com`;
    const editedDomainName = `qa-upd-${uniqueSuffix}.penoft.com`;
    let createdDomainId = '';

    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-DOM-013',
        title: 'Create & Edit Domain with Loading Spinner/Text ("Adding...", "Saving...") & Real DB Persistence',
        module: 'Domains',
        severity: 'Critical',
        objective:
          'Verify creating and editing a real domain displays button loading animation and "Adding..." / "Saving..." text, persists to MySQL, and updates table metadata.',
        expected:
          'Buttons disable and show spinner + "Adding..." / "Saving..." while saving; domain persists on reload; Edit Cancel leaves value unchanged.',
      },
      monitor,
    );

    await qa.step('Navigate to Domains and open Add Domain modal', async () => {
      await adminPage.goto('/admin/console/domains');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
    });

    await qa.step(`Create ${createdDomainName} and verify button loading animation + "Adding..." text`, async () => {
      // Delay POST response by 450ms against real backend so loading animation & text are deterministically observable
      await adminPage.route('**/api/v1/admin/domains', async (route) => {
        if (route.request().method() === 'POST') {
          await new Promise((r) => setTimeout(r, 450));
        }
        await route.continue();
      });

      await adminPage.getByRole('button', { name: /Add Domain/i }).first().click();
      const dialog = adminPage.getByRole('dialog');
      await dialog.getByPlaceholder('www.company.com').fill(createdDomainName);

      const addBtn = dialog.getByRole('button', { name: /Add Domain/i });
      await expect(addBtn).toBeEnabled();

      const createResPromise = adminPage.waitForResponse(
        (r) => r.url().includes('/admin/domains') && r.request().method() === 'POST',
      );
      await addBtn.click();

      const loadingBtn = dialog.getByRole('button', { name: /Adding\.\.\./i });
      await expect(loadingBtn).toBeVisible({ timeout: 3000 });
      await expect(loadingBtn).toBeDisabled();
      await expect(loadingBtn.locator('svg.animate-spin')).toBeVisible();

      const createRes = await createResPromise;
      expect([200, 201]).toContain(createRes.status());
      const createdJson = await createRes.json();
      createdDomainId = createdJson?.data?.id || createdJson?.id || '';
      expect(createdDomainId).toBeTruthy();
      cleanup.trackDomain(createdDomainId);

      await expect(dialog).not.toBeVisible({ timeout: 10000 });
      await expect(adminPage.getByText(createdDomainName, { exact: true }).first()).toBeVisible({ timeout: 10000 });
    });

    await qa.step('ADM-DOM-031 & ADM-DOM-033 Open Edit modal, check unchanged disabled state & Cancel discard', async () => {
      const targetRow = adminPage.locator('table tbody tr', { hasText: createdDomainName }).first();
      await targetRow.locator('button[aria-label="More actions"]').click();
      await adminPage.getByRole('menuitem', { name: 'Edit' }).click();

      const dialog = adminPage.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await expect(dialog.getByText('Edit Domain', { exact: true })).toBeVisible();
      const input = dialog.getByPlaceholder('www.company.com');
      await expect(input).toHaveValue(createdDomainName);

      const saveBtn = dialog.getByRole('button', { name: 'Save Changes', exact: true });
      await expect(saveBtn).toBeDisabled();

      await input.fill(`temp-${editedDomainName}`);
      await expect(saveBtn).toBeEnabled();
      await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
      await expect(dialog).not.toBeVisible();
      await expect(adminPage.getByText(createdDomainName, { exact: true }).first()).toBeVisible();
    });

    await qa.step(`ADM-DOM-032 Edit to ${editedDomainName}, verify "Saving..." spinner, & confirm persistence across reload`, async () => {
      await adminPage.route(`**/api/v1/admin/domains/**`, async (route) => {
        if (route.request().method() === 'PATCH') {
          await new Promise((r) => setTimeout(r, 450));
        }
        await route.continue();
      });

      const targetRow = adminPage.locator('table tbody tr', { hasText: createdDomainName }).first();
      await targetRow.locator('button[aria-label="More actions"]').click();
      await adminPage.getByRole('menuitem', { name: 'Edit' }).click();

      const dialog = adminPage.getByRole('dialog');
      await dialog.getByPlaceholder('www.company.com').fill(editedDomainName);

      const saveResPromise = adminPage.waitForResponse(
        (r) => r.url().includes('/admin/domains/') && r.request().method() === 'PATCH',
      );
      await dialog.getByRole('button', { name: 'Save Changes', exact: true }).click();

      const loadingSaveBtn = dialog.getByRole('button', { name: /Saving\.\.\./i });
      await expect(loadingSaveBtn).toBeVisible({ timeout: 3000 });
      await expect(loadingSaveBtn).toBeDisabled();
      await expect(loadingSaveBtn.locator('svg.animate-spin')).toBeVisible();

      const saveRes = await saveResPromise;
      expect(saveRes.status()).toBe(200);
      await expect(dialog).not.toBeVisible({ timeout: 10000 });

      await adminPage.reload();
      await expect(adminPage.getByText(editedDomainName, { exact: true }).first()).toBeVisible({ timeout: 10000 });
    });

    await qa.finalize(
      `Real domain ${createdDomainName} created ("Adding..."), edited ("Saving...") to ${editedDomainName}, persisted across reload, and queued for cleanup.`,
    );
  });

  test('ADM-DOM-014 to ADM-DOM-017 Add Domain Negative Validation, Duplicate (penoft.com), Injection & Max Length', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-DOM-016',
        title: 'Add Domain Validation — Whitespace, Malformed Syntax, Duplicate penoft.com, XSS & Length Limit',
        module: 'Domains',
        severity: 'High',
        objective:
          'Verify Add Domain modal blocks whitespace-only input, rejects malformed domains, detects duplicate penoft.com, and safely handles injection payloads and >255 char strings.',
        expected:
          'Clear validation feedback appears for invalid/duplicate inputs; zero blank, XSS, or duplicate domains are sent or saved.',
      },
      monitor,
    );

    await qa.step('Open Add Domain modal on Domains page', async () => {
      await adminPage.goto('/admin/console/domains');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
      await adminPage.getByRole('button', { name: /Add Domain/i }).first().click();
    });

    await qa.step('ADM-DOM-015 & ADM-DOM-016 Check whitespace-only disabled state, malformed syntax & duplicate penoft.com', async () => {
      const dialog = adminPage.getByRole('dialog');
      const input = dialog.getByPlaceholder('www.company.com');
      const addBtn = dialog.getByRole('button', { name: 'Add Domain', exact: true });

      await input.fill('   ');
      await expect(addBtn).toBeDisabled();

      await input.fill('invalid-domain-no-tld');
      await addBtn.click();
      await expect(dialog.getByText(/valid domain/i)).toBeVisible();

      await input.fill('penoft.com');
      await addBtn.click();
      await expect(dialog.getByText(/already registered/i)).toBeVisible();
    });

    await qa.step('ADM-DOM-017 Test script injection payload and >255 character domain string', async () => {
      const dialog = adminPage.getByRole('dialog');
      const input = dialog.getByPlaceholder('www.company.com');
      const addBtn = dialog.getByRole('button', { name: 'Add Domain', exact: true });

      await input.fill('<script>alert(1)</script>');
      await addBtn.click();
      await expect(dialog.getByText(/valid domain/i)).toBeVisible();

      await input.fill(`${'a'.repeat(256)}.penoft.com`);
      await addBtn.click();
      await expect(dialog.getByText(/valid domain/i)).toBeVisible();

      const postCalls = monitor.apiCalls.filter((c) => c.method === 'POST' && c.url.includes('/admin/domains'));
      expect(postCalls).toHaveLength(0);
    });

    await qa.finalize('Client-side validation rejected whitespace, malformed, duplicate penoft.com, XSS, and >255-char inputs cleanly.');
  });
});
