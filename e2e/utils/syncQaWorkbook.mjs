import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const XLSX = require('xlsx')

const SHEET_MODULE_MAP = {
  'GrowDesk-AC-Users': {
    module: 'User Management',
    submodule: 'Users Listing',
  },
  'GrowDesk-Draft-Users-Subpage': {
    module: 'User Management',
    submodule: 'User Details & Modals',
  },
  'GrowDesk-Draft-AC-Domain': {
    module: 'Domains',
    submodule: 'Domains Listing & Trash',
  },
  'GrowDesk-Draft-AC-Roles': {
    module: 'Roles',
    submodule: 'Roles Listing & Trash',
  },
  'GrowDesk-Draft-Roles-Subpage': {
    module: 'Roles',
    submodule: 'Role Details & Modals',
  },
  'GrowDesk-Draft-AC-Perm Matrix': {
    module: 'Permission Matrix',
    submodule: 'Permission Matrix',
  },
  'GrowDesk-Draft-AC-Departments': {
    module: 'Departments',
    submodule: 'Departments Listing & Trash',
  },
  'GrowDesk-Draft-Dept-Subpage': {
    module: 'Departments',
    submodule: 'Department Details & Modals',
  },
  'GrowDesk-Draft-AC-Locations': {
    module: 'Locations',
    submodule: 'Locations Listing & Trash',
  },
  'GrowDesk-Draft-Location-Subpage': {
    module: 'Locations',
    submodule: 'Location Details',
  },
  'GrowDesk-Draft-AC-Sessions': {
    module: 'Sessions',
    submodule: 'Admin Sessions',
  },
  'GrowDesk-Draft-A&S': {
    module: 'Access & Security',
    submodule: 'Security Policies & MFA',
  },
  'GrowDesk-Draft-AC-Audit Log': {
    module: 'Audit Logs',
    submodule: 'Audit Logs Listing',
  },
}

function pickField(row, candidates = []) {
  for (const key of candidates) {
    if (row[key] !== undefined && String(row[key]).trim() !== '') {
      return String(row[key]).trim()
    }
  }
  return ''
}

function normalizeSeverity(raw = '') {
  const v = String(raw).trim().toLowerCase()
  if (v.includes('crit') || v.includes('p0') || v.includes('blocker')) {
    return 'Critical'
  }
  if (v.includes('high') || v.includes('p1')) return 'High'
  if (v.includes('low') || v.includes('p3')) return 'Low'
  return 'Medium'
}

function normalizePriority(raw = '') {
  const v = String(raw).trim().toLowerCase()
  if (v.includes('p0') || v.includes('crit') || v.includes('urgent'))
    return 'P0'
  if (v.includes('p1') || v.includes('high')) return 'P1'
  if (v.includes('p3') || v.includes('low')) return 'P3'
  return 'P2'
}

function collectSpecQaIds(playwrightRoot) {
  const qaToSpec = new Map()
  if (!fs.existsSync(playwrightRoot)) return qaToSpec

  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        if (entry.name === 'testbugfix' || entry.name === '_shared') continue
        walk(full)
      } else if (/\.spec\.(ts|js)$/i.test(entry.name)) {
        const content = fs.readFileSync(full, 'utf8')
        const rel = path.relative(process.cwd(), full).replace(/\\/g, '/')
        const matches =
          content.match(/\b[A-Z]{2,5}-[A-Z]{2,6}(?:-[A-Z0-9]+)*\b/g) || []
        for (const id of matches) {
          if (!qaToSpec.has(id)) qaToSpec.set(id, rel)
        }
      }
    }
  }
  walk(playwrightRoot)
  return qaToSpec
}

function assessFrontendRelevance({ title = '', expected = '', layer = '' }) {
  const text = `${title} ${expected} ${layer}`.toLowerCase()
  const backendOnlyHints = [
    'migration',
    'mysql schema',
    'redis ttl',
    'cron job',
    'unit test repository',
    'backend-only',
  ]
  if (
    String(layer).toLowerCase() === 'backend-only' ||
    backendOnlyHints.some((h) => text.includes(h))
  ) {
    return {
      frontendRelevant: false,
      excludedReason:
        'Backend-only scenario without direct frontend UI/API-integration impact.',
    }
  }
  return { frontendRelevant: true, excludedReason: '' }
}

export function syncQaWorkbook(
  workbookPath = path.resolve(
    process.cwd(),
    '../GrowDesk Web- QA Test cases Working File.xlsx',
  ),
  outPath = path.resolve(process.cwd(), 'e2e/fixtures/qaWorkbookCases.json'),
) {
  if (!fs.existsSync(workbookPath)) {
    throw new Error(`QA Workbook not found at: ${workbookPath}`)
  }

  let preservedNonExcel = []
  if (fs.existsSync(outPath)) {
    try {
      const existing = JSON.parse(fs.readFileSync(outPath, 'utf8'))
      if (Array.isArray(existing.cases)) {
        preservedNonExcel = existing.cases.filter(
          (c) => c.source === 'AI' || c.source === 'Manual',
        )
      }
    } catch {
      preservedNonExcel = []
    }
  }

  const qaToSpec = collectSpecQaIds(path.resolve(process.cwd(), 'pLaywright'))
  const wb = XLSX.read(fs.readFileSync(workbookPath))
  const cases = []
  const seenIds = new Set()
  const duplicates = []
  const byModule = {}
  const nowIso = new Date().toISOString()

  for (const sheetName of wb.SheetNames) {
    const meta = SHEET_MODULE_MAP[sheetName]
    if (!meta) continue

    const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { defval: '' })
    for (const row of rows) {
      const qaId = pickField(row, ['Test case ID', 'Test Case ID', 'e'])
      const title = pickField(row, ['Test Title'])
      if (
        !qaId ||
        !title ||
        qaId.toLowerCase() === 'test case id' ||
        title.toLowerCase() === 'test title'
      ) {
        continue
      }

      if (seenIds.has(qaId)) {
        duplicates.push({ qaId, sheet: sheetName, title })
        continue
      }
      seenIds.add(qaId)

      const screen = pickField(row, ['Screen/Modal', 'Screen'])
      const submodule = screen || meta.submodule
      const severity = normalizeSeverity(pickField(row, ['Severity']))
      const priority = normalizePriority(
        pickField(row, ['Priority', 'Priorty', 'Severity']),
      )
      const preconditions = pickField(row, ['Preconditions', 'Precondition'])
      const rawSteps = pickField(row, ['Test Steps', 'Steps'])
      const steps = rawSteps
        ? rawSteps
            .split(/\r?\n/)
            .map((s) => s.trim())
            .filter(Boolean)
        : []
      const expected = pickField(row, ['Expected Result'])
      const layer = pickField(row, ['Layer', 'Scope', 'Type'])
      const relevance = assessFrontendRelevance({ title, expected, layer })
      const specFile = qaToSpec.get(qaId) || ''
      const automationStatus = !relevance.frontendRelevant
        ? 'excluded'
        : specFile
          ? 'automated'
          : 'pending_automation'

      cases.push({
        qaId,
        sheet: sheetName,
        module: meta.module,
        submodule,
        title,
        objective: title,
        preconditions,
        steps,
        severity,
        priority,
        expected,
        source: 'Excel',
        frontendRelevant: relevance.frontendRelevant,
        excludedReason: relevance.excludedReason,
        automationStatus,
        specFile,
        lastUpdated: nowIso,
      })

      byModule[meta.module] = (byModule[meta.module] || 0) + 1
    }
  }

  for (const extra of preservedNonExcel) {
    if (extra.qaId && !seenIds.has(extra.qaId)) {
      seenIds.add(extra.qaId)
      cases.push(extra)
      byModule[extra.module] = (byModule[extra.module] || 0) + 1
    }
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true })
  fs.writeFileSync(
    outPath,
    JSON.stringify(
      {
        sourceFile: path.basename(workbookPath),
        importedAt: nowIso,
        totalCases: cases.length,
        automatedCases: cases.filter((c) => c.automationStatus === 'automated')
          .length,
        excludedCases: cases.filter((c) => c.automationStatus === 'excluded')
          .length,
        duplicateCount: duplicates.length,
        duplicates,
        byModule,
        cases,
      },
      null,
      2,
    ),
    'utf-8',
  )

  return { totalCases: cases.length, byModule, outPath }
}

const result = syncQaWorkbook()
console.warn(
  `Synced ${result.totalCases} QA test cases into ${result.outPath}`,
  result.byModule,
)
