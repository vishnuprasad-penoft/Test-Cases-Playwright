import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { openReportInLiveServer } from '../utils/openLiveServerReport.js'
import { classifyPlaywrightOutcome } from '../utils/failureClassifier.js'

function stripAnsi(str = '') {
  // eslint-disable-next-line no-control-regex
  return String(str).replace(/\u001b\[[0-9;]*m/g, '')
}

function escapeHtml(str = '') {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function getOsLabel() {
  const platform = os.platform()
  if (platform === 'win32') return `Windows (${os.release()})`
  if (platform === 'darwin') return `macOS (${os.release()})`
  return `${platform} (${os.release()})`
}

function formatDuration(ms = 0) {
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(2)}s`
}

function getAnnotation(annotations = [], type, fallback = '') {
  const found = annotations.find((a) => a.type === type)
  return found?.description || fallback
}

function collectTestSteps(result) {
  const steps = []
  let failedStep = ''

  const walk = (list = []) => {
    for (const step of list) {
      if (step.category === 'test.step' && step.title) {
        steps.push(step.title)
        if (step.error) {
          failedStep = step.title
        }
      }
      if (Array.isArray(step.steps) && step.steps.length > 0) {
        walk(step.steps)
      }
    }
  }
  walk(result.steps || [])
  return { steps, failedStep }
}

function getImpactSummary(severity = 'High', moduleName = 'Admin Console') {
  const sev = String(severity).toLowerCase()
  if (sev === 'critical') {
    return `Critical impact in ${moduleName}: real users cannot complete this main action or may see broken data.`
  }
  if (sev === 'high') {
    return `High impact in ${moduleName}: an expected user button, form, or navigation step failed to work properly.`
  }
  if (sev === 'medium') {
    return `Medium impact in ${moduleName}: secondary behavior did not match expectations, though the page still loads.`
  }
  return `Low impact in ${moduleName}: minor label, title, or visual detail did not match the requirement.`
}

function cleanValue(val = '') {
  return String(val)
    .replace(/^["']|["']$/g, '')
    .trim()
}

function humanizeFailure({
  rawError = '',
  title = '',
  moduleName = 'Admin Console',
  submodule = 'General',
  severity = 'High',
  failedStep = '',
  expected = '',
  notes = '',
}) {
  const err = String(rawError || '')
  const lower = err.toLowerCase()
  const notesLower = String(notes || '').toLowerCase()
  const stepContext = failedStep ? ` at step "${failedStep}"` : ''
  const impact = getImpactSummary(severity, moduleName)

  const expMatch = err.match(/Expected(?:\s+pattern|\s+substring)?:\s*(.+)/i)
  const recMatch = err.match(/Received(?:\s+string)?:\s*(.+)/i)
  const locMatch = err.match(/Locator:\s*(.+)/i)

  let humanActual =
    err.split('\n')[0] ||
    'The page did not show the expected content or behavior.'
  let humanDescription = `While testing "${title}" in the ${moduleName} (${submodule}) module${stepContext}, the screen did not behave as described in the QA requirement.`
  let fixIdea =
    'Open the attached failure screenshot and video recording to see what was shown on screen, then inspect the component state and API response.'

  if (notesLower.includes('[http 5') || lower.includes('http 5')) {
    humanActual =
      'The backend server returned an error (HTTP 500/5xx) while loading or saving data on this page.'
    humanDescription = `While running "${title}" in ${moduleName} (${submodule})${stepContext}, the browser called the backend API, which responded with a server error instead of succeeding.`
    fixIdea =
      'Check the backend controller logs for the failing endpoint listed in Network & Console Diagnostics below.'
  } else if (
    notesLower.includes('[http 403') ||
    notesLower.includes('[http 401')
  ) {
    humanActual =
      'The server rejected the user request with an Unauthorized/Forbidden (401/403) error.'
    humanDescription = `In ${moduleName} (${submodule})${stepContext}, the user account or session was not allowed to access this API endpoint.`
    fixIdea =
      'Verify the user role has the required permission slug in PERMISSIONS and that the login session cookie is active.'
  } else if (
    notesLower.includes('[pageerror]') ||
    lower.includes('typeerror')
  ) {
    humanActual =
      'An unexpected JavaScript crash occurred inside the browser while rendering this screen.'
    humanDescription = `In ${moduleName} (${submodule})${stepContext}, a runtime code error interrupted "${title}" so the UI could not complete.`
    fixIdea =
      'Review the Technical Error Trace in Section 11 to locate the component property that caused the crash.'
  } else if (lower.includes('tohaveurl')) {
    const exp = expMatch ? cleanValue(expMatch[1]) : 'the expected page URL'
    const rec = recMatch ? cleanValue(recMatch[1]) : 'an unexpected page'
    humanActual = `The browser navigated to "${rec}" instead of staying on or opening "${exp}".`
    humanDescription = `While testing navigation in ${moduleName} (${submodule})${stepContext}, clicking or navigating sent the user to the wrong page.`
    fixIdea =
      'Check the Back button, React Router navigate() call, or query-parameter preservation logic for this screen.'
  } else if (expMatch && recMatch) {
    const exp = cleanValue(expMatch[1])
    const rec = cleanValue(recMatch[1])
    humanActual = `The application displayed or returned "${rec}" instead of the expected "${exp}".`
    humanDescription = `In ${moduleName} (${submodule})${stepContext}, the value produced by the application ("${rec}") did not match the expected QA rule ("${exp}").`
  } else if (lower.includes('tobevisible') || lower.includes('waiting for')) {
    const target = locMatch
      ? cleanValue(locMatch[1])
      : 'the expected button, field, or message'
    humanActual = `The expected control or text (${target}) did not appear on the screen in time, so the test could not interact with it.`
    humanDescription = `While testing "${title}" in ${moduleName} (${submodule})${stepContext}, the browser waited for "${target}" to become visible on the page, but it never showed up. Expected: ${expected}`
    fixIdea =
      'Inspect the attached screenshot to see whether data failed to load, a permission guard hid the button, or the element text changed.'
  } else if (lower.includes('tohavecount(0)')) {
    humanActual =
      'A restricted or conditional button/element was still visible on the page when it should have been hidden.'
    humanDescription = `In ${moduleName} (${submodule})${stepContext}, a button or control that should be hidden for this user or state remained visible on screen.`
    fixIdea =
      'Check the <Can permission={...}> permission guard or conditional visibility check in the component.'
  } else if (lower.includes('timeout')) {
    humanActual =
      'The screen or action took longer than the allowed wait time and timed out before finishing.'
    humanDescription = `In ${moduleName} (${submodule})${stepContext}, the page waited too long for an action or element to respond.`
    fixIdea =
      'Check whether the frontend/backend server was slow or if a loading indicator remained stuck.'
  }

  return { humanActual, humanDescription, impact, fixIdea }
}

export function buildMarkdownBugReport(bug) {
  const stepsMd =
    bug.steps.length > 0
      ? bug.steps.map((s, idx) => `${idx + 1}. ${s}`).join('\n')
      : '1. Execute the automated test scenario.'

  const evidenceLines = [
    bug.screenshotRel
      ? `- Screenshot: Attached (${bug.screenshotRel})`
      : '- Screenshot: Not captured',
    bug.videoRel
      ? `- Screen Recording: Attached (${bug.videoRel})`
      : '- Screen Recording: Not required / not captured',
  ]

  return `# Bug Report – ${bug.bugId || bug.qaId || 'CASE'}

**1. Bug Title:**  
[${bug.module}] – ${bug.title}

**2. Module:**  
${bug.module}${bug.submodule ? ` -> ${bug.submodule}` : ''}

**3. Severity:**  
${bug.severity}

**4. Bug Description (Simple English):**  
${bug.description}

**5. Steps to Reproduce:**
${stepsMd}

**6. Expected Result:**  
${bug.expected}

**7. Actual Result (Simple English):**  
${bug.actual}

**8. Evidence:**
${evidenceLines.join('\n')}

**9. Environment:**
- Browser: ${bug.browser}
- OS: ${bug.os}
- Environment: ${bug.environment}${bug.baseUrl ? ` (${bug.baseUrl})` : ''}

**10. Test Result:**  
${bug.status === 'failed' ? 'Failed' : 'Passed'}

**11. Additional Notes:**  
${bug.notes || 'None.'}

**12. Suggested Fix Idea:**  
${bug.fixIdea || 'Review the error details and attached screenshot/video.'}
`
}

function buildExecutionTimeline({
  steps = [],
  failedStep = '',
  apiCalls = [],
  isFailed = false,
}) {
  const events = []
  if (steps.length > 0) {
    for (const s of steps) {
      const stepFailed = isFailed && failedStep && s === failedStep
      events.push({
        label: s,
        status: stepFailed ? 'FAILED' : 'PASSED',
      })
    }
  }
  if (apiCalls.length > 0) {
    const failedApi = apiCalls.filter(
      (c) => c.failed || (c.status && c.status >= 400),
    )
    events.push({
      label: `API Requests (${apiCalls.length} total, ${failedApi.length} failed)`,
      status: failedApi.length > 0 ? 'FAILED' : 'PASSED',
    })
  }
  if (events.length === 0) {
    events.push({
      label: 'Playwright Scenario Execution',
      status: isFailed ? 'FAILED' : 'PASSED',
    })
  }
  return events
}

function renderTimelineHtml(timeline = []) {
  if (!Array.isArray(timeline) || timeline.length === 0) return ''
  return `<div class="sub-block"><strong>Execution Timeline:</strong><ul class="timeline-list">${timeline
    .map(
      (t) =>
        `<li><span>${escapeHtml(t.label)}</span><span class="pill ${t.status === 'FAILED' ? 'pill-red' : 'pill-green'}">${escapeHtml(t.status)}</span></li>`,
    )
    .join('')}</ul></div>`
}

function renderApiDiagnosticsHtml(apiCalls = []) {
  if (!Array.isArray(apiCalls) || apiCalls.length === 0) {
    return '<p class="muted">No backend /api/v1 requests captured for this test.</p>'
  }
  const rows = apiCalls
    .slice(0, 25)
    .map((c) => {
      const paramsText = c.safeParams ? JSON.stringify(c.safeParams) : '—'
      const summaryText = c.responseSummary
        ? c.responseSummary.recordCount !== undefined
          ? `${c.responseSummary.recordCount} records`
          : c.responseSummary.message || (c.responseSummary.ok ? 'OK' : 'Error')
        : '—'
      const statusPill =
        c.failed || (c.status && c.status >= 400) ? 'pill-red' : 'pill-green'
      return `<tr>
        <td><code>${escapeHtml(c.method)}</code></td>
        <td><code>${escapeHtml(c.url)}</code></td>
        <td><span class="pill ${statusPill}">${escapeHtml(String(c.status ?? 'NET'))}</span></td>
        <td>${escapeHtml(String(c.durationMs ?? 0))}ms</td>
        <td><code>${escapeHtml(paramsText)}</code></td>
        <td>${escapeHtml(summaryText)}</td>
      </tr>`
    })
    .join('')
  return `<div class="sub-block"><strong>API Diagnostics (${apiCalls.length} calls):</strong>
    <div style="overflow-x:auto;margin-top:6px;">
      <table class="api-diag-table">
        <thead><tr><th>Method</th><th>Endpoint</th><th>Status</th><th>Duration</th><th>Safe Params</th><th>Summary</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </div>`
}

function renderTestCard(c, idx, envInfo) {
  const isFailed = c.status === 'failed'
  const isSkipped = c.status === 'skipped'
  const isFlaky = Boolean(c.isFlaky)
  const statusUpper = isFailed
    ? 'FAILED'
    : isSkipped
      ? 'SKIPPED'
      : isFlaky
        ? 'FLAKY'
        : 'PASSED'
  const statusClass = isFailed
    ? 'status-failed'
    : isSkipped || isFlaky
      ? 'status-skipped'
      : 'status-passed'
  const badgeLabel = isFailed
    ? c.bugId || c.caseRefId
    : isSkipped
      ? 'SKIPPED'
      : isFlaky
        ? `FLAKY (${c.passId || 'PASS'})`
        : c.passId
  const sevClass = `sev-${String(c.severity || 'Medium').toLowerCase()}`
  const displayQaId = c.qaId || `QA-${String(idx + 1).padStart(3, '0')}`
  const displayModule = c.submodule ? `${c.module} / ${c.submodule}` : c.module

  const stepsHtml =
    c.steps.length > 0
      ? `<ol class="step-list">${c.steps
          .map((s) => {
            const isFailStep = isFailed && c.failedStep && s === c.failedStep
            return `<li>${escapeHtml(s)}${isFailStep ? ' <span class="pill pill-red">Failed at this step</span>' : ''}</li>`
          })
          .join('')}</ol>`
      : '<p class="muted">Executed directly via Playwright test runner.</p>'

  const screenshotHtml = c.screenshotRel
    ? `<div class="evidence-box"><div class="evidence-label">${isFailed ? 'Failure Screenshot' : 'Screenshot'}</div><a href="${escapeHtml(c.screenshotRel)}" target="_blank"><img src="${escapeHtml(c.screenshotRel)}" alt="${escapeHtml(displayQaId)} screenshot" class="evidence-img" /></a></div>`
    : `<div class="evidence-box"><div class="evidence-label">Screenshot</div><p class="muted">${isFailed ? 'Evidence Not Available' : 'Not captured (only-on-failure policy)'}</p></div>`

  const videoHtml = c.videoRel
    ? `<div class="evidence-box"><div class="evidence-label">Screen Recording</div><video controls preload="metadata" class="evidence-video"><source src="${escapeHtml(c.videoRel)}" type="video/webm" />Your browser does not support video playback.</video></div>`
    : `<div class="evidence-box"><div class="evidence-label">Screen Recording</div><p class="muted">${isFailed ? 'Evidence Not Available' : 'Not retained (retain-on-failure policy)'}</p></div>`

  const traceHtml = c.traceRel
    ? `<div class="evidence-box"><div class="evidence-label">Playwright Trace</div><a class="btn-link" href="${escapeHtml(c.traceRel)}" download>Download Trace (.zip)</a></div>`
    : `<div class="evidence-box"><div class="evidence-label">Playwright Trace</div><p class="muted">${isFailed ? 'Not retained on first run' : 'Not retained'}</p></div>`

  const runtimeNotesHtml = c.notes
    ? `<div class="sub-block"><strong>Network &amp; Console Diagnostics:</strong><pre class="code-pre">${escapeHtml(c.notes)}</pre></div>`
    : '<p class="muted">No browser console, pageerror, or 4xx/5xx API failures captured.</p>'

  let detailsBody = ''

  const timelineHtml = renderTimelineHtml(c.timeline || [])
  const apiDiagHtml = renderApiDiagnosticsHtml(c.apiCalls || [])
  const classCode =
    c.classification?.code || (isFailed ? 'UNCONFIRMED_FAILURE' : 'PASSED')
  const classLabel =
    c.classification?.label || (isFailed ? 'Unconfirmed Failure' : 'Passed')
  const confidence = c.classification?.confidence || 'Medium'

  if (isFailed) {
    detailsBody = `
      <div class="report-card bug-report">
        <div class="report-header-bar failed-bar">
          <strong>${c.bugId ? `Bug Report &ndash; ${escapeHtml(c.bugId)}` : `Failure Analysis &ndash; ${escapeHtml(c.caseRefId || displayQaId)}`}</strong>
          <span class="mono-tag">QA Case: ${escapeHtml(displayQaId)} · ${escapeHtml(classCode)} (${escapeHtml(confidence)} confidence)</span>
        </div>
        <div class="report-grid">
          <div class="section"><span class="sec-num">1. Title:</span> [${escapeHtml(displayModule)}] &ndash; ${escapeHtml(c.title)}</div>
          <div class="section"><span class="sec-num">2. Classification &amp; Severity:</span> <span class="pill pill-red">${escapeHtml(classLabel)}</span> <span class="sev-badge ${sevClass}">${escapeHtml(c.severity)}</span></div>
          <div class="section"><span class="sec-num">3. Simple English Explanation:</span><p>${escapeHtml(c.description)}</p><p class="muted"><strong>Probable Reason:</strong> ${escapeHtml(c.classification?.reason || c.impact || 'Requires investigation.')}</p></div>
          <div class="section"><span class="sec-num">4. Steps &amp; Execution Timeline:</span>${stepsHtml}${timelineHtml}</div>
          <div class="section"><span class="sec-num">5. Expected Result:</span><p>${escapeHtml(c.expected)}</p></div>
          <div class="section"><span class="sec-num">6. Actual Result (Simple English):</span><p class="text-danger">${escapeHtml(c.actual)}</p></div>
          <div class="section"><span class="sec-num">7. Evidence &amp; API Diagnostics:</span>
            <div class="evidence-grid">${screenshotHtml}${videoHtml}${traceHtml}</div>
            ${apiDiagHtml}
            ${runtimeNotesHtml}
          </div>
          <div class="section"><span class="sec-num">8. Environment:</span>
            <ul class="env-list">
              <li><strong>Browser:</strong> ${escapeHtml(c.browser)} (Playwright)</li>
              <li><strong>OS:</strong> ${escapeHtml(c.os)}</li>
              <li><strong>Environment:</strong> ${escapeHtml(c.environment)}</li>
              <li><strong>Target URL:</strong> ${escapeHtml(c.baseUrl || envInfo.baseUrl || 'http://localhost:5173')}</li>
            </ul>
          </div>
          <div class="section"><span class="sec-num">9. Recommended Next Action:</span>
            <p>${escapeHtml(c.classification?.nextAction || c.fixIdea)} Inspect <code>${escapeHtml(c.file)}</code>.</p>
          </div>
          <div class="section">
            <details>
              <summary class="sec-num" style="cursor:pointer;">10. Technical Details (Raw Error &amp; Trace Reference)</summary>
              <div class="sub-block"><pre class="code-pre">${escapeHtml(c.rawError || c.actual)}</pre></div>
            </details>
          </div>
        </div>
      </div>
    `
  } else {
    detailsBody = `
      <div class="report-card pass-report">
        <div class="report-header-bar passed-bar">
          <strong>Test Execution Report &ndash; ${escapeHtml(c.passId || 'PASS')}${isFlaky ? ' (Passed on Retry)' : ''}</strong>
          <span class="mono-tag">QA Case: ${escapeHtml(displayQaId)}</span>
        </div>
        <div class="report-grid">
          <div class="section"><span class="sec-num">1. Test Title:</span> ${escapeHtml(c.title)}</div>
          <div class="section"><span class="sec-num">2. Module:</span> ${escapeHtml(displayModule)}</div>
          <div class="section"><span class="sec-num">3. Test Objective:</span><p>${escapeHtml(c.description)}</p></div>
          <div class="section"><span class="sec-num">4. Steps &amp; Execution Timeline:</span>${stepsHtml}${timelineHtml}</div>
          <div class="section"><span class="sec-num">5. Expected Result:</span><p>${escapeHtml(c.expected)}</p></div>
          <div class="section"><span class="sec-num">6. Actual Result:</span><p class="text-success">${escapeHtml(c.actual)}</p></div>
          <div class="section"><span class="sec-num">7. Verification Details &amp; API Checks:</span>
            <p>Frontend DOM, UI states, and assertions verified cleanly via Playwright.</p>
            ${apiDiagHtml}
            ${runtimeNotesHtml}
          </div>
          <div class="section"><span class="sec-num">8. Environment:</span>
            <ul class="env-list">
              <li><strong>Browser:</strong> ${escapeHtml(c.browser)} (Playwright)</li>
              <li><strong>OS:</strong> ${escapeHtml(c.os)}</li>
              <li><strong>Environment:</strong> ${escapeHtml(c.environment)}</li>
              <li><strong>Execution URL:</strong> ${escapeHtml(c.baseUrl || envInfo.baseUrl || 'http://localhost:5173')}</li>
            </ul>
          </div>
          <div class="section"><span class="sec-num">9. Evidence:</span>
            <div class="evidence-grid">${screenshotHtml}${videoHtml}${traceHtml}</div>
          </div>
          <div class="section"><span class="sec-num">10. Test Result:</span> <span class="pill ${isFlaky ? 'pill-red' : 'pill-green'}">${escapeHtml(statusUpper)}</span></div>
          <div class="section"><span class="sec-num">11. Additional Notes:</span>
            <p>Test file: <code>${escapeHtml(c.file)}</code>.</p>
          </div>
        </div>
      </div>
    `
  }

  return `
    <details class="test-item ${statusClass}" data-status="${escapeHtml(statusUpper)}" data-severity="${escapeHtml(c.severity)}" data-module="${escapeHtml(c.module)}" data-submodule="${escapeHtml(c.submodule || '')}" data-qaid="${escapeHtml(displayQaId.toLowerCase())}" data-title="${escapeHtml(c.title.toLowerCase())}" data-bugid="${escapeHtml((c.bugId || '').toLowerCase())}" id="test-${idx}">
      <summary class="test-summary">
        <div class="sum-left">
          <span class="chevron">&#9654;</span>
          <span class="status-dot"></span>
          <span class="qa-id-chip">${escapeHtml(displayQaId)}</span>
          <span class="test-title-text">${escapeHtml(c.title)}</span>
        </div>
        <div class="sum-right">
          <span class="mod-chip">${escapeHtml(displayModule)}</span>
          <span class="sev-badge ${sevClass}">${escapeHtml(c.severity)}</span>
          <span class="res-badge ${statusClass}">${escapeHtml(badgeLabel || statusUpper)}</span>
          <span class="dur-text">${escapeHtml(c.durationLabel)}</span>
        </div>
      </summary>
      <div class="test-details-body">
        ${detailsBody}
      </div>
    </details>
  `
}

export function renderHtmlReport(report) {
  const cases = report.cases || []
  const modules = Array.from(new Set(cases.map((c) => c.module))).sort()
  const severities = ['Critical', 'High', 'Medium', 'Low']
  const skippedCount = cases.filter((c) => c.status === 'skipped').length
  const cardsHtml = cases
    .map((c, idx) => renderTestCard(c, idx, report.environment || {}))
    .join('\n')

  const moduleTabsHtml = [
    `<button class="line-tab active" data-module="ALL" onclick="selectModuleTab('ALL', this)">
      <span>All Modules</span>
      <span class="tab-count pass-ct">&#10003; ${report.summary.passed}</span>
      ${report.summary.failed > 0 ? `<span class="tab-count fail-ct">&#10005; ${report.summary.failed}</span>` : ''}
    </button>`,
    ...modules.map((m) => {
      const modCases = cases.filter((c) => c.module === m)
      const modPass = modCases.filter((c) => c.status === 'passed').length
      const modFail = modCases.filter((c) => c.status === 'failed').length
      return `<button class="line-tab" data-module="${escapeHtml(m)}" onclick="selectModuleTab('${escapeHtml(m)}', this)">
        <span>${escapeHtml(m)}</span>
        <span class="tab-count pass-ct">&#10003; ${modPass}</span>
        ${modFail > 0 ? `<span class="tab-count fail-ct">&#10005; ${modFail}</span>` : ''}
      </button>`
    }),
  ].join('\n')

  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="color-scheme" content="dark light" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Playwright QA Test Report &mdash; GrowDesk</title>
  <style>
    :root {
      --color-canvas-default: #0d1117;
      --color-canvas-subtle: #161b22;
      --color-canvas-inset: #010409;
      --color-fg-default: #e6edf3;
      --color-fg-muted: #848d97;
      --color-border-default: #30363d;
      --color-border-muted: #21262d;
      --color-accent-fg: #58a6ff;
      --color-accent-emphasis: #1f6feb;
      --color-success-fg: #3fb950;
      --color-success-subtle: rgba(46, 160, 67, 0.15);
      --color-danger-fg: #f85149;
      --color-danger-subtle: rgba(248, 81, 73, 0.15);
      --color-attention-fg: #d29922;
      --color-attention-subtle: rgba(187, 128, 9, 0.15);
      --color-neutral-subtle: rgba(110, 118, 129, 0.2);
      --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif;
      --font-mono: ui-monospace, SFMono-Regular, SF Mono, Menlo, Consolas, Liberation Mono, monospace;
    }
    html[data-theme="light"] {
      --color-canvas-default: #ffffff;
      --color-canvas-subtle: #f6f8fa;
      --color-canvas-inset: #eff1f3;
      --color-fg-default: #1f2328;
      --color-fg-muted: #656d76;
      --color-border-default: #d0d7de;
      --color-border-muted: #d8dee4;
      --color-accent-fg: #0969da;
      --color-accent-emphasis: #0969da;
      --color-success-fg: #1a7f37;
      --color-success-subtle: #dafbe1;
      --color-danger-fg: #cf222e;
      --color-danger-subtle: #ffebe9;
      --color-attention-fg: #9a6700;
      --color-attention-subtle: #fff8c5;
      --color-neutral-subtle: rgba(175, 184, 193, 0.25);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      font-family: var(--font-sans);
      background: var(--color-canvas-default);
      color: var(--color-fg-default);
      font-size: 14px;
      line-height: 1.5;
    }
    .container { max-width: 1200px; margin: 0 auto; padding: 24px 20px 60px; }
    .topbar {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 12px; padding-bottom: 16px; border-bottom: 1px solid var(--color-border-default);
      margin-bottom: 20px;
    }
    .brand { display: flex; align-items: center; gap: 10px; }
    .brand h1 { margin: 0; font-size: 20px; font-weight: 600; }
    .env-bar { font-size: 12px; color: var(--color-fg-muted); display: flex; flex-wrap: wrap; gap: 14px; margin-top: 4px; }
    .theme-btn {
      background: var(--color-canvas-subtle); color: var(--color-fg-default);
      border: 1px solid var(--color-border-default); border-radius: 6px;
      padding: 6px 12px; cursor: pointer; font-size: 12px; font-weight: 500;
    }
    .theme-btn:hover { border-color: var(--color-accent-fg); }

    .summary-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
      gap: 10px; margin-bottom: 18px;
    }
    .stat-card {
      background: var(--color-canvas-subtle); border: 1px solid var(--color-border-default);
      border-radius: 6px; padding: 12px 14px;
    }
    .stat-label { font-size: 12px; color: var(--color-fg-muted); font-weight: 500; }
    .stat-val { font-size: 22px; font-weight: 700; margin-top: 2px; font-variant-numeric: tabular-nums; }
    .val-green { color: var(--color-success-fg); }
    .val-red { color: var(--color-danger-fg); }
    .val-yellow { color: var(--color-attention-fg); }
    .val-blue { color: var(--color-accent-fg); }

    .line-tabs-wrap {
      display: flex; align-items: center; gap: 4px; overflow-x: auto;
      border-bottom: 1px solid var(--color-border-default);
      margin-bottom: 14px; padding-bottom: 0;
      scrollbar-width: thin;
    }
    .line-tab {
      display: inline-flex; align-items: center; gap: 7px; white-space: nowrap;
      padding: 9px 14px; border: none; border-bottom: 2px solid transparent;
      background: transparent; color: var(--color-fg-muted); font-size: 13px;
      font-weight: 500; cursor: pointer; transition: color 0.15s, border-color 0.15s;
    }
    .line-tab:hover { color: var(--color-fg-default); }
    .line-tab.active {
      color: var(--color-fg-default); font-weight: 600;
      border-bottom-color: var(--color-accent-fg);
    }
    .tab-count {
      font-family: var(--font-mono); font-size: 11px; font-weight: 600;
      padding: 1px 6px; border-radius: 10px;
    }
    .pass-ct { background: var(--color-success-subtle); color: var(--color-success-fg); }
    .fail-ct { background: var(--color-danger-subtle); color: var(--color-danger-fg); }

    .toolbar {
      display: flex; flex-wrap: wrap; gap: 10px; align-items: center;
      background: var(--color-canvas-subtle); border: 1px solid var(--color-border-default);
      border-radius: 6px; padding: 12px; margin-bottom: 16px;
    }
    .search-input {
      flex: 1 1 240px; padding: 6px 10px; border-radius: 6px;
      border: 1px solid var(--color-border-default); background: var(--color-canvas-default);
      color: var(--color-fg-default); font-size: 13px;
    }
    .filter-select {
      padding: 6px 10px; border-radius: 6px; border: 1px solid var(--color-border-default);
      background: var(--color-canvas-default); color: var(--color-fg-default); font-size: 13px;
    }
    .pill-group { display: flex; flex-wrap: wrap; gap: 6px; }
    .filter-pill {
      padding: 5px 11px; border-radius: 20px; border: 1px solid var(--color-border-default);
      background: var(--color-canvas-default); color: var(--color-fg-muted);
      font-size: 12px; font-weight: 600; cursor: pointer;
    }
    .filter-pill.active {
      background: var(--color-accent-emphasis); color: #ffffff; border-color: var(--color-accent-emphasis);
    }

    .test-list { display: flex; flex-direction: column; gap: 8px; }
    details.test-item {
      border: 1px solid var(--color-border-default); border-radius: 6px;
      background: var(--color-canvas-subtle); overflow: hidden;
    }
    details.test-item.status-failed { border-left: 4px solid var(--color-danger-fg); }
    details.test-item.status-passed { border-left: 4px solid var(--color-success-fg); }
    details.test-item.status-skipped { border-left: 4px solid var(--color-attention-fg); }

    summary.test-summary {
      list-style: none; display: flex; flex-wrap: wrap; align-items: center;
      justify-content: space-between; gap: 10px; padding: 10px 14px; cursor: pointer;
    }
    summary.test-summary::-webkit-details-marker { display: none; }
    summary.test-summary:hover { background: var(--color-neutral-subtle); }
    details[open] summary.test-summary { border-bottom: 1px solid var(--color-border-default); }
    details[open] .chevron { transform: rotate(90deg); }
    .chevron { font-size: 10px; color: var(--color-fg-muted); transition: transform 0.15s ease; display: inline-block; }

    .sum-left { display: flex; align-items: center; gap: 8px; flex: 1 1 360px; min-width: 0; }
    .sum-right { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .status-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
    .status-passed .status-dot { background: var(--color-success-fg); }
    .status-failed .status-dot { background: var(--color-danger-fg); }
    .status-skipped .status-dot { background: var(--color-attention-fg); }

    .qa-id-chip {
      font-family: var(--font-mono); font-size: 11px; font-weight: 600;
      padding: 2px 7px; border-radius: 4px; background: var(--color-neutral-subtle);
      color: var(--color-accent-fg); white-space: nowrap;
    }
    .test-title-text { font-weight: 500; overflow: hidden; text-overflow: ellipsis; }
    .mod-chip { font-size: 11px; color: var(--color-fg-muted); padding: 2px 8px; border-radius: 12px; border: 1px solid var(--color-border-default); }
    .dur-text { font-family: var(--font-mono); font-size: 11px; color: var(--color-fg-muted); min-width: 52px; text-align: right; }

    .sev-badge, .res-badge, .pill {
      font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 12px; white-space: nowrap;
    }
    .sev-critical { background: var(--color-danger-subtle); color: var(--color-danger-fg); }
    .sev-high { background: var(--color-attention-subtle); color: var(--color-attention-fg); }
    .sev-medium { background: rgba(88,166,255,0.15); color: var(--color-accent-fg); }
    .sev-low { background: var(--color-neutral-subtle); color: var(--color-fg-muted); }

    .res-badge.status-passed, .pill-green { background: var(--color-success-subtle); color: var(--color-success-fg); }
    .res-badge.status-failed, .pill-red { background: var(--color-danger-subtle); color: var(--color-danger-fg); }
    .res-badge.status-skipped { background: var(--color-attention-subtle); color: var(--color-attention-fg); }

    .test-details-body { padding: 14px; background: var(--color-canvas-default); }
    .report-card { border: 1px solid var(--color-border-default); border-radius: 6px; overflow: hidden; }
    .report-header-bar {
      display: flex; justify-content: space-between; align-items: center;
      padding: 10px 14px; font-size: 13px; border-bottom: 1px solid var(--color-border-default);
    }
    .failed-bar { background: var(--color-danger-subtle); color: var(--color-danger-fg); }
    .passed-bar { background: var(--color-success-subtle); color: var(--color-success-fg); }
    .mono-tag { font-family: var(--font-mono); font-size: 12px; }
    .report-grid { padding: 14px; display: flex; flex-direction: column; gap: 10px; }
    .section { padding-bottom: 8px; border-bottom: 1px solid var(--color-border-muted); }
    .section:last-child { border-bottom: none; padding-bottom: 0; }
    .sec-num { font-weight: 700; color: var(--color-fg-default); margin-right: 6px; }
    .section p { margin: 4px 0 0; }
    .text-danger { color: var(--color-danger-fg); }
    .text-success { color: var(--color-success-fg); }
    .muted { color: var(--color-fg-muted); font-size: 12px; margin: 4px 0 0; }
    .step-list, .env-list { margin: 6px 0 0; padding-left: 20px; font-size: 13px; }
    .sub-block { margin-top: 8px; }
    .code-pre {
      margin: 6px 0 0; padding: 10px; border-radius: 6px;
      background: var(--color-canvas-inset); border: 1px solid var(--color-border-default);
      font-family: var(--font-mono); font-size: 11.5px; overflow-x: auto; white-space: pre-wrap;
    }
    .evidence-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; margin-top: 8px; }
    .evidence-box { border: 1px solid var(--color-border-default); border-radius: 6px; padding: 10px; background: var(--color-canvas-subtle); }
    .evidence-label { font-size: 12px; font-weight: 600; margin-bottom: 6px; }
    .evidence-img { width: 100%; max-height: 240px; object-fit: contain; border-radius: 4px; border: 1px solid var(--color-border-muted); }
    .evidence-video { width: 100%; max-height: 240px; border-radius: 4px; background: #000; }
    .btn-link {
      display: inline-block; padding: 5px 10px; border-radius: 6px; font-size: 12px; font-weight: 600;
      background: var(--color-accent-emphasis); color: #fff; text-decoration: none;
    }
    code { font-family: var(--font-mono); font-size: 12px; }
    .timeline-list { list-style: none; padding: 0; margin: 6px 0 0; display: flex; flex-direction: column; gap: 6px; }
    .timeline-list li { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 6px 10px; border: 1px solid var(--color-border-muted); border-radius: 4px; background: var(--color-canvas-subtle); font-size: 12.5px; }
    .api-diag-table { width: 100%; border-collapse: collapse; font-size: 12px; }
    .api-diag-table th, .api-diag-table td { border: 1px solid var(--color-border-muted); padding: 6px 8px; text-align: left; white-space: nowrap; }
    .api-diag-table th { background: var(--color-canvas-subtle); color: var(--color-fg-muted); font-weight: 600; }
  </style>
</head>
<body>
  <div class="container">
    <div class="topbar">
      <div>
        <div class="brand">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/><path d="M8 12l3 3 5-6" stroke="#3fb950" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <h1>Playwright QA Test Execution Report</h1>
        </div>
        <div class="env-bar">
          <span><strong>Environment:</strong> ${escapeHtml(report.environment?.name || 'Development')}</span>
          <span><strong>Browser:</strong> ${escapeHtml(report.environment?.browser || 'Chromium')}</span>
          <span><strong>Target URL:</strong> ${escapeHtml(report.environment?.baseUrl || 'http://127.0.0.1:4173')}</span>
          <span><strong>Generated:</strong> ${escapeHtml(new Date(report.generatedAt).toLocaleString())}</span>
        </div>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <button class="theme-btn" id="expandAllBtn" onclick="toggleAll(true)">Expand All</button>
        <button class="theme-btn" id="collapseAllBtn" onclick="toggleAll(false)">Collapse All</button>
        <button class="theme-btn" id="themeToggle" onclick="toggleTheme()">Toggle Light/Dark</button>
      </div>
    </div>

    <div class="summary-grid">
      <div class="stat-card"><div class="stat-label">Total Executed</div><div class="stat-val">${report.summary.total}</div></div>
      <div class="stat-card"><div class="stat-label">Passed (${report.summary.passRate ?? 0}%)</div><div class="stat-val val-green">${report.summary.passed}</div></div>
      <div class="stat-card"><div class="stat-label">Failed (${report.summary.failRate ?? 0}%)</div><div class="stat-val val-red">${report.summary.failed}</div></div>
      <div class="stat-card"><div class="stat-label">Flaky</div><div class="stat-val val-yellow">${report.summary.flaky ?? 0}</div></div>
      <div class="stat-card"><div class="stat-label">Skipped / Blocked</div><div class="stat-val val-yellow">${skippedCount}</div></div>
      <div class="stat-card"><div class="stat-label">Confirmed Bugs</div><div class="stat-val val-blue">${report.summary.confirmedBugs ?? 0}</div></div>
      <div class="stat-card"><div class="stat-label">Unconfirmed</div><div class="stat-val">${report.summary.unconfirmedFailures ?? 0}</div></div>
      <div class="stat-card"><div class="stat-label">Total Duration</div><div class="stat-val">${escapeHtml(report.summary.durationLabel)}</div></div>
    </div>

    <nav class="line-tabs-wrap" id="moduleLineTabs" aria-label="Test Modules">
      ${moduleTabsHtml}
    </nav>

    <div class="toolbar">
      <div class="pill-group" id="statusPills">
        <button class="filter-pill active" data-filter="ALL" onclick="setStatusFilter('ALL', this)">All (<span id="cntAll">${report.summary.total}</span>)</button>
        <button class="filter-pill" data-filter="PASSED" onclick="setStatusFilter('PASSED', this)">Passed (<span id="cntPass">${report.summary.passed}</span>)</button>
        <button class="filter-pill" data-filter="FAILED" onclick="setStatusFilter('FAILED', this)">Failed (<span id="cntFail">${report.summary.failed}</span>)</button>
        <button class="filter-pill" data-filter="FLAKY" onclick="setStatusFilter('FLAKY', this)">Flaky (<span id="cntFlaky">${report.summary.flaky ?? 0}</span>)</button>
        <button class="filter-pill" data-filter="SKIPPED" onclick="setStatusFilter('SKIPPED', this)">Skipped (<span id="cntSkip">${skippedCount}</span>)</button>
      </div>
      <input type="text" id="searchBox" class="search-input" placeholder="Search by QA ID, BUG ID, Module (e.g. Users, Locations), or Title..." oninput="applyFilters()" />
      <select id="severityFilter" class="filter-select" onchange="applyFilters()">
        <option value="ALL">All Severities</option>
        ${severities.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('')}
      </select>
      <select id="moduleFilter" class="filter-select" onchange="onModuleDropdownChange(this.value)">
        <option value="ALL">All Modules</option>
        ${modules.map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join('')}
      </select>
    </div>

    <div class="test-list" id="testList">
      ${cardsHtml}
    </div>
  </div>

  <script>
    let currentStatus = 'ALL';
    let currentModule = 'ALL';

    function selectModuleTab(mod, btn) {
      currentModule = mod;
      document.querySelectorAll('#moduleLineTabs .line-tab').forEach(b => b.classList.remove('active'));
      if (btn) btn.classList.add('active');
      document.getElementById('moduleFilter').value = mod;
      applyFilters();
    }

    function onModuleDropdownChange(mod) {
      currentModule = mod;
      document.querySelectorAll('#moduleLineTabs .line-tab').forEach(b => {
        b.classList.toggle('active', b.dataset.module === mod);
      });
      applyFilters();
    }

    function setStatusFilter(status, btn) {
      currentStatus = status;
      document.querySelectorAll('#statusPills .filter-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      applyFilters();
    }

    function applyFilters() {
      const q = (document.getElementById('searchBox').value || '').trim().toLowerCase();
      const sev = document.getElementById('severityFilter').value;
      const mod = currentModule;
      let modAll = 0, modPass = 0, modFail = 0, modFlaky = 0, modSkip = 0;

      document.querySelectorAll('details.test-item').forEach(el => {
        const st = el.dataset.status;
        const s = el.dataset.severity;
        const m = el.dataset.module;
        const text = (el.dataset.qaid + ' ' + el.dataset.title + ' ' + el.dataset.bugid + ' ' + el.dataset.module + ' ' + el.dataset.submodule).toLowerCase();
        const matchMod = mod === 'ALL' || m === mod;
        const matchSev = sev === 'ALL' || s === sev;
        const matchSearch = !q || text.includes(q);
        if (matchMod && matchSev && matchSearch) {
          modAll++;
          if (st === 'PASSED') modPass++;
          else if (st === 'FAILED') modFail++;
          else if (st === 'FLAKY') modFlaky++;
          else modSkip++;
        }
        const matchStatus = currentStatus === 'ALL' || st === currentStatus;
        el.style.display = (matchStatus && matchSev && matchMod && matchSearch) ? '' : 'none';
      });

      document.getElementById('cntAll').textContent = modAll;
      document.getElementById('cntPass').textContent = modPass;
      document.getElementById('cntFail').textContent = modFail;
      const flakyEl = document.getElementById('cntFlaky');
      if (flakyEl) flakyEl.textContent = modFlaky;
      document.getElementById('cntSkip').textContent = modSkip;
    }

    function toggleAll(open) {
      document.querySelectorAll('details.test-item').forEach(el => {
        if (el.style.display !== 'none') el.open = open;
      });
    }

    function toggleTheme() {
      const html = document.documentElement;
      html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark';
    }
  </script>
</body>
</html>`
}

class QaBugReportReporter {
  constructor() {
    this.cases = []
    this.bugCounter = 0
    this.passCounter = 0
    this.startTime = Date.now()
    this.baseUrl = ''
    this.browserName = 'Chromium'
  }

  onBegin(config) {
    this.startTime = Date.now()
    this.baseUrl = config?.projects?.[0]?.use?.baseURL || ''
    this.browserName =
      config?.projects?.[0]?.name?.replace(/^./, (c) => c.toUpperCase()) ||
      'Chromium'
  }

  onTestEnd(test, result) {
    const outDir = path.resolve(process.cwd(), '.playwright/qa-portal')
    const evidenceDir = path.join(outDir, 'evidence')
    fs.mkdirSync(evidenceDir, { recursive: true })

    const isSkipped = result.status === 'skipped'
    const isFailed = result.status !== 'passed' && !isSkipped
    const isFlaky =
      !isFailed &&
      !isSkipped &&
      (test.outcome?.() === 'flaky' || result.retry > 0)
    const passId =
      !isFailed && !isSkipped
        ? `PASS-${String(++this.passCounter).padStart(3, '0')}`
        : ''

    const annotations = test.annotations || []
    let qaMeta = null
    const qaMetaRaw = getAnnotation(annotations, 'qa-meta', '')
    if (qaMetaRaw) {
      try {
        qaMeta = JSON.parse(qaMetaRaw)
      } catch {
        qaMeta = null
      }
    }

    const relFile = path
      .relative(process.cwd(), test.location?.file || '')
      .replace(/\\/g, '/')
    const pLaywrightFolderMatch = relFile.match(/^pLaywright\/([^/]+)\//i)
    const e2eFolderMatch = relFile.match(/^e2e\/specs\/([^/]+)\//i)
    const folderSlug = pLaywrightFolderMatch?.[1] || e2eFolderMatch?.[1] || ''
    const inferredModule = folderSlug
      ? folderSlug
          .split('-')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ')
      : 'Admin Console'

    const rawAnnotationModule =
      getAnnotation(annotations, 'module', '') || qaMeta?.module || ''
    const rawAnnotationSubmodule =
      getAnnotation(annotations, 'submodule', '') || qaMeta?.submodule || ''

    // For pLaywright/<module>/ folders, always group under a single tab matching the folder name
    const moduleName = pLaywrightFolderMatch
      ? inferredModule
      : rawAnnotationModule || inferredModule
    const submodule =
      pLaywrightFolderMatch &&
      rawAnnotationModule &&
      rawAnnotationModule.toLowerCase() !== inferredModule.toLowerCase()
        ? rawAnnotationSubmodule && rawAnnotationSubmodule !== 'General'
          ? `${rawAnnotationModule} / ${rawAnnotationSubmodule}`
          : rawAnnotationModule
        : rawAnnotationSubmodule || 'General'
    const qaId = getAnnotation(annotations, 'qaId', '') || qaMeta?.qaId || ''
    const severity =
      getAnnotation(annotations, 'severity', '') || qaMeta?.severity || 'High'
    const expected =
      getAnnotation(annotations, 'expected', '') ||
      qaMeta?.expected ||
      'All assertions in this test scenario should pass without errors.'
    const environment = getAnnotation(
      annotations,
      'environment',
      process.env.E2E_ENV || 'Development',
    )

    const { steps: playwrightSteps, failedStep } = collectTestSteps(result)
    let recordedSteps = []
    const qaStepsRaw = getAnnotation(annotations, 'qa-steps', '')
    if (qaStepsRaw) {
      try {
        recordedSteps = JSON.parse(qaStepsRaw)
      } catch {
        recordedSteps = []
      }
    }
    const steps = playwrightSteps.length > 0 ? playwrightSteps : recordedSteps

    let screenshotRel = ''
    let videoRel = ''
    let traceRel = ''
    let runtimeNotes = ''
    let apiCalls = []
    let consoleErrors = []
    let pageErrors = []
    const qaNetLines = []

    const filePrefix = passId || qaId || `CASE-${this.cases.length + 1}`
    const safePrefix = filePrefix.replace(/[^a-zA-Z0-9_-]/g, '_')

    for (const att of result.attachments || []) {
      if (att.name === 'runtime-notes' && att.body) {
        runtimeNotes = att.body.toString('utf-8')
      }
      if (att.name === 'qa-network' && att.body) {
        try {
          const calls = JSON.parse(att.body.toString('utf-8'))
          if (Array.isArray(calls)) apiCalls = calls
          const failedCalls = apiCalls.filter(
            (c) => c.failed || (c.status && c.status >= 400),
          )
          for (const c of failedCalls) {
            qaNetLines.push(
              `[HTTP ${c.status ?? 'NET'}] ${c.method} ${c.url} (${c.durationMs ?? 0}ms)`,
            )
          }
        } catch {
          // ignore malformed qa-network attachment
        }
      }
      if (att.name === 'qa-console' && att.body) {
        try {
          const con = JSON.parse(att.body.toString('utf-8'))
          consoleErrors = con.consoleErrors || []
          pageErrors = con.pageErrors || []
          for (const e of consoleErrors) {
            qaNetLines.push(`[console.error] ${e.text}`)
          }
          for (const e of pageErrors) {
            qaNetLines.push(`[pageerror] ${e}`)
          }
        } catch {
          // ignore malformed qa-console attachment
        }
      }
      if (
        !screenshotRel &&
        att.contentType?.startsWith('image/') &&
        att.path &&
        fs.existsSync(att.path)
      ) {
        const destName = `${safePrefix}-screenshot.png`
        fs.copyFileSync(att.path, path.join(evidenceDir, destName))
        screenshotRel = `evidence/${destName}`
      }
      if (
        !videoRel &&
        att.contentType?.startsWith('video/') &&
        att.path &&
        fs.existsSync(att.path)
      ) {
        const destName = `${safePrefix}-recording.webm`
        fs.copyFileSync(att.path, path.join(evidenceDir, destName))
        videoRel = `evidence/${destName}`
      }
      if (
        !traceRel &&
        att.name === 'trace' &&
        att.path &&
        fs.existsSync(att.path)
      ) {
        const destName = `${safePrefix}-trace.zip`
        fs.copyFileSync(att.path, path.join(evidenceDir, destName))
        traceRel = `evidence/${destName}`
      }
    }

    if (!runtimeNotes && qaNetLines.length > 0) {
      runtimeNotes = qaNetLines.join('\n')
    }

    const customTitle = qaMeta?.title || test.title
    const customDescription = qaMeta?.objective || ''

    const rawError = isFailed
      ? stripAnsi(
          result.errors?.map((e) => e.message).join('\n\n') ||
            result.error?.message ||
            `Test exited with status: ${result.status}`,
        )
      : ''

    const humanized = isFailed
      ? humanizeFailure({
          rawError,
          title: customTitle,
          moduleName,
          submodule,
          severity,
          failedStep,
          expected,
          notes: runtimeNotes,
        })
      : {
          humanActual: isSkipped
            ? 'Test skipped.'
            : getAnnotation(
                annotations,
                'qa-actual',
                'All screen checks and assertions worked as expected.',
              ),
          humanDescription:
            customDescription ||
            `Automated QA verification in ${moduleName} (${submodule}).`,
          impact: '',
          fixIdea: '',
        }

    const classification =
      isFailed || isFlaky || isSkipped
        ? classifyPlaywrightOutcome({
            rawError,
            notes: runtimeNotes,
            apiCalls,
            consoleErrors,
            pageErrors,
            isFlaky,
            isSkipped,
          })
        : {
            code: 'PASSED',
            label: 'Passed',
            isApplicationBug: false,
            confidence: 'High',
            reason: 'All assertions and API checks passed cleanly.',
            nextAction: '',
          }

    const bugId =
      isFailed && classification.isApplicationBug
        ? `BUG-${String(++this.bugCounter).padStart(3, '0')}`
        : ''
    const caseRefId = isFailed
      ? bugId || `FAIL-${String(this.cases.length + 1).padStart(3, '0')}`
      : ''
    const timeline = buildExecutionTimeline({
      steps,
      failedStep,
      apiCalls,
      isFailed,
    })

    const entry = {
      bugId,
      caseRefId,
      passId,
      qaId,
      title: customTitle,
      module: moduleName,
      submodule,
      severity:
        isFailed && !classification.isApplicationBug
          ? 'Not yet determined'
          : severity,
      classification,
      isFlaky,
      timeline,
      apiCalls: apiCalls.slice(0, 25),
      description: humanized.humanDescription,
      impact: humanized.impact,
      steps,
      failedStep,
      expected,
      actual: humanized.humanActual,
      rawError,
      fixIdea: humanized.fixIdea,
      screenshotRel,
      videoRel,
      traceRel,
      browser: this.browserName,
      os: getOsLabel(),
      environment,
      baseUrl: this.baseUrl,
      status: isFailed ? 'failed' : isSkipped ? 'skipped' : 'passed',
      durationMs: result.duration || 0,
      durationLabel: formatDuration(result.duration || 0),
      notes: runtimeNotes,
      file: path
        .relative(process.cwd(), test.location?.file || '')
        .replace(/\\/g, '/'),
      markdown: '',
    }

    entry.markdown = buildMarkdownBugReport(entry)
    this.cases.push(entry)
  }

  async onEnd(_runResult) {
    const outDir = path.resolve(process.cwd(), '.playwright/qa-portal')
    const bugsDir = path.join(outDir, 'bugs')
    if (this.cases.length === 0 && fs.existsSync(path.join(outDir, 'index.html'))) {
      console.warn(
        '\n[GrowDesk QA Report] No tests executed; keeping existing QA Portal report intact.',
      )
      return
    }
    fs.mkdirSync(outDir, { recursive: true })
    if (fs.existsSync(bugsDir)) {
      fs.rmSync(bugsDir, { recursive: true, force: true })
    }
    fs.mkdirSync(bugsDir, { recursive: true })

    const failedCases = this.cases.filter((c) => c.status === 'failed')
    const passedCases = this.cases.filter((c) => c.status === 'passed')
    const flakyCases = this.cases.filter((c) => c.isFlaky)
    const confirmedBugs = failedCases.filter((c) => Boolean(c.bugId)).length
    const unconfirmedFailures = failedCases.filter((c) => !c.bugId).length
    const criticalOrHighBugs = failedCases.filter(
      (c) =>
        Boolean(c.bugId) &&
        (c.severity === 'Critical' || c.severity === 'High'),
    ).length

    for (const bug of failedCases.filter((c) => Boolean(c.bugId))) {
      fs.writeFileSync(
        path.join(bugsDir, `${bug.bugId}.md`),
        bug.markdown,
        'utf-8',
      )
    }

    const totalCount = this.cases.length
    const passRate =
      totalCount > 0 ? Math.round((passedCases.length / totalCount) * 100) : 0
    const failRate =
      totalCount > 0 ? Math.round((failedCases.length / totalCount) * 100) : 0
    const totalDurationMs = Date.now() - this.startTime
    const report = {
      generatedAt: new Date().toISOString(),
      environment: {
        browser: this.browserName,
        os: getOsLabel(),
        name: process.env.E2E_ENV || 'Development',
        baseUrl: this.baseUrl,
      },
      summary: {
        total: totalCount,
        passed: passedCases.length,
        failed: failedCases.length,
        flaky: flakyCases.length,
        confirmedBugs,
        unconfirmedFailures,
        passRate,
        failRate,
        criticalOrHighBugs,
        durationMs: totalDurationMs,
        durationLabel: formatDuration(totalDurationMs),
      },
      cases: this.cases,
    }

    fs.writeFileSync(
      path.join(outDir, 'report-data.json'),
      JSON.stringify(report, null, 2),
      'utf-8',
    )
    fs.writeFileSync(
      path.join(outDir, 'index.html'),
      renderHtmlReport(report),
      'utf-8',
    )

    console.warn(
      `\n[GrowDesk QA Report] Portal generated: ${path.join(outDir, 'index.html')} (${passedCases.length} passed, ${failedCases.length} failed)`,
    )

    if (this.cases.length > 0) {
      await openReportInLiveServer({
        workspaceDir: process.cwd(),
        relReportPath: '.playwright/qa-portal/index.html',
      })
    }
  }
}

export default QaBugReportReporter
