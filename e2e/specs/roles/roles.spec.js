import { test, expect } from '@playwright/test'
import { mockAdminApi } from '../../fixtures/mockAdminApi.js'
import { attachQaMeta, attachRuntimeDiagnostics } from '../../utils/qaMeta.js'

test.describe('Roles — Listing & Details (GrowDesk-Draft-AC-Roles & Roles-Subpage)', () => {
  test('Roles listing preserves query params across RoleDetailPage Back navigation', async ({
    page,
  }, testInfo) => {
    attachQaMeta(testInfo, {
      qaId: 'ADM-ROL-PERSIST-01',
      module: 'Roles',
      submodule: 'Roles Listing & RoleDetailPage',
      severity: 'High',
      expected:
        'Opening RoleDetailPage and clicking Back preserves ?page=2&search=Operations.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)
    await mockAdminApi(page)

    await test.step('Open Roles with ?page=2&search=Operations', async () => {
      await page.goto('/admin/console/roles?page=2&search=Operations', {
        waitUntil: 'domcontentloaded',
      })
      await expect(page.getByText('Operations Lead')).toBeVisible({
        timeout: 15000,
      })
    })

    await test.step('Open RoleDetailPage and click Back', async () => {
      await page.getByText('Operations Lead').click()
      await expect(page).toHaveURL(/\/admin\/console\/roles\/rol-1/)
      await page.getByRole('button', { name: /^back$/i }).click()
      await expect(page).toHaveURL(
        /\/admin\/console\/roles\?page=2&search=Operations/,
      )
    })

    expect(await flush()).toEqual([])
  })

  test('Add Role modal opens cleanly from Roles page', async ({
    page,
  }, testInfo) => {
    attachQaMeta(testInfo, {
      qaId: 'ADM-ROL-010',
      module: 'Roles',
      submodule: 'Add Role Modal',
      severity: 'High',
      expected: 'Clicking Add Role opens the role creation dialog.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)
    await mockAdminApi(page)

    await test.step('Open /admin/console/roles and click Add Role', async () => {
      await page.goto('/admin/console/roles', { waitUntil: 'domcontentloaded' })
      await expect(page.getByText('Operations Lead')).toBeVisible({
        timeout: 15000,
      })
      await page.getByRole('button', { name: /add role/i }).click()
      await expect(page.getByRole('dialog')).toBeVisible({ timeout: 10000 })
    })

    expect(await flush()).toEqual([])
  })
})
