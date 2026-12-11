/**
 * Attaches structured QA test-case metadata to a Playwright test so the
 * custom Bug Report Reporter can populate Module, Submodule, Severity,
 * Expected Result, and QA Test IDs automatically.
 */
export function attachQaMeta(
  testInfo,
  {
    qaId = '',
    module = 'Admin Console',
    submodule = 'General',
    severity = 'High',
    expected = '',
    environment = process.env.E2E_ENV || 'Development',
  } = {},
) {
  const entries = [
    ['qaId', qaId],
    ['module', module],
    ['submodule', submodule],
    ['severity', severity],
    ['expected', expected],
    ['environment', environment],
  ]

  for (const [type, description] of entries) {
    if (description) {
      testInfo.annotations.push({ type, description: String(description) })
    }
  }
}

/**
 * Listens for browser console errors, uncaught page errors, and failed 4xx/5xx
 * API responses and attaches them as `runtime-notes` for the bug report's
 * Additional Notes section.
 */
export function attachRuntimeDiagnostics(page, testInfo) {
  const notes = []

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      notes.push(`[console.error] ${msg.text()}`)
    }
  })

  page.on('pageerror', (err) => {
    notes.push(`[pageerror] ${err.message}`)
  })

  page.on('response', (res) => {
    if (res.status() >= 400 && res.url().includes('/api/')) {
      notes.push(
        `[HTTP ${res.status()}] ${res.request().method()} ${res.url()}`,
      )
    }
  })

  return async () => {
    if (notes.length > 0) {
      await testInfo.attach('runtime-notes', {
        body: Buffer.from(notes.join('\n'), 'utf-8'),
        contentType: 'text/plain',
      })
    }
    return notes
  }
}
