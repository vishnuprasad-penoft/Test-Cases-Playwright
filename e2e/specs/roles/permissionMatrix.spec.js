import { test, expect } from '@playwright/test'
import { mockAdminApi } from '../../fixtures/mockAdminApi.js'
import { attachQaMeta, attachRuntimeDiagnostics } from '../../utils/qaMeta.js'

const VIEW_ONLY_USER = {
  id: 'rbac-reader-1',
  name: 'RBAC Scoped User',
  email: 'scoped@growdesk.test',
  role: 'Scoped Reader',
  is_super_admin: false,
}

test.describe('Permission Matrix & RBAC Guards (GrowDesk-Draft-AC-Perm Matrix)', () => {
  test('Permission Matrix page renders cleanly for authorized administrators', async ({
    page,
  }, testInfo) => {
    attachQaMeta(testInfo, {
      qaId: 'ADM-PRM-021',
      module: 'Permission Matrix',
      submodule: 'Permission Matrix Grid',
      severity: 'Critical',
      expected: 'Permission Matrix renders heading and controls cleanly.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)
    await mockAdminApi(page)

    await test.step('Navigate to /admin/console/permission-matrix', async () => {
      await page.goto('/admin/console/permission-matrix', {
        waitUntil: 'domcontentloaded',
      })
      await expect(
        page.getByRole('heading', { name: /permission/i }).first(),
      ).toBeVisible({ timeout: 15000 })
    })

    expect(await flush()).toEqual([])
  })

  test('Sidebar shows only modules present in user permissions and hides unauthorized modules', async ({
    page,
  }, testInfo) => {
    attachQaMeta(testInfo, {
      qaId: 'ADM-PRM-SIDEBAR-01',
      module: 'Permission Matrix',
      submodule: 'Sidebar Module Visibility',
      severity: 'Critical',
      expected:
        'Sidebar displays Users and Domains for users.directory.view + org.domains.view, and hides unpermitted modules.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)

    await mockAdminApi(page, {
      user: VIEW_ONLY_USER,
      permissions: ['users.directory.view', 'org.domains.view'],
    })

    await test.step('Load Users and verify permitted vs hidden sidebar links', async () => {
      await page.goto('/admin/console/users', { waitUntil: 'domcontentloaded' })
      await expect(page.getByText('QA User 1', { exact: true })).toBeVisible({
        timeout: 15000,
      })

      const sidebar = page.getByRole('complementary')
      await expect(
        sidebar.getByRole('link', { name: /^users$/i }),
      ).toBeVisible()
      await expect(
        sidebar.getByRole('link', { name: /^domains$/i }),
      ).toBeVisible()

      for (const hiddenLabel of [
        /^roles$/i,
        /^permission matrix$/i,
        /^departments$/i,
        /^locations$/i,
        /^lifecycle$/i,
        /^sessions$/i,
        /^audit logs$/i,
        /^access & security$/i,
      ]) {
        await expect(
          sidebar.getByRole('link', { name: hiddenLabel }),
        ).toHaveCount(0)
      }
    })

    expect(await flush()).toEqual([])
  })

  test('Direct URL navigation to unauthorized modules renders Access Restricted (403)', async ({
    page,
  }, testInfo) => {
    test.setTimeout(90000)
    attachQaMeta(testInfo, {
      qaId: 'ADM-PRM-ROUTE-01',
      module: 'Permission Matrix',
      submodule: 'Route Permission Guards',
      severity: 'Critical',
      expected:
        'Navigating directly to any unpermitted Admin Console route renders Access Restricted (403).',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)

    await mockAdminApi(page, {
      user: VIEW_ONLY_USER,
      permissions: ['users.directory.view'],
    })

    const forbiddenRoutes = [
      '/admin/console/domains',
      '/admin/console/roles',
      '/admin/console/permission-matrix',
      '/admin/console/departments',
      '/admin/console/locations',
      '/admin/console/sessions',
      '/admin/console/audit-logs',
      '/admin/console/access-security',
    ]

    for (const route of forbiddenRoutes) {
      await test.step(`Visit ${route} and assert Access Restricted (403)`, async () => {
        await page.goto(route, { waitUntil: 'domcontentloaded' })
        await expect(
          page.getByRole('heading', { name: /access restricted \(403\)/i }),
        ).toBeVisible({ timeout: 15000 })
      })
    }

    await flush()
  })

  test('View-only permissions hide Add/Edit actions across all CRUD modules and Permission Matrix', async ({
    page,
  }, testInfo) => {
    test.setTimeout(90000)
    attachQaMeta(testInfo, {
      qaId: 'ADM-PRM-ACTIONS-01',
      module: 'Permission Matrix',
      submodule: 'Action-Level RBAC Enforcement',
      severity: 'Critical',
      expected:
        'With only *.view permissions, Add/Edit actions are hidden across Users, Domains, Roles, Departments, Locations, and Permission Matrix.',
    })
    const flush = attachRuntimeDiagnostics(page, testInfo)

    await mockAdminApi(page, {
      user: VIEW_ONLY_USER,
      permissions: [
        'users.directory.view',
        'org.domains.view',
        'roles.roles.view',
        'org.departments.view',
        'org.locations.view',
        'roles.permissions.view',
      ],
    })

    const checks = [
      {
        path: '/admin/console/users',
        readyText: 'QA User 1',
        hiddenBtn: /add user/i,
      },
      {
        path: '/admin/console/domains',
        readyText: 'growdesk.test',
        hiddenBtn: /add domain/i,
      },
      {
        path: '/admin/console/roles',
        readyText: 'Operations Lead',
        hiddenBtn: /add role/i,
      },
      {
        path: '/admin/console/departments',
        readyText: 'Engineering',
        hiddenBtn: /add department/i,
      },
      {
        path: '/admin/console/locations',
        readyText: 'Bengaluru HQ',
        hiddenBtn: /add location/i,
      },
    ]

    for (const item of checks) {
      await test.step(`Verify ${item.hiddenBtn} is hidden on ${item.path}`, async () => {
        await page.goto(item.path, { waitUntil: 'domcontentloaded' })
        await expect(
          page.getByText(item.readyText, { exact: true }),
        ).toBeVisible({ timeout: 15000 })
        await expect(
          page.getByRole('button', { name: item.hiddenBtn }),
        ).toHaveCount(0)
      })
    }

    await test.step('Verify Edit Permissions is hidden on Permission Matrix', async () => {
      await page.goto('/admin/console/permission-matrix', {
        waitUntil: 'domcontentloaded',
      })
      await expect(
        page.getByRole('heading', { name: /permission/i }).first(),
      ).toBeVisible({ timeout: 15000 })
      await expect(
        page.getByRole('button', { name: /edit permissions|save changes/i }),
      ).toHaveCount(0)
    })

    expect(await flush()).toEqual([])
  })
})
