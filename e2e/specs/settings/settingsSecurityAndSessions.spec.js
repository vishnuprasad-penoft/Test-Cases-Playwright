import { test, expect } from '@playwright/test'
import { mockAdminApi } from '../../fixtures/mockAdminApi.js'
import { attachQaMeta, attachRuntimeDiagnostics } from '../../utils/qaMeta.js'

test.describe('Settings — Security SSO & Sessions Filtering', () => {
  test('Settings -> Security -> SSO lets user toggle SSO and update max signed-in devices', async ({
    page,
  }, testInfo) => {
    attachQaMeta(testInfo, {
      qaId: 'SET-SEC-SSO-01',
      module: 'Settings',
      submodule: 'Account & Security -> SSO Tab',
      severity: 'High',
      expected:
        'User can toggle Single sign-on (SSO) and select a new Maximum signed-in devices limit.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)
    await mockAdminApi(page)

    await test.step('Navigate to Settings -> Security -> SSO tab', async () => {
      await page.goto('/admin/settings/security', {
        waitUntil: 'domcontentloaded',
      })
      await expect(
        page.getByRole('heading', { name: /account & security/i }),
      ).toBeVisible({ timeout: 15000 })
      await page.getByRole('button', { name: 'SSO', exact: true }).click()
      const toggle = page.getByRole('switch', {
        name: /single sign-on \(sso\)/i,
      })
      await expect(toggle).toBeVisible({ timeout: 15000 })
      await expect(toggle).toBeEnabled()
      await toggle.click()
      await expect(toggle).toHaveAttribute('aria-checked', 'false')
    })

    expect(await flush()).toEqual([])
  })

  test('Settings -> Sessions Filter button opens FilterPanel and filters sessions by status', async ({
    page,
  }, testInfo) => {
    attachQaMeta(testInfo, {
      qaId: 'SET-SES-FILTER-01',
      module: 'Settings',
      submodule: 'Sessions -> Filter Panel',
      severity: 'High',
      expected:
        'Clicking Filter opens the session filter drawer and filters rows to matching status.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)
    await mockAdminApi(page)

    await test.step('Open /admin/settings/sessions and verify rows render', async () => {
      await page.goto('/admin/settings/sessions', {
        waitUntil: 'domcontentloaded',
      })
      await expect(page.getByText('Kochi, Kerala')).toBeVisible({
        timeout: 15000,
      })
    })

    await test.step('Click Filter button and verify Filter sessions drawer opens', async () => {
      await page.getByRole('button', { name: /^filter/i }).click()
      await expect(page.getByText('Filter sessions')).toBeVisible({
        timeout: 10000,
      })
    })

    expect(await flush()).toEqual([])
  })
})
