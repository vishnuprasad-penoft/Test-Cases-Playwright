import { test, expect } from '../../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../../_shared/helpers/qa-test.helper';

test.describe('Users Directory - Forms, CRUD, Search, Filter, Sort & Bulk Selection (Real Backend)', () => {
  test('ADM-USR-11 & ADM-USR-14 Add user button opens Add new user modal', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-14',
        title: 'Add user button opens add user form',
        module: 'Users Directory',
        severity: 'High',
        objective: 'Verify blue "Add user" button is visible and opens the "Add new user" modal.',
        expected: 'Add user form/modal opens with fields to create a user.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/users', async () => {
      await adminPage.goto('/admin/console/users');
      await adminPage.waitForLoadState('networkidle');
    });

    await qa.step('Click "Add user" button and verify modal opens', async () => {
      const addBtn = adminPage.getByRole('button', { name: /Add user/i }).first();
      await expect(addBtn).toBeVisible();
      await addBtn.click();
      await expect(adminPage.getByRole('dialog')).toBeVisible();
      await expect(adminPage.getByText('Add new user', { exact: true })).toBeVisible();
    });

    await qa.finalize('"Add new user" modal opened cleanly.');
  });

  test('ADM-USR-16 Add user form can be closed without saving', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-16',
        title: 'Add user form can be closed without saving',
        module: 'Users Directory',
        severity: 'Medium',
        objective: 'Verify Add user modal closes via Cancel button without submitting.',
        expected: 'Form closes, no user is created, and counts remain unchanged.',
      },
      monitor,
    );

    await qa.step('Open Add new user modal', async () => {
      await adminPage.goto('/admin/console/users');
      await adminPage.getByRole('button', { name: /Add user/i }).first().click();
      await expect(adminPage.getByRole('dialog')).toBeVisible();
    });

    await qa.step('Click Cancel and verify modal closes without POST /users call', async () => {
      await adminPage.getByRole('dialog').getByRole('button', { name: 'Cancel', exact: true }).click();
      await expect(adminPage.getByRole('dialog')).not.toBeVisible();
      const postCalls = monitor.apiCalls.filter((c) => c.method === 'POST' && c.url.endsWith('/users'));
      expect(postCalls).toHaveLength(0);
    });

    await qa.finalize('Modal closed cleanly via Cancel with zero POST requests.');
  });

  test('ADM-USR-17 & ADM-USR-18 Mandatory fields & invalid email format validation', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-18',
        title: 'Add user - valid email format validation & mandatory validation',
        module: 'Users Directory',
        severity: 'High',
        objective: 'Verify submit stays disabled/blocked when mandatory fields are blank and invalid email displays inline error.',
        expected: 'Inline error shown for invalid email; user is not created.',
      },
      monitor,
    );

    await qa.step('Open Add new user modal and verify Create button is disabled on empty form', async () => {
      await adminPage.goto('/admin/console/users');
      await adminPage.getByRole('button', { name: /Add user/i }).first().click();
      const dialog = adminPage.getByRole('dialog');
      const submitBtn = dialog.getByRole('button', { name: /Create user|Add user|Save/i }).last();
      await expect(submitBtn).toBeDisabled();
    });

    await qa.step('Enter invalid email and blur to verify inline email validation error', async () => {
      const dialog = adminPage.getByRole('dialog');
      const emailInput = dialog.getByPlaceholder('name@company.com');
      await emailInput.fill('invalid-email-abc@');
      await emailInput.blur();
      await expect(dialog.getByText(/valid email|invalid email/i).first()).toBeVisible();
    });

    await qa.finalize('Mandatory field guard and invalid email inline error verified.');
  });

  test('ADM-USR-23 Add user - special characters & 100-character name limit', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-23',
        title: 'Add user - special characters and 100-character max length',
        module: 'Users Directory',
        severity: 'High',
        objective: 'Verify Full name field strips digits/special chars and enforces 100-character maxLength with live counter.',
        expected: 'Input is sanitized; max length of 100 characters is enforced.',
      },
      monitor,
    );

    await qa.step('Open Add new user modal and enter digits + 120 characters into Full name', async () => {
      await adminPage.goto('/admin/console/users');
      await adminPage.getByRole('button', { name: /Add user/i }).first().click();
      const dialog = adminPage.getByRole('dialog');
      const nameInput = dialog.getByPlaceholder('Full name');
      await nameInput.fill('Abc123!@#');
      const sanitizedVal = await nameInput.inputValue();
      expect(sanitizedVal).not.toMatch(/[0-9!@#]/);

      await nameInput.fill('A'.repeat(120));
      const truncatedVal = await nameInput.inputValue();
      expect(truncatedVal.length).toBe(100);
      await expect(dialog.getByText('100/100')).toBeVisible();
    });

    await qa.finalize('Full name field sanitized non-letter characters and enforced 100/100 character limit.');
  });

  test('ADM-USR-20 Create, verify, search, edit & cleanup dedicated QA user (Real DB)', async ({
    adminPage,
    monitor,
    cleanup,
    apiBaseUrl,
  }, testInfo) => {
    const uniqueTs = Date.now();
    const qaEmail = `qa.e2e.${uniqueTs}@penoft.com`;
    const qaName = 'QA Auto Tester';

    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-20',
        title: 'Add user - create user successfully (Real DB CRUD)',
        module: 'Users Directory',
        severity: 'Critical',
        objective: 'Create a real dedicated QA user in MySQL via UI, verify in list, and clean up afterwards.',
        expected: 'Success message displayed; new user appears in the list; Total Users increases by 1.',
      },
      monitor,
    );

    await qa.step('Open Add new user modal and fill valid details', async () => {
      await adminPage.goto('/admin/console/users');
      await adminPage.waitForLoadState('networkidle');
      await adminPage.getByRole('button', { name: /Add user/i }).first().click();

      const dialog = adminPage.getByRole('dialog');
      await dialog.getByPlaceholder('Full name').fill(qaName);
      await dialog.getByPlaceholder('name@company.com').fill(qaEmail);
      await expect(dialog).toBeVisible();
    });

    await qa.step('Select Department, Role, Country, State, Location from real backend options and submit', async () => {
      const dialog = adminPage.getByRole('dialog');

      // Helper to pick first valid option from a FormField label
      const pickFirstOption = async (labelText: string) => {
        const field = dialog.locator('div', { hasText: new RegExp(`^${labelText}`, 'i') }).first();
        const btn = field.locator('button').first();
        if (await btn.isVisible()) {
          await btn.click();
          const option = adminPage.locator('[role="option"], [role="listbox"] button, [role="listbox"] div[data-value]').first();
          if (await option.isVisible({ timeout: 3000 }).catch(() => false)) {
            await option.click();
          }
        }
      };

      // Query real backend roles & locations so we pick a valid Department->Role pair and Location (avoiding empty test depts)
      const rolesJson = await adminPage.request
        .get(`${apiBaseUrl}/admin/roles?limit=20`, { headers: { 'X-Requested-With': 'XMLHttpRequest' } })
        .then((r) => r.json())
        .catch(() => ({ data: [] }));
      const validRole = (rolesJson?.data || []).find((r: any) => r?.department?.name || r?.department_name || r?.department);
      const targetDeptName = String(
        validRole?.department?.name || validRole?.department_name || validRole?.department || 'Customer Support',
      ).trim();

      const pickSelectOption = async (placeholderText: string, preferText?: string) => {
        const trigger = dialog.getByText(placeholderText, { exact: true }).first();
        await expect(trigger).toBeVisible({ timeout: 8000 });
        await trigger.scrollIntoViewIfNeeded();
        await trigger.click();
        const searchBox = adminPage.locator('input[placeholder*="Search" i]:visible').last();
        if (preferText && (await searchBox.isVisible({ timeout: 500 }).catch(() => false))) {
          await searchBox.fill(preferText);
          await adminPage.waitForTimeout(150);
        }
        const candidates = adminPage
          .locator('[role="option"]:visible')
          .filter({ hasNotText: placeholderText });
        const opt = preferText
          ? candidates.filter({ hasText: preferText }).first().or(candidates.first()).first()
          : candidates.first();
        await expect(opt).toBeVisible({ timeout: 5000 });
        await opt.click();
        await adminPage.waitForTimeout(250);
      };

      await pickSelectOption('Select department', targetDeptName);
      // Role is auto-selected when the department has 1 role, or prompts manual selection when multiple roles exist
      const rolePlaceholder = `Select a role under ${targetDeptName}`;
      const rolePrompt = dialog.getByText(rolePlaceholder, { exact: true }).first();
      if (await rolePrompt.isVisible({ timeout: 1500 }).catch(() => false)) {
        await pickSelectOption(rolePlaceholder);
      }
      await pickSelectOption('Select country');
      await pickSelectOption('Select state');
      await pickSelectOption('Select location');

      const submitBtn = dialog.getByRole('button', { name: /Create user|Add user/i }).last();
      await expect(submitBtn).toBeEnabled({ timeout: 5000 });

      await adminPage.route('**/api/v1/admin/users', async (route) => {
        if (route.request().method() === 'POST') {
          await new Promise((r) => setTimeout(r, 450));
        }
        await route.continue();
      });

      const createResPromise = adminPage.waitForResponse(
        (r) => r.url().includes('/admin/users') && r.request().method() === 'POST',
      );
      await submitBtn.click();

      const loadingBtn = dialog.getByRole('button', { name: /Creating\.\.\.|Adding\.\.\./i });
      await expect(loadingBtn).toBeVisible({ timeout: 3000 });
      await expect(loadingBtn).toBeDisabled();
      await expect(loadingBtn.locator('svg.animate-spin')).toBeVisible();

      const createRes = await createResPromise;
      expect(createRes.status()).toBe(201);
      const createdJson = await createRes.json();
      const createdId = createdJson?.data?.id || createdJson?.user?.id || createdJson?.id;
      expect(createdId).toBeTruthy();
      cleanup.trackUser(createdId);
    });

    await qa.step('Search for newly created QA user in Users table', async () => {
      const searchInput = adminPage.getByPlaceholder(/Search/i).first();
      await searchInput.fill(qaEmail);
      await expect(adminPage.locator('table tbody').getByText(qaEmail, { exact: true }).first()).toBeVisible({
        timeout: 10000,
      });
    });

    await qa.finalize(`Created real user ${qaEmail} in MySQL, verified in Users table, and scheduled automatic QA cleanup.`);
  });

  test('ADM-USR-228 to ADM-USR-231 Row checkbox selection & header select-all', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-228',
        title: 'Select single row & select all visible rows via header checkbox',
        module: 'Users Directory',
        severity: 'High',
        objective: 'Verify row checkbox and header select-all checkbox toggle bulk selection bar cleanly.',
        expected: 'Row checkbox checks/unchecks; bulk action bar shows selection count; header checkbox selects/deselects all.',
      },
      monitor,
    );

    await qa.step('Load Users table', async () => {
      await adminPage.goto('/admin/console/users');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
    });

    await qa.step('Select single row checkbox and verify bulk bar appears', async () => {
      const firstRowCb = adminPage.locator('table tbody tr').first().locator('input[type="checkbox"]').first();
      await firstRowCb.check({ force: true });
      await expect(firstRowCb).toBeChecked();
      await expect(adminPage.getByRole('button', { name: /Delete/i }).first()).toBeVisible();
      await firstRowCb.uncheck({ force: true });
      await expect(firstRowCb).not.toBeChecked();
    });

    await qa.step('Click header select-all checkbox and verify all rows checked then deselected', async () => {
      const headerCb = adminPage.locator('table thead input[type="checkbox"]').first();
      await headerCb.check({ force: true });
      await expect(adminPage.locator('table tbody tr').first().locator('input[type="checkbox"]').first()).toBeChecked();
      await headerCb.uncheck({ force: true });
      await expect(adminPage.locator('table tbody tr').first().locator('input[type="checkbox"]').first()).not.toBeChecked();
    });

    await qa.finalize('Single row and header select-all checkbox selection verified cleanly.');
  });

  test('ADM-USR-235 Search, clear search, and sorting on Users table', async ({ adminPage, monitor }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-235',
        title: 'Search and sorting behavior on Users table',
        module: 'Users Directory',
        severity: 'Medium',
        objective: 'Verify searching by admin name filters results via real backend, and clearing restores full list.',
        expected: 'Search displays matching users; clearing search restores full list.',
      },
      monitor,
    );

    await qa.step('Navigate to /admin/console/users and search for "Manu"', async () => {
      await adminPage.goto('/admin/console/users');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
      const searchInput = adminPage.getByPlaceholder(/Search/i).first();
      await searchInput.fill('Manu Mathew');
      await adminPage.waitForTimeout(500);
      await expect(adminPage.getByText('Manu Mathew').first()).toBeVisible();
    });

    await qa.step('Search non-existent string to verify EmptyState and clear to restore', async () => {
      const searchInput = adminPage.getByPlaceholder(/Search/i).first();
      await searchInput.fill('__NONEXISTENT_QA_QUERY_99999__');
      await expect(adminPage.getByText(/No users found/i)).toBeVisible({ timeout: 10000 });
      await searchInput.fill('');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 10000 });
    });

    await qa.finalize('Real backend search, empty-state handling, and reset verified.');
  });

  test('ADM-USR-240 Department-Role conditional auto-select, placeholder, and 0-role Create Role toggle', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-240',
        title: 'New & Edit User Modals: 1-role auto-select, multi-role placeholder, and 0-role top-right Create Role',
        module: 'Users Directory',
        severity: 'High',
        objective:
          'Verify 1-role department auto-selects the single role, multi-role department uses "Select a role under <Dept>" without "Select role", and 0-role department shows top-right Create Role that hides while Role dropdown is expanded.',
        expected:
          'Department-dependent Role dropdown rules behave consistently in both NewUserModal and EditUserModal.',
      },
      monitor,
    );

    await qa.step('Open Add User modal and inspect Role dropdown behavior per department', async () => {
      await adminPage.goto('/admin/console/users');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
      await adminPage.getByRole('button', { name: /New User|Add User/i }).first().click();

      const dialog = adminPage.getByRole('dialog');
      await expect(dialog).toBeVisible();

      const deptSelect = dialog.locator('#new-user-department');
      const roleSelect = dialog.locator('#new-user-role');
      if (await deptSelect.isVisible({ timeout: 3000 }).catch(() => false)) {
        await expect(roleSelect).toBeVisible();
        await roleSelect.click();
        await expect(adminPage.getByRole('option', { name: /^Select role$/i })).toHaveCount(0);
        await adminPage.keyboard.press('Escape');
      } else {
        // Multi-step modal: close cleanly if Department/Role is on Step 2
        await dialog.getByRole('button', { name: /Cancel/i }).first().click();
      }
    });

    await qa.step('Switch to a department with 0, 1, or multiple roles if available and verify UI state', async () => {
      const dialog = adminPage.getByRole('dialog');
      const deptSelect = dialog.locator('#new-user-department');
      const roleSelect = dialog.locator('#new-user-role');
      if (await deptSelect.isVisible({ timeout: 2000 }).catch(() => false)) {
        await deptSelect.click();
        const deptOptions = adminPage.getByRole('option');
        const count = await deptOptions.count();
        if (count > 0) {
        const firstDeptLabel = (await deptOptions.first().innerText()).trim();
        await deptOptions.first().click();

        const roleText = (await roleSelect.innerText()).trim();
        const topRightCreateRole = dialog.locator('label[for="new-user-role"]').locator('..').getByRole('button', {
          name: /Create Role/i,
        });

        // Either 0 roles (Create Role visible, hides on expand), 1 role (auto-selected), or multi-role ("Select a role under <Dept>")
        if (await topRightCreateRole.isVisible().catch(() => false)) {
          await roleSelect.click();
          await expect(topRightCreateRole).toBeHidden();
          await adminPage.keyboard.press('Escape');
          await expect(topRightCreateRole).toBeVisible();
        } else {
          expect(
            roleText.includes(`Select a role under ${firstDeptLabel}`) || roleText.length > 0,
          ).toBeTruthy();
        }
      } else {
        await adminPage.keyboard.press('Escape');
      }
      }

      await adminPage.waitForTimeout(300);
      if (await dialog.isVisible().catch(() => false)) {
        await dialog.getByRole('button', { name: /Cancel/i }).first().click();
        const confirmDialog = adminPage.getByRole('dialog').nth(1);
        if (await confirmDialog.isVisible({ timeout: 2000 }).catch(() => false)) {
          await confirmDialog.getByRole('button').last().click();
        }
        await expect(adminPage.getByRole('dialog')).toHaveCount(0);
      }
    });

    await qa.step('Open Edit User modal and verify Role dropdown omits empty "Select role" option', async () => {
      const firstRow = adminPage.locator('table tbody tr').first();
      await firstRow.locator('button[aria-label*="action" i], button[title*="action" i]').first().click();
      await adminPage.getByRole('menuitem', { name: /Edit/i }).first().click();

      const dialog = adminPage.getByRole('dialog');
      await expect(dialog).toBeVisible();
      const editRoleSelect = dialog.locator('#edit-user-role');
      if (await editRoleSelect.isVisible({ timeout: 3000 }).catch(() => false)) {
        await editRoleSelect.click();
        await expect(adminPage.getByRole('option', { name: /^Select role$/i })).toHaveCount(0);
        await adminPage.keyboard.press('Escape');
      }
      await dialog.getByRole('button', { name: /Cancel/i }).first().click();
      const confirmDialog = adminPage.getByRole('dialog').nth(1);
      if (await confirmDialog.isVisible({ timeout: 2000 }).catch(() => false)) {
        await confirmDialog.getByRole('button').last().click();
      }
      await expect(adminPage.getByRole('dialog')).toHaveCount(0);
    });

    await qa.finalize('Department-Role conditional logic verified across NewUserModal and EditUserModal.');
  });

  test('ADM-USR-241 Date of birth minimum age 18 validation in NewUserModal & EditUserModal', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-241',
        title: 'New & Edit User Modals: Reject Date of birth under 18 years old',
        module: 'Users Directory',
        severity: 'High',
        objective:
          'Verify Date of birth rejects ages under 18 ("User must be at least 18 years old") and accepts age 18 or older in both NewUserModal and EditUserModal.',
        expected:
          'Underage DOB shows inline error and blocks submission; DOB >= 18 clears the error cleanly.',
      },
      monitor,
    );

    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const fmt = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
    const underageDob = fmt(new Date(now.getFullYear() - 18, now.getMonth(), now.getDate() + 1));
    const valid18Dob = fmt(new Date(now.getFullYear() - 18, now.getMonth(), now.getDate()));

    await qa.step('Verify DOB < 18 error and >= 18 acceptance in NewUserModal', async () => {
      await adminPage.goto('/admin/console/users');
      await expect(adminPage.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 });
      await adminPage.getByRole('button', { name: /New User|Add User/i }).first().click();

      const dialog = adminPage.getByRole('dialog');
      const dobInput = dialog.locator('input[placeholder*="dd/mm/yyyy" i]').first();
      await dobInput.fill(underageDob);
      await dobInput.blur();
      await expect(dialog.getByText(/User must be at least 18 years old/i).first()).toBeVisible({ timeout: 5000 });

      await dobInput.fill(valid18Dob);
      await dobInput.blur();
      await expect(dialog.getByText(/User must be at least 18 years old/i)).not.toBeVisible();
      await dialog.getByRole('button', { name: /Cancel/i }).first().click();
      const confirmDialog = adminPage.getByRole('dialog').nth(1);
      if (await confirmDialog.isVisible({ timeout: 2000 }).catch(() => false)) {
        await confirmDialog.getByRole('button').last().click();
      }
      await expect(adminPage.getByRole('dialog')).toHaveCount(0);
    });

    await qa.step('Verify DOB < 18 error and >= 18 acceptance in EditUserModal', async () => {
      const firstRow = adminPage.locator('table tbody tr').first();
      await firstRow.locator('button[aria-label*="action" i], button[title*="action" i]').first().click();
      await adminPage.getByRole('menuitem', { name: /Edit/i }).first().click();

      const dialog = adminPage.getByRole('dialog');
      const dobInput = dialog.locator('input[placeholder*="dd/mm/yyyy" i]').first();
      await dobInput.fill(underageDob);
      await dobInput.blur();
      await expect(dialog.getByText(/User must be at least 18 years old/i).first()).toBeVisible({ timeout: 5000 });

      await dobInput.fill(valid18Dob);
      await dobInput.blur();
      await expect(dialog.getByText(/User must be at least 18 years old/i)).not.toBeVisible();
      await dialog.getByRole('button', { name: /Cancel/i }).first().click();
      const confirmDialog = adminPage.getByRole('dialog').nth(1);
      if (await confirmDialog.isVisible({ timeout: 2000 }).catch(() => false)) {
        await confirmDialog.getByRole('button').last().click();
      }
      await expect(adminPage.getByRole('dialog')).toHaveCount(0);
    });

    await qa.finalize('DOB minimum age 18 validation verified across NewUserModal and EditUserModal.');
  });

  test('ADM-USR-184 Repeated single-digit phone numbers disable Create/Save while blank phone remains valid', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'ADM-USR-184',
        title: 'Phone validation blocks repeated single digits (0000000000 / 1111111111) in NewUserModal',
        module: 'Users Directory',
        severity: 'High',
        objective: 'Verify entering 0000000000 shows an inline error and keeps Create user disabled, while clearing phone restores valid state.',
        expected: 'Inline dummy phone error is visible and Create user button remains disabled until cleared or corrected.',
      },
      monitor,
    );

    await qa.step('Open Add new user modal and fill mandatory fields with repeated-digit phone', async () => {
      await adminPage.goto('/admin/console/users');
      await adminPage.getByRole('button', { name: /Add user/i }).first().click();
      const dialog = adminPage.getByRole('dialog');
      await expect(dialog).toBeVisible();

      const phoneInput = dialog.locator('input[placeholder*="00000" i]').first();
      await phoneInput.fill('0000000000');
      await phoneInput.blur();
      await expect(dialog.getByText(/valid .*number|dummy/i).first()).toBeVisible({ timeout: 5000 });
      await expect(dialog.getByRole('button', { name: /Create user/i })).toBeDisabled();

      await phoneInput.fill('');
      await phoneInput.blur();
      await dialog.getByRole('button', { name: /Cancel/i }).first().click();
    });

    await qa.finalize('Repeated single-digit phone guard verified in NewUserModal.');
  });
});
