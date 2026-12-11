/**
 * Evidence-Based 15-Category Failure Classifier for GrowDesk QA.
 * Used by e2e/reporters/qaBugReportReporter.js.
 *
 * Rules:
 * - Never auto-assign Application Bug for missing locators or timeouts alone.
 * - Separate test priority from bug severity.
 * - Default to UNCONFIRMED_FAILURE when evidence is insufficient.
 */

export const FAILURE_CLASSES = {
  CONFIRMED_APPLICATION_BUG: 'CONFIRMED_APPLICATION_BUG',
  POTENTIAL_APPLICATION_BUG: 'POTENTIAL_APPLICATION_BUG',
  FRONTEND_RENDERING_ISSUE: 'FRONTEND_RENDERING_ISSUE',
  BACKEND_API_FAILURE: 'BACKEND_API_FAILURE',
  NETWORK_FAILURE: 'NETWORK_FAILURE',
  LOADING_OR_TIMING_ISSUE: 'LOADING_OR_TIMING_ISSUE',
  TEST_AUTOMATION_ISSUE: 'TEST_AUTOMATION_ISSUE',
  SELECTOR_OR_ASSERTION_ISSUE: 'SELECTOR_OR_ASSERTION_ISSUE',
  TEST_DATA_ISSUE: 'TEST_DATA_ISSUE',
  AUTHENTICATION_OR_PERMISSION_ISSUE: 'AUTHENTICATION_OR_PERMISSION_ISSUE',
  ENVIRONMENT_ISSUE: 'ENVIRONMENT_ISSUE',
  FLAKY_TEST: 'FLAKY_TEST',
  BLOCKED_TEST: 'BLOCKED_TEST',
  REQUIREMENT_AMBIGUITY: 'REQUIREMENT_AMBIGUITY',
  UNCONFIRMED_FAILURE: 'UNCONFIRMED_FAILURE',
}

export function classifyPlaywrightOutcome({
  rawError = '',
  notes = '',
  apiCalls = [],
  consoleErrors = [],
  pageErrors = [],
  isFlaky = false,
  isSkipped = false,
} = {}) {
  if (isSkipped) {
    return {
      code: FAILURE_CLASSES.BLOCKED_TEST,
      label: 'Blocked / Skipped',
      isApplicationBug: false,
      confidence: 'High',
      reason: 'Test was skipped or blocked before completing.',
      nextAction: 'Check test preconditions or skip conditions.',
    }
  }

  if (isFlaky) {
    return {
      code: FAILURE_CLASSES.FLAKY_TEST,
      label: 'Flaky Test (Passed on Retry)',
      isApplicationBug: false,
      confidence: 'Medium',
      reason:
        'Test failed on an earlier attempt and passed on retry, indicating a race condition or intermittent timing/API issue.',
      nextAction:
        'Inspect the first-attempt failure trace and network timing to eliminate race conditions.',
    }
  }

  const err = String(rawError || '').toLowerCase()
  const notesLower = String(notes || '').toLowerCase()
  const failedApiCalls = Array.isArray(apiCalls)
    ? apiCalls.filter((c) => c.failed || (c.status && c.status >= 400))
    : []
  const has5xx =
    failedApiCalls.some((c) => c.status >= 500) ||
    notesLower.includes('[http 5')
  const has401or403 =
    failedApiCalls.some((c) => c.status === 401 || c.status === 403) ||
    notesLower.includes('[http 401]') ||
    notesLower.includes('[http 403]')
  const has4xx =
    failedApiCalls.some((c) => c.status >= 400 && c.status < 500) ||
    notesLower.includes('[http 4')
  const hasPageCrash =
    (Array.isArray(pageErrors) && pageErrors.length > 0) ||
    notesLower.includes('[pageerror]') ||
    err.includes('typeerror') ||
    err.includes('referenceerror')

  if (
    err.includes('environment_issue') ||
    err.includes('econnrefused') ||
    err.includes('err_connection_refused') ||
    err.includes('net::err_name_not_resolved') ||
    err.includes('webserver')
  ) {
    return {
      code: FAILURE_CLASSES.ENVIRONMENT_ISSUE,
      label: 'Environment Issue',
      isApplicationBug: false,
      confidence: 'High',
      reason: 'Frontend or backend server was unreachable or failed to start.',
      nextAction:
        'Verify Growdesk-server, MySQL, and Vite dev server are running and healthy.',
    }
  }

  if (err.includes('net::err_') || err.includes('requestfailed')) {
    return {
      code: FAILURE_CLASSES.NETWORK_FAILURE,
      label: 'Network Failure',
      isApplicationBug: false,
      confidence: 'High',
      reason:
        'A browser network request failed before receiving a server response.',
      nextAction:
        'Inspect the Network Diagnostics table for aborted or dropped requests.',
    }
  }

  if (hasPageCrash) {
    return {
      code: FAILURE_CLASSES.FRONTEND_RENDERING_ISSUE,
      label: 'Frontend Rendering Issue',
      isApplicationBug: true,
      confidence: 'High',
      reason:
        'An unhandled JavaScript exception (pageerror/TypeError) occurred while rendering the UI.',
      nextAction:
        'Inspect the Technical Error Trace and browser console errors to fix the component crash.',
    }
  }

  if (has5xx) {
    return {
      code: FAILURE_CLASSES.BACKEND_API_FAILURE,
      label: 'Backend API Failure',
      isApplicationBug: true,
      confidence: 'High',
      reason:
        'The backend server returned an HTTP 5xx error during this workflow.',
      nextAction:
        'Inspect Growdesk-server logs for the failing 5xx endpoint listed in API Diagnostics.',
    }
  }

  if (has401or403) {
    return {
      code: FAILURE_CLASSES.AUTHENTICATION_OR_PERMISSION_ISSUE,
      label: 'Authentication / Permission Issue',
      isApplicationBug: true,
      confidence: 'Medium',
      reason:
        'The API returned HTTP 401/403, indicating an expired session, missing cookie, or RBAC permission mismatch.',
      nextAction:
        'Verify .env credentials, cached auth state, and role permission slugs.',
    }
  }

  if (has4xx) {
    return {
      code: FAILURE_CLASSES.POTENTIAL_APPLICATION_BUG,
      label: 'Potential Application Bug (HTTP 4xx)',
      isApplicationBug: true,
      confidence: 'Medium',
      reason:
        'A backend endpoint rejected the request with HTTP 4xx, which may indicate a frontend payload mismatch or validation bug.',
      nextAction:
        'Compare the request parameters and 4xx error message in API Diagnostics.',
    }
  }

  if (
    err.includes('strict mode violation') ||
    err.includes('syntaxerror') ||
    err.includes('cannot find module') ||
    err.includes('target closed') ||
    err.includes('target page, context or browser has been closed')
  ) {
    return {
      code: FAILURE_CLASSES.TEST_AUTOMATION_ISSUE,
      label: 'Test Automation Issue',
      isApplicationBug: false,
      confidence: 'High',
      reason:
        'The Playwright script encountered a strict-mode locator collision, closed page, or script syntax/import error.',
      nextAction:
        'Update the Playwright test locator or page lifecycle handling in the spec file.',
    }
  }

  if (
    err.includes('tobevisible') ||
    err.includes('waiting for') ||
    err.includes('timeout')
  ) {
    const emptyListReturned =
      Array.isArray(apiCalls) &&
      apiCalls.some(
        (c) =>
          c.method === 'GET' &&
          c.status === 200 &&
          c.responseSummary?.recordCount === 0,
      )
    if (emptyListReturned) {
      return {
        code: FAILURE_CLASSES.TEST_DATA_ISSUE,
        label: 'Test Data Issue',
        isApplicationBug: false,
        confidence: 'Medium',
        reason:
          'The API returned HTTP 200 with 0 records, so the expected row or item was not present in the database.',
        nextAction:
          'Ensure the test seeds or verifies required records before interacting with them.',
      }
    }

    const hadSlowApi =
      Array.isArray(apiCalls) &&
      apiCalls.some((c) => (c.durationMs || 0) > 2500)
    if (hadSlowApi || err.includes('timeout')) {
      return {
        code: FAILURE_CLASSES.LOADING_OR_TIMING_ISSUE,
        label: 'Loading / Timing Issue',
        isApplicationBug: false,
        confidence: 'Medium',
        reason:
          'The page or element timed out before finishing data loading or UI transitions.',
        nextAction:
          'Check the Execution Timeline and screenshot to see if data was still loading or if a selector changed.',
      }
    }

    return {
      code: FAILURE_CLASSES.SELECTOR_OR_ASSERTION_ISSUE,
      label: 'Selector / Assertion Issue',
      isApplicationBug: false,
      confidence: 'Medium',
      reason:
        'All observed API requests succeeded, but the expected UI element or text was not matched.',
      nextAction:
        'Inspect the screenshot to check whether the UI label changed or the frontend failed to render the returned data.',
    }
  }

  if (err.includes('tohaveurl') || err.includes('expect(')) {
    const hasConsoleErr =
      Array.isArray(consoleErrors) && consoleErrors.length > 0
    return {
      code: hasConsoleErr
        ? FAILURE_CLASSES.CONFIRMED_APPLICATION_BUG
        : FAILURE_CLASSES.POTENTIAL_APPLICATION_BUG,
      label: hasConsoleErr
        ? 'Confirmed Application Bug'
        : 'Potential Application Bug',
      isApplicationBug: true,
      confidence: hasConsoleErr ? 'High' : 'Medium',
      reason:
        'An explicit application assertion failed (URL, text, or state mismatch) despite valid page execution.',
      nextAction:
        'Compare Expected vs Actual results with the screenshot to confirm whether requirements or implementation changed.',
    }
  }

  return {
    code: FAILURE_CLASSES.UNCONFIRMED_FAILURE,
    label: 'Unconfirmed Failure',
    isApplicationBug: false,
    confidence: 'Low',
    reason:
      'Insufficient automated evidence to definitively classify this failure as an application bug or test issue.',
    nextAction:
      'Review the attached screenshot, video, trace, and Technical Error section to investigate further.',
  }
}
