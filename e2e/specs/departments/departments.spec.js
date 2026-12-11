import { test, expect } from '@playwright/test'
import { mockAdminApi } from '../../fixtures/mockAdminApi.js'
import { attachQaMeta, attachRuntimeDiagnostics } from '../../utils/qaMeta.js'

test.describe('Departments — Listing & Details (GrowDesk-Draft-AC-Departments & Dept-Subpage)', () => {
  test('Departments preserves query params across DepartmentDetailPage Back navigation', async ({
    page,
  }, testInfo) => {
    attachQaMeta(testInfo, {
      qaId: 'ADM-DEP-PERSIST-01',
      module: 'Departments',
      submodule: 'Departments Listing & DepartmentDetailPage',
      severity: 'High',
      expected:
        'Opening DepartmentDetailPage and clicking Back preserves ?page=2&search=Eng.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)
    await mockAdminApi(page)

    await test.step('Open Departments with ?page=2&search=Eng and view Engineering', async () => {
      await page.goto('/admin/console/departments?page=2&search=Eng', {
        waitUntil: 'domcontentloaded',
      })
      await expect(page.getByText('Engineering', { exact: true })).toBeVisible({
        timeout: 15000,
      })
      await page.getByText('Engineering', { exact: true }).click()
      await expect(page).toHaveURL(/\/admin\/console\/departments\/dep-1/)
    })

    await test.step('Click Back and verify query params preserved', async () => {
      await page.getByRole('button', { name: /^back$/i }).click()
      await expect(page).toHaveURL(
        /\/admin\/console\/departments\?page=2&search=Eng/,
      )
    })

    expect(await flush()).toEqual([])
  })

  test('Departments Trash page renders cleanly', async ({ page }, testInfo) => {
    attachQaMeta(testInfo, {
      qaId: 'ADM-DEP-TRASH-01',
      module: 'Departments',
      submodule: 'Departments Trash',
      severity: 'Medium',
      expected: 'Departments Trash renders without console or page errors.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)
    await mockAdminApi(page)

    await test.step('Navigate to /admin/console/departments/trash', async () => {
      await page.goto('/admin/console/departments/trash', {
        waitUntil: 'domcontentloaded',
      })
      await expect(
        page.getByRole('heading', { name: /trash|deleted/i }).first(),
      ).toBeVisible({ timeout: 15000 })
    })

    expect(await flush()).toEqual([])
  })
})
