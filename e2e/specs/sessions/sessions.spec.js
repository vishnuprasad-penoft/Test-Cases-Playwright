import { test, expect } from '@playwright/test'
import { mockAdminApi } from '../../fixtures/mockAdminApi.js'
import { attachQaMeta, attachRuntimeDiagnostics } from '../../utils/qaMeta.js'

test.describe('Sessions — Admin Sessions (GrowDesk-Draft-AC-Sessions)', () => {
  test('Sessions page renders active sessions overview cleanly', async ({
    page,
  }, testInfo) => {
    attachQaMeta(testInfo, {
      qaId: 'ADM-SES-001',
      module: 'Sessions',
      submodule: 'Admin Sessions',
      severity: 'High',
      expected: 'Sessions page renders without console or page errors.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)
    await mockAdminApi(page)

    await test.step('Navigate to /admin/console/sessions', async () => {
      await page.goto('/admin/console/sessions', {
        waitUntil: 'domcontentloaded',
      })
      await expect(
        page.getByRole('heading', { name: /session/i }).first(),
      ).toBeVisible({ timeout: 15000 })
    })

    expect(await flush()).toEqual([])
  })
})
