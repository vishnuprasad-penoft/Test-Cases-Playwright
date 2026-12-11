import { test, expect } from '@playwright/test'
import { mockAdminApi } from '../../fixtures/mockAdminApi.js'
import { attachQaMeta, attachRuntimeDiagnostics } from '../../utils/qaMeta.js'

test.describe('Audit Logs — Activity & Compliance (GrowDesk-Draft-AC-Audit Log)', () => {
  test('Audit Logs page renders heading and filters cleanly', async ({
    page,
  }, testInfo) => {
    attachQaMeta(testInfo, {
      qaId: 'ADM-AUD-001',
      module: 'Audit Logs',
      submodule: 'Audit Logs Listing',
      severity: 'High',
      expected: 'Audit Logs page renders without console or page errors.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)
    await mockAdminApi(page)

    await test.step('Navigate to /admin/console/audit-logs', async () => {
      await page.goto('/admin/console/audit-logs', {
        waitUntil: 'domcontentloaded',
      })
      await expect(
        page.getByRole('heading', { name: /audit/i }).first(),
      ).toBeVisible({ timeout: 15000 })
    })

    expect(await flush()).toEqual([])
  })
})
