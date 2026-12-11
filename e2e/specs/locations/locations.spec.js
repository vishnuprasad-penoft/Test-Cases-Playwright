import { test, expect } from '@playwright/test'
import { mockAdminApi } from '../../fixtures/mockAdminApi.js'
import { attachQaMeta, attachRuntimeDiagnostics } from '../../utils/qaMeta.js'

test.describe('Locations — Listing & Details (GrowDesk-Draft-AC-Locations & Location-Subpage)', () => {
  test('Locations module renders list and navigates to LocationDetailPage and Back', async ({
    page,
  }, testInfo) => {
    attachQaMeta(testInfo, {
      qaId: 'ADM-LOC-001',
      module: 'Locations',
      submodule: 'Locations Listing & LocationDetailPage',
      severity: 'Medium',
      expected:
        'Locations table displays Bengaluru HQ, opens LocationDetailPage, and returns cleanly.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)
    await mockAdminApi(page)

    await test.step('Open Locations and view Bengaluru HQ', async () => {
      await page.goto('/admin/console/locations', {
        waitUntil: 'domcontentloaded',
      })
      await expect(page.getByText('Bengaluru HQ')).toBeVisible({
        timeout: 15000,
      })
      await page.getByText('Bengaluru HQ').click()
      await expect(page).toHaveURL(/\/admin\/console\/locations\/loc-1/)
      await page.getByRole('button', { name: /^back$/i }).click()
      await expect(page).toHaveURL(/\/admin\/console\/locations/)
    })

    expect(await flush()).toEqual([])
  })
})
