import { test, expect } from '@playwright/test'
import { mockAdminApi } from '../../fixtures/mockAdminApi.js'
import { attachQaMeta, attachRuntimeDiagnostics } from '../../utils/qaMeta.js'

const ADMIN_ROUTES = [
  { path: '/admin/console/users', heading: /users/i },
  { path: '/admin/console/users/trash', heading: /trash|deleted/i },
  { path: '/admin/console/domains', heading: /domain/i },
  { path: '/admin/console/domains/trash', heading: /trash|deleted/i },
  { path: '/admin/console/roles', heading: /role/i },
  { path: '/admin/console/roles/trash', heading: /trash|deleted/i },
  { path: '/admin/console/permission-matrix', heading: /permission/i },
  { path: '/admin/console/departments', heading: /department/i },
  { path: '/admin/console/departments/trash', heading: /trash|deleted/i },
  { path: '/admin/console/locations', heading: /location/i },
  { path: '/admin/console/locations/trash', heading: /trash|deleted/i },
  { path: '/admin/console/lifecycle', heading: /lifecycle/i },
  { path: '/admin/console/sessions', heading: /session/i },
  { path: '/admin/console/audit-logs', heading: /audit/i },
  { path: '/admin/console/access-security', heading: /access|security/i },
  { path: '/admin/settings/profile', heading: /profile/i },
]

test.describe('Admin Console — Global Route Smoke Gate', () => {
  test('All 16 Admin Console, Trash, Lifecycle, and Settings routes render cleanly', async ({
    page,
  }, testInfo) => {
    test.setTimeout(90000)
    attachQaMeta(testInfo, {
      qaId: 'QA-SMOKE-001',
      module: 'Admin Console',
      submodule: 'All Primary, Trash, Lifecycle & Settings Routes',
      severity: 'Critical',
      expected:
        'All 16 routes render their primary heading with zero console.error and zero uncaught pageerror exceptions.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)

    await test.step('Initialize authenticated Super Administrator session', async () => {
      await mockAdminApi(page)
    })

    for (const route of ADMIN_ROUTES) {
      await test.step(`Navigate to ${route.path} and verify heading renders`, async () => {
        await page.goto(route.path, { waitUntil: 'domcontentloaded' })
        await expect(
          page.getByRole('heading', { name: route.heading }).first(),
        ).toBeVisible({ timeout: 15000 })
      })
    }

    expect(await flush()).toEqual([])
  })
})
