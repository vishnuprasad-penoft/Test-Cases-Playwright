import { test, expect } from '@playwright/test'
import { mockAdminApi } from '../../fixtures/mockAdminApi.js'
import { attachQaMeta, attachRuntimeDiagnostics } from '../../utils/qaMeta.js'

test.describe('Access & Security — MFA & Security Policies (GrowDesk-Draft-A&S)', () => {
  test('Access & Security page renders MFA and policy configuration cleanly', async ({
    page,
  }, testInfo) => {
    attachQaMeta(testInfo, {
      qaId: 'ADM-MFA-001',
      module: 'Access & Security',
      submodule: 'Security Policies & MFA',
      severity: 'Critical',
      expected:
        'Access & Security policy page renders without console or page errors.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)
    await mockAdminApi(page)

    await test.step('Navigate to /admin/console/access-security', async () => {
      await page.goto('/admin/console/access-security', {
        waitUntil: 'domcontentloaded',
      })
      await expect(
        page.getByRole('heading', { name: /access|security/i }).first(),
      ).toBeVisible({ timeout: 15000 })
    })

    expect(await flush()).toEqual([])
  })
})
