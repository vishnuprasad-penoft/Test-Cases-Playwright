import { test, expect } from '@playwright/test'
import { mockAdminApi } from '../../fixtures/mockAdminApi.js'
import { attachQaMeta, attachRuntimeDiagnostics } from '../../utils/qaMeta.js'

test.describe('User Management — Users Listing & Trash (GrowDesk-AC-Users)', () => {
  test('Users listing renders table rows, Add User action, and pagination summary', async ({
    page,
  }, testInfo) => {
    attachQaMeta(testInfo, {
      qaId: 'ADM-USR-01',
      module: 'User Management',
      submodule: 'Users Listing',
      severity: 'Critical',
      expected:
        'Users page loads user rows and displays total count summary without errors.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)
    await mockAdminApi(page)

    await test.step('Navigate to /admin/console/users', async () => {
      await page.goto('/admin/console/users', { waitUntil: 'domcontentloaded' })
      await expect(page.getByText('QA User 1', { exact: true })).toBeVisible({
        timeout: 15000,
      })
    })

    await test.step('Verify Add User button and 1-10 of 250 summary render', async () => {
      await expect(
        page.getByRole('button', { name: /add user/i }),
      ).toBeVisible()
      await expect(page.getByText(/1–10 of 250/i)).toBeVisible()
    })

    expect(await flush()).toEqual([])
  })

  test('Users search syncs q= query param to URL and Reset clears filters', async ({
    page,
  }, testInfo) => {
    attachQaMeta(testInfo, {
      qaId: 'ADM-USR-18',
      module: 'User Management',
      submodule: 'Search & Filters',
      severity: 'High',
      expected:
        'Typing in the search box updates URL q= param and Reset restores the clean list.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)
    await mockAdminApi(page)

    await test.step('Type search query in Users search bar', async () => {
      await page.goto('/admin/console/users', { waitUntil: 'domcontentloaded' })
      const searchInput = page.getByPlaceholder(/search/i).first()
      await expect(searchInput).toBeVisible({ timeout: 15000 })
      await searchInput.fill('QA User 1')
      await expect(page).toHaveURL(/[?&]q=QA\+User\+1|[?&]q=QA%20User%201/, {
        timeout: 10000,
      })
    })

    await test.step('Click Reset and verify q= param clears', async () => {
      await page.getByRole('button', { name: /reset/i }).click()
      await expect(page).not.toHaveURL(/[?&]q=/)
    })

    expect(await flush()).toEqual([])
  })

  test('Users Trash route renders deleted users workspace cleanly', async ({
    page,
  }, testInfo) => {
    attachQaMeta(testInfo, {
      qaId: 'ADM-USR-TRASH-01',
      module: 'User Management',
      submodule: 'Users Trash',
      severity: 'Medium',
      expected: 'Users Trash page renders without console or page errors.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)
    await mockAdminApi(page)

    await test.step('Navigate to /admin/console/users/trash', async () => {
      await page.goto('/admin/console/users/trash', {
        waitUntil: 'domcontentloaded',
      })
      await expect(
        page.getByRole('heading', { name: /trash|deleted/i }).first(),
      ).toBeVisible({ timeout: 15000 })
    })

    expect(await flush()).toEqual([])
  })
})
