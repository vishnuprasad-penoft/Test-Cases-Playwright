import { test, expect } from '@playwright/test'
import { mockAdminApi } from '../../fixtures/mockAdminApi.js'
import { attachQaMeta, attachRuntimeDiagnostics } from '../../utils/qaMeta.js'

test.describe('User Management — Details & Modals (GrowDesk-Draft-Users-Subpage)', () => {
  test('Users Pagination hides First double-arrow on page 2 and preserves page=2 across UserDetailPage Back', async ({
    page,
  }, testInfo) => {
    attachQaMeta(testInfo, {
      qaId: 'ADM-USR-PERSIST-01',
      module: 'User Management',
      submodule: 'User Details Page & Pagination',
      severity: 'High',
      expected:
        'Page 2 hides First (<<) while keeping Previous (<), and Back from UserDetailPage restores ?page=2.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)
    await mockAdminApi(page)

    await test.step('Open Users page and navigate to Page 2', async () => {
      await page.goto('/admin/console/users', { waitUntil: 'domcontentloaded' })
      await expect(page.getByText('QA User 1', { exact: true })).toBeVisible({
        timeout: 15000,
      })
      await page.getByRole('button', { name: '2', exact: true }).click()
      await expect(page).toHaveURL(/page=2/)
      await expect(page.getByTitle('Previous page')).toBeVisible()
      await expect(page.getByTitle('First page')).toHaveCount(0)
    })

    await test.step('Open UserDetailPage and click Back', async () => {
      await page.getByText('QA User 1', { exact: true }).click()
      await expect(page).toHaveURL(/\/admin\/console\/users\/u-1/)
      await page.getByRole('button', { name: /^back$/i }).click()
      await expect(page).toHaveURL(/\/admin\/console\/users.*page=2/)
    })

    expect(await flush()).toEqual([])
  })

  test('Add User modal opens and keeps Create user disabled when required fields are empty', async ({
    page,
  }, testInfo) => {
    attachQaMeta(testInfo, {
      qaId: 'ADM-USR-42',
      module: 'User Management',
      submodule: 'Add User Modal',
      severity: 'High',
      expected:
        'Clicking Add User opens the creation dialog with Create user disabled until required fields are filled.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)
    await mockAdminApi(page)

    await test.step('Open Add User modal', async () => {
      await page.goto('/admin/console/users', { waitUntil: 'domcontentloaded' })
      await page.getByRole('button', { name: /add user/i }).click()
      await expect(page.getByRole('dialog')).toBeVisible({ timeout: 10000 })
    })

    await test.step('Verify Create user button is disabled on empty form', async () => {
      const submitBtn = page
        .getByRole('dialog')
        .getByRole('button', { name: /create user/i })
      await expect(submitBtn).toBeDisabled()
      await expect(page.getByRole('dialog')).toBeVisible()
    })

    expect(await flush()).toEqual([])
  })
})
