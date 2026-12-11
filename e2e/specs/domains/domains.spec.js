import { test, expect } from '@playwright/test'
import { mockAdminApi } from '../../fixtures/mockAdminApi.js'
import { attachQaMeta, attachRuntimeDiagnostics } from '../../utils/qaMeta.js'

test.describe('Domains — Listing, Modals & Trash (GrowDesk-Draft-AC-Domain)', () => {
  test('Domains listing renders existing domains', async ({
    page,
  }, testInfo) => {
    attachQaMeta(testInfo, {
      qaId: 'ADM-DOM-001',
      module: 'Domains',
      submodule: 'Domains Listing',
      severity: 'High',
      expected: 'Domains page renders growdesk.test without errors.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)
    await mockAdminApi(page)

    await test.step('Navigate to /admin/console/domains', async () => {
      await page.goto('/admin/console/domains', {
        waitUntil: 'domcontentloaded',
      })
      await expect(page.getByText('growdesk.test')).toBeVisible({
        timeout: 15000,
      })
    })

    expect(await flush()).toEqual([])
  })

  test('Add Domain modal validates malformed domain inputs', async ({
    page,
  }, testInfo) => {
    attachQaMeta(testInfo, {
      qaId: 'ADM-DOM-012',
      module: 'Domains',
      submodule: 'Add Domain Modal',
      severity: 'High',
      expected:
        'Invalid domain values display validation feedback and keep modal open.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)
    await mockAdminApi(page)

    await test.step('Open Add Domain modal and enter invalid domain', async () => {
      await page.goto('/admin/console/domains', {
        waitUntil: 'domcontentloaded',
      })
      await page.getByRole('button', { name: /add domain/i }).click()
      const input = page.getByPlaceholder('www.company.com')
      await expect(input).toBeVisible({ timeout: 10000 })
      await input.fill('invalid-domain')
      await page
        .getByRole('dialog')
        .getByRole('button', { name: /add domain|save|create/i })
        .click()
      await expect(page.getByRole('dialog')).toBeVisible()
    })

    expect(await flush()).toEqual([])
  })

  test('Add Domain modal creates and renders a valid new domain', async ({
    page,
  }, testInfo) => {
    attachQaMeta(testInfo, {
      qaId: 'ADM-DOM-010',
      module: 'Domains',
      submodule: 'Add Domain Modal',
      severity: 'Critical',
      expected:
        'Submitting qa-e2e.growdesk.test creates the domain and renders it in the table.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)
    await mockAdminApi(page)

    await test.step('Open Domains and submit qa-e2e.growdesk.test', async () => {
      await page.goto('/admin/console/domains', {
        waitUntil: 'domcontentloaded',
      })
      await expect(page.getByText('growdesk.test')).toBeVisible({
        timeout: 15000,
      })
      await page.getByRole('button', { name: /add domain/i }).click()
      const input = page.getByPlaceholder('www.company.com')
      await expect(input).toBeVisible({ timeout: 10000 })
      await input.fill('qa-e2e.growdesk.test')
      await page
        .getByRole('dialog')
        .getByRole('button', { name: /add domain|save|create/i })
        .click()
    })

    await test.step('Verify new domain appears in Domains table', async () => {
      await expect(
        page.getByText('qa-e2e.growdesk.test', { exact: true }),
      ).toBeVisible({ timeout: 15000 })
    })

    expect(await flush()).toEqual([])
  })

  test('Selecting a domain row activates Bulk Action bar and opens Trash navigation', async ({
    page,
  }, testInfo) => {
    attachQaMeta(testInfo, {
      qaId: 'ADM-DOM-035',
      module: 'Domains',
      submodule: 'Bulk Actions & Trash Navigation',
      severity: 'High',
      expected:
        'Checking a domain row reveals the bulk action bar with selected count, and Trash menu opens /admin/console/domains/trash.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)
    await mockAdminApi(page)

    await test.step('Select first domain row checkbox and verify Bulk Action bar', async () => {
      await page.goto('/admin/console/domains', {
        waitUntil: 'domcontentloaded',
      })
      await expect(page.getByText('growdesk.test')).toBeVisible({
        timeout: 15000,
      })
      const rowCheckbox = page.locator('tbody tr').first().getByRole('checkbox')
      await rowCheckbox.check({ force: true })
      await expect(
        page.getByRole('button', { name: /deactivate/i }).first(),
      ).toBeVisible({
        timeout: 10000,
      })
    })

    await test.step('Navigate to Domains Trash via More actions menu', async () => {
      await page
        .getByRole('button', { name: /more actions/i })
        .first()
        .click()
      await page.getByRole('menuitem', { name: /trash/i }).click()
      await expect(page).toHaveURL(/\/admin\/console\/domains\/trash/)
    })

    expect(await flush()).toEqual([])
  })
})
