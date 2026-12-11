import fs from 'node:fs'
import path from 'node:path'

/**
 * Stateful `/api/v1/**` Playwright route interceptor so the real Vite + React
 * application runs deterministically across all Admin Console modules, Trash,
 * Detail pages, and Settings without requiring a live backend database.
 */
function isLiveAuthCacheFresh(
  storagePath,
  metaPath,
  email,
  maxAgeMs = 8 * 60 * 1000,
) {
  if (!fs.existsSync(storagePath) || !fs.existsSync(metaPath)) return false
  try {
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf-8'))
    if (meta.email !== email) return false
  } catch {
    return false
  }
  const stat = fs.statSync(storagePath)
  return Date.now() - stat.mtimeMs < maxAgeMs
}

export async function mockAdminApi(
  page,
  {
    user = {
      id: 'admin-e2e-1',
      name: 'QA Super Admin',
      email: 'qa-admin@growdesk.test',
      role: 'Super Administrator',
      is_super_admin: true,
    },
    permissions = ['*'],
  } = {},
) {
  if (process.env.E2E_LIVE === '1') {
    const email =
      process.env.E2E_ADMIN_EMAIL || process.env.VITE_LOGIN_USERNAME || ''
    const password =
      process.env.E2E_ADMIN_PASSWORD || process.env.VITE_LOGIN_PASSWORD || ''
    const apiBase = (
      process.env.VITE_API_URL || 'http://localhost:5000/api/v1'
    ).replace(/\/+$/, '')
    const authDir = path.resolve(process.cwd(), '.playwright', '.auth')
    const storagePath = path.join(authDir, 'admin-storage.json')
    const metaPath = path.join(authDir, 'admin-meta.json')

    if (email && isLiveAuthCacheFresh(storagePath, metaPath, email)) {
      try {
        const state = JSON.parse(fs.readFileSync(storagePath, 'utf-8'))
        if (Array.isArray(state.cookies) && state.cookies.length > 0) {
          await page.context().addCookies(state.cookies)
        }
        if (Array.isArray(state.origins) && state.origins.length > 0) {
          await page.addInitScript((origins) => {
            const match = origins.find(
              (o) => o.origin === window.location.origin,
            )
            if (match && Array.isArray(match.localStorage)) {
              for (const { name, value } of match.localStorage) {
                window.localStorage.setItem(name, value)
              }
            }
          }, state.origins)
        }
        const meRes = await page.request.get(`${apiBase}/auth/me`)
        if (meRes.ok()) {
          return
        }
      } catch {
        // Fallback to fresh login below
      }
    }

    if (email && password) {
      const saveLiveAuth = async () => {
        fs.mkdirSync(authDir, { recursive: true })
        await page.context().storageState({ path: storagePath })
        fs.writeFileSync(
          metaPath,
          JSON.stringify({ email, cachedAt: new Date().toISOString() }),
          'utf-8',
        )
      }

      const loginRes = await page.request.post(`${apiBase}/auth/login`, {
        data: { email, password },
      })
      if (loginRes.ok()) {
        await saveLiveAuth()
        return
      }

      await page.goto('/admin/login', { waitUntil: 'domcontentloaded' })
      if (page.url().includes('/admin/login')) {
        const emailInput = page
          .locator('input[type="email"], input[name="email"]')
          .first()
        const passInput = page
          .locator('input[type="password"], input[name="password"]')
          .first()
        await emailInput.fill(email)
        await passInput.fill(password)
        await page.locator('button[type="submit"]').click()
        await page.waitForURL(/\/admin(?!\/login)/, { timeout: 15000 })
        await saveLiveAuth()
      }
    }
    return
  }
  const sampleUsers = Array.from({ length: 10 }, (_, idx) => ({
    id: `u-${idx + 1}`,
    user_id: `USR-${String(idx + 1).padStart(3, '0')}`,
    name: `QA User ${idx + 1}`,
    email: `qa.user${idx + 1}@growdesk.test`,
    role: 'Developer',
    department: 'Engineering',
    location: 'Bengaluru',
    status: 'active',
  }))

  let domainsState = [
    {
      id: 'DOM-0001',
      domain: 'growdesk.test',
      status: 'active',
      totalUsers: 12,
      activeUsers: 10,
      createdAt: '2026-01-15T10:00:00Z',
    },
  ]
  let trashedDomainsState = []

  let ssoState = {
    sso_enabled: true,
    max_devices: 3,
  }

  let settingsSessionsState = [
    {
      id: 'ses-1',
      is_current: true,
      status: 'Current',
      location: 'Kochi, Kerala',
      ip_address: '127.0.0.1',
      browser: 'Chrome',
      os: 'Windows',
      timestamp: '2026-11-28T09:00:00Z',
    },
    {
      id: 'ses-2',
      is_current: false,
      status: 'Active',
      location: 'Bengaluru, India',
      ip_address: '10.0.0.14',
      browser: 'Firefox',
      os: 'Windows',
      timestamp: '2026-11-28T02:00:00Z',
    },
  ]

  const sampleRoles = [
    {
      id: 'rol-1',
      roleId: 'ROL-001',
      name: 'Operations Lead',
      department: 'Engineering',
      status: 'active',
      permissions_count: 10,
      users_count: 2,
    },
  ]

  const sampleDepartments = [
    {
      id: 'dep-1',
      departmentId: 'DEP-001',
      name: 'Engineering',
      code: 'ENG',
      status: 'active',
      members_count: 15,
      roles_count: 3,
    },
  ]

  const sampleLocations = [
    {
      id: 'loc-1',
      locationId: 'LOC-001',
      name: 'Bengaluru HQ',
      city: 'Bengaluru',
      country: 'India',
      status: 'active',
      users_count: 25,
    },
  ]

  await page.route('**/api/v1/**', async (route) => {
    const req = route.request()
    const reqUrl = new URL(req.url())
    const path = reqUrl.pathname
    const method = req.method()

    const json = (payload, status = 200) =>
      route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify(payload),
      })

    if (path.endsWith('/auth/me')) {
      return json({
        success: true,
        data: { user, permissions },
      })
    }

    // Users
    if (path.endsWith('/admin/users/stats')) {
      return json({
        success: true,
        data: { total: 250, active: 230, inactive: 20, suspended: 0 },
      })
    }
    if (path.endsWith('/admin/users/trash/count')) {
      return json({ success: true, data: { count: 0, total: 0 } })
    }
    if (path.endsWith('/admin/users/bookmarks')) {
      return json({ success: true, data: [] })
    }
    if (path.endsWith('/admin/users/filter-options')) {
      return json({
        success: true,
        data: {
          roles: [{ label: 'Developer', value: 'Developer' }],
          departments: [{ label: 'Engineering', value: 'Engineering' }],
          locations: [{ label: 'Bengaluru', value: 'Bengaluru' }],
          statuses: [{ label: 'Active', value: 'active' }],
        },
      })
    }
    if (/\/admin\/users\/[^/]+$/.test(path) && !path.endsWith('/trash')) {
      const id = path.split('/').pop()
      return json({
        success: true,
        data: {
          id,
          user_id: 'USR-001',
          name: 'QA User 1',
          email: 'qa.user1@growdesk.test',
          role: 'Developer',
          department: 'Engineering',
          location: 'Bengaluru',
          status: 'active',
        },
      })
    }
    if (path.endsWith('/admin/users')) {
      const pageNum = Number(reqUrl.searchParams.get('page') || 1)
      return json({
        success: true,
        data: sampleUsers,
        pagination: {
          page: pageNum,
          limit: 10,
          total_records: 250,
          total_pages: 25,
        },
      })
    }

    // Domains (stateful Create, Edit, Soft Delete, Trash, Restore, Permanent Delete)
    if (path.endsWith('/admin/domains/stats')) {
      return json({
        success: true,
        data: {
          total: domainsState.length,
          active: domainsState.filter((d) => d.status === 'active').length,
          inactive: domainsState.filter((d) => d.status !== 'active').length,
        },
      })
    }
    if (path.endsWith('/admin/domains') && method === 'POST') {
      const body = req.postDataJSON() || {}
      const nextDom = {
        id: `DOM-${String(domainsState.length + trashedDomainsState.length + 1).padStart(4, '0')}`,
        domain: String(body.domain || '').toLowerCase(),
        status: body.status || 'active',
        totalUsers: 0,
        activeUsers: 0,
        createdAt: new Date().toISOString(),
      }
      domainsState = [nextDom, ...domainsState]
      return json({ success: true, data: nextDom }, 201)
    }
    if (/\/admin\/domains\/[^/]+\/restore$/.test(path) && method === 'POST') {
      const id = path.split('/').slice(-2)[0]
      const target = trashedDomainsState.find((d) => d.id === id)
      if (target) {
        trashedDomainsState = trashedDomainsState.filter((d) => d.id !== id)
        domainsState = [{ ...target, deletedAt: undefined }, ...domainsState]
      }
      return json({ success: true, data: target || { id } })
    }
    if (
      /\/admin\/domains\/[^/]+\/permanent$/.test(path) &&
      method === 'DELETE'
    ) {
      const id = path.split('/').slice(-2)[0]
      trashedDomainsState = trashedDomainsState.filter((d) => d.id !== id)
      return json({ success: true, data: { id } })
    }
    if (/\/admin\/domains\/[^/]+$/.test(path) && method === 'PATCH') {
      const id = path.split('/').pop()
      const body = req.postDataJSON() || {}
      domainsState = domainsState.map((d) =>
        d.id === id ? { ...d, ...body } : d,
      )
      const updated = domainsState.find((d) => d.id === id) || { id, ...body }
      return json({ success: true, data: updated })
    }
    if (/\/admin\/domains\/[^/]+$/.test(path) && method === 'DELETE') {
      const id = path.split('/').pop()
      const target = domainsState.find((d) => d.id === id)
      domainsState = domainsState.filter((d) => d.id !== id)
      if (target) {
        trashedDomainsState = [
          { ...target, deletedAt: new Date().toISOString() },
          ...trashedDomainsState,
        ]
      }
      return json({ success: true, data: { id } })
    }
    if (path.endsWith('/admin/domains')) {
      const onlyTrashed =
        reqUrl.searchParams.get('only_trashed') === 'true' ||
        reqUrl.searchParams.get('trashed') === 'true'
      const list = onlyTrashed ? trashedDomainsState : domainsState
      return json({
        success: true,
        data: list,
        pagination: {
          page: 1,
          limit: 10,
          total_records: list.length,
          total_pages: 1,
        },
      })
    }

    // Settings SSO & Sessions
    if (/\/users\/[^/]+\/sso$/.test(path) && method === 'PATCH') {
      const body = req.postDataJSON() || {}
      ssoState = {
        ...ssoState,
        ...(body.sso_enabled !== undefined
          ? { sso_enabled: Boolean(body.sso_enabled) }
          : {}),
        ...(body.max_devices !== undefined
          ? { max_devices: Number(body.max_devices) }
          : {}),
      }
      return json({ success: true, data: ssoState })
    }
    if (/\/users\/[^/]+\/sso$/.test(path)) {
      return json({ success: true, data: ssoState })
    }
    if (/\/users\/[^/]+\/sessions$/.test(path)) {
      return json({
        success: true,
        data: { sessions: settingsSessionsState },
      })
    }

    // Roles
    if (/\/admin\/roles\/[^/]+$/.test(path) && !path.endsWith('/trash')) {
      const id = path.split('/').pop()
      return json({
        success: true,
        data: { ...sampleRoles[0], id },
      })
    }
    if (path.endsWith('/admin/roles')) {
      return json({
        success: true,
        data: sampleRoles,
        pagination: { page: 1, limit: 10, total_records: 1, total_pages: 1 },
      })
    }

    // Departments
    if (/\/admin\/departments\/[^/]+$/.test(path) && !path.endsWith('/trash')) {
      const id = path.split('/').pop()
      return json({
        success: true,
        data: { ...sampleDepartments[0], id },
      })
    }
    if (path.endsWith('/admin/departments')) {
      return json({
        success: true,
        data: sampleDepartments,
        pagination: { page: 1, limit: 10, total_records: 1, total_pages: 1 },
      })
    }

    // Locations
    if (/\/admin\/locations\/[^/]+$/.test(path) && !path.endsWith('/trash')) {
      const id = path.split('/').pop()
      return json({
        success: true,
        data: { ...sampleLocations[0], id },
      })
    }
    if (path.endsWith('/admin/locations')) {
      return json({
        success: true,
        data: sampleLocations,
        pagination: { page: 1, limit: 10, total_records: 1, total_pages: 1 },
      })
    }

    if (path.includes('/stats')) {
      return json({ success: true, data: {} })
    }
    if (path.includes('/trash/count')) {
      return json({ success: true, data: { count: 0 } })
    }
    if (path.includes('/admin/permissions')) {
      return json({
        success: true,
        data: { roles: [], modules: [], matrix: {} },
      })
    }
    if (path.includes('/admin/access-security')) {
      return json({
        success: true,
        data: {
          mfa: { enforced: false, methods: [] },
          passwordPolicy: { minLength: 8 },
          sessionPolicy: { maxSessions: 5 },
          cohorts: [],
        },
      })
    }

    return json({
      success: true,
      data: [],
      pagination: {
        page: 1,
        limit: 10,
        total_records: 0,
        total_pages: 1,
      },
    })
  })
}
