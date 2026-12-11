## Before using this repository Please install live server extension from the extention for auto open html report Extention Link: https://open-vsx.org/vscode/item?itemName=ritwickdey.LiveServer 

# GrowDesk QA Playwright Automation Suite

A standalone, zero-duplication Playwright E2E test execution and QA Reporting workspace built specifically for the **QA Engineering team** to test both **Deployed (Staging / UAT / Production)** and **Local** GrowDesk environments—with rich human-readable failure diagnostics, automatic screenshot/video/trace capture, interactive HTML QA Portal reporting, and VS Code / standalone Live Server auto-opening.

> **Pure QA Workspace**: All test execution, QA Portal HTML reporting, failure classification, evidence capture, and `.env` environment switching are enabled out of the box without touching the main React source repository (`Growdesk_client`). Automated AI source-code bugfixing pipelines are intentionally excluded from this QA repository.

---

## Table of Contents

1. [Architecture & Key Features](#1-architecture--key-features)
2. [Prerequisites & Installation](#2-prerequisites--installation)
3. [Folder Structure & Module Inventory](#3-folder-structure--module-inventory)
4. [Environment Configuration (`.env`) — Local & Deployed Links](#4-environment-configuration-env--local--deployed-links)
5. [Commands Reference](#5-commands-reference)
6. [Custom QA Portal Report & Auto Live Server](#6-custom-qa-portal-report--auto-live-server)
7. [Shared Fixtures, Helpers & Test Code Templates](#7-shared-fixtures-helpers--test-code-templates)
8. [QA Daily Testing Workflows](#8-qa-daily-testing-workflows)
9. [How to Use with Antigravity AI](#9-how-to-use-with-antigravity-ai)
10. [Troubleshooting Guide](#10-troubleshooting-guide)

---

## 1. Architecture & Key Features

Everything runs from **one root configuration** (`playwright.config.js`), **one root dependency install** (`package.json`), and **one shared helper layer** (`pLaywright/_shared/`):

- **Supports `.spec.ts` and `.spec.js` together**: `testMatch` executes all `pLaywright/*/**/*.spec.{js,ts}` tests cleanly. QA engineers can author new tests in **JavaScript (`.spec.js`)** or **TypeScript (`.spec.ts`)** with zero extra setup.
- **Zero-local-server dependency**: Unlike the client repository, `playwright.config.js` has **no `webServer`** command. Running `npm run testcases` runs directly against whatever live/deployed or already-running local URL is configured in `.env`.
- **Single-worker live stability**: Runs sequentially (`workers: 1`) when `E2E_LIVE` is active (`1`, default) with configurable pacing (`PW_SPEED=normal` -> `50ms`, `slow` -> `220ms`, `very-slow` -> `550ms`) so live API mutations, modals, and React Query caches settle reliably.
- **Worker-cached Authentication**: `authentication.fixture.ts` logs in once per worker using `.env` credentials, validates token expiry, caches cookies inside `.playwright/.auth/`, and shares the authenticated state across tests automatically.
- **Rich Custom HTML QA Portal (`e2e/reporters/qaBugReportReporter.js`)**:
  - Generates `.playwright/qa-portal/index.html`, `.playwright/qa-portal/report-data.json`, and individual Markdown bug files under `.playwright/qa-portal/bugs/BUG-XXX.md`.
  - Features Light/Dark theme, **Module Line Tabs**, Severity/Status/Text filters (`Passed`, `Failed`, `Flaky`, `Skipped`), Execution Step Timelines, Sanitized API Network Logs, Browser Console/Page Error Logs, 15-category Failure Classification (`e2e/utils/failureClassifier.js`), plain-English Failure Explanations, Screenshots, Video Recordings, and Playwright Trace links.
  - **Auto-opens in Live Server**: At the end of every test run (unless `CI` or `PLAYWRIGHT_NO_OPEN=1`), automatically serves and opens `.playwright/qa-portal/index.html` on `http://127.0.0.1:5505` using VS Code Live Server if installed, or a built-in Node static server fallback if VS Code Live Server is not installed.

---

## 2. Prerequisites & Installation

### Requirements
- **Node.js**: `>= 20.19.0`
- **npm**: `>= 10.0.0`
- **Target GrowDesk instance reachable**: Either a deployed URL (Staging/UAT) OR local `Growdesk_client` (`http://localhost:5173`) + `Growdesk-server` (`http://localhost:5000`).

### Step-by-Step Setup

1. Open terminal in `QA_TestCases_Playwright/`:
   ```powershell
   cd "QA_TestCases_Playwright"
   ```
2. Install Node dependencies (`@playwright/test` and `xlsx`):
   ```powershell
   npm install
   ```
3. Install Playwright Chromium browser (only needed once per machine):
   ```powershell
   npx playwright install chromium
   ```
4. Configure `.env`:
   - Edit the `.env` file (or copy `.env.example` to `.env` if setting up from scratch).
   - Set `PLAYWRIGHT_BASE_URL`, `BACKEND_API_URL`, `E2E_ADMIN_EMAIL`, and `E2E_ADMIN_PASSWORD`.
5. Verify test discovery:
   ```powershell
   npx playwright test --list
   ```
6. *(Optional)* Install VS Code / Cursor / Antigravity extension **Live Server (`ritwickdey.LiveServer`)** (listed in `.vscode/extensions.json`). Even without the extension, `openLiveServerReport.js` starts an automatic static server on port `5505` when opening reports!

---

## Main Html Report Location : QA_TestCases_Playwright\.playwright\qa-portal\index.html

## 3. Folder Structure & Module Inventory

```text
QA_TestCases_Playwright/
├── package.json                                  # Dependencies (@playwright/test, xlsx) & QA scripts
├── playwright.config.js                          # Root Playwright configuration (reads .env)
├── .env                                          # Active environment variables (gitignored)
├── .env.example                                  # Documented template for Deployed & Local setups
├── .gitignore                                    # Ignores node_modules, .env, .playwright/.auth, logs
├── qa_playwright_guide.md                        # Concise QA quick-reference guide
├── README.md                                     # Full A-to-Z documentation (this file)
│
├── .vscode/
│   ├── settings.json                             # Configures Live Server on 127.0.0.1:5505
│   └── extensions.json                           # Recommends ritwickdey.LiveServer & tooling
│
├── pLaywright/                                   # MODULE-WISE E2E TEST SUITES
│   ├── playwright.md                             # Quick layout reminder
│   ├── _shared/                                  # Centralized fixtures & utilities (DO NOT duplicate)
│   │   ├── fixtures/
│   │   │   └── authentication.fixture.ts         # adminPage, monitor, cleanup, apiBaseUrl, navigation hooks
│   │   └── helpers/
│   │       ├── backend-health.helper.ts          # Verifies /health or /auth/me before test execution
│   │       ├── cleanup.helper.ts                 # Auto soft-delete + permanent purge of QA test data
│   │       ├── network-monitor.ts                # Tracks /api/* status, duration, 4xx/5xx, console/page errors
│   │       ├── page-readiness.helper.ts          # waitForAppReady (DOM mount, API idle, skeletons) & humanPause
│   │       └── qa-test.helper.ts                 # QARecorder class (metadata, timed steps, network/console attach)
│   │
│   ├── access-security/tests/                    # Access & Security policy & MFA tests
│   ├── audit-logs/tests/                         # Audit logs listing, filters, exports, details
│   ├── departments/tests/                        # Departments & Department Details suites
│   ├── domains/tests/                            # Domains CRUD, search/filter/sort/pagination, lifecycle, export
│   ├── lifecycle/tests/                          # Account lifecycle flows
│   ├── locations/tests/                          # Locations & Location Details (including Excel-mapped specs)
│   ├── permission-matrix/tests/                  # Role & permission matrix verification
│   ├── responsiveness/                           # Cross-device responsiveness audits (mobile/tablet/desktop)
│   │   ├── helpers/device-presets.ts             # Mobile, tablet, laptop, desktop viewport definitions
│   │   ├── helpers/responsiveness-auditor.ts     # Detects horizontal overflow, clipped text, broken icons, overlaps
│   │   └── tests/                                # responsiveness-auth-and-shell, admin-console, settings
│   ├── roles/tests/                              # Roles listing, bulk actions, Role Details tabs & permissions
│   ├── sessions/tests/                           # Admin session tracking & revocation tests
│   ├── settings/tests/                           # Profile, Security, Sessions, Preferences, Notifications
│   └── users/tests/                              # Users CRUD, Users Details, modals, Excel workbook specs & docs
│
├── e2e/                                          # QA PORTAL REPORTER, CLASSIFIER & CLI UTILITIES
│   ├── fixtures/
│   │   ├── mockAdminApi.js                       # Offline mock helper for legacy specs only
│   │   └── qaWorkbookCases.json                  # Synced QA test case JSON from Excel workbooks
│   ├── reporters/
│   │   ├── qaBugReportReporter.js                # Custom reporter creating HTML Portal, JSON, & .md bug reports
│   │   └── qa-report.css                         # Styling for .playwright/qa-portal/index.html
│   ├── specs/                                    # Legacy smoke specs (only run if INCLUDE_LEGACY_E2E=1)
│   └── utils/
│       ├── createModulePlaywright.js             # Scaffolds pLaywright/<module>/tests/<module>.spec.ts
│       ├── runModulePlaywright.js                # Runs tests scoped to one module folder
│       ├── failureClassifier.js                  # Classifies failures into 15 evidence-based categories
│       ├── openLiveServerReport.js               # Serves & opens .playwright/qa-portal/index.html automatically
│       ├── qaMeta.js                             # Legacy annotation/diagnostic attach helpers
│       └── syncQaWorkbook.mjs                    # Converts QA Excel sheets into e2e/fixtures/qaWorkbookCases.json
│
└── .playwright/                                  # REPORTS & ARTIFACTS
    ├── .auth/                                    # Cached worker login session JSON (auto-managed)
    ├── html-report/                              # Standard Playwright HTML report
    ├── qa-portal/                                # GrowDesk QA Portal (index.html, report-data.json, bugs/, evidence/)
    └── results/                                  # Playwright failure screenshots, WebM recordings & trace zips
```

---

## 4. Environment Configuration (`.env`) — Local & Deployed Links

All Playwright runs automatically load `.env` from the root of `QA_TestCases_Playwright/`.

### A. Variable Reference
| Variable | Default / Options | Purpose |
|---|---|---|
| `E2E_LIVE` | `1` | `1` runs sequential live UI/API specs (`workers: 1`). Set `0` only for mocked runs. |
| `E2E_ENV` | `Staging` / `Local` / `Production` | Environment badge displayed inside the QA Portal header. |
| `PLAYWRIGHT_BASE_URL` | `https://...` or `http://localhost:5173` | Target frontend URL opened by Playwright. Also accepts `FRONTEND_URL` / `VITE_SITE_URL`. |
| `BACKEND_API_URL` | `https://.../api/v1` or `http://localhost:5000/api/v1` | Target API base URL for `/health` pre-flight check, network tracking & cleanup. Auto-derived from `PLAYWRIGHT_BASE_URL` origin if omitted on HTTPS targets. |
| `LOCAL_BASE_URL` | `http://localhost:5173` | Convenience override used by `npm run testcases:local`. |
| `LOCAL_API_URL` | `http://localhost:5000/api/v1` | Convenience API override used by `npm run testcases:local`. |
| `E2E_ADMIN_EMAIL` | email string | Admin account used by `authentication.fixture.ts` to sign in at `/admin/login`. |
| `E2E_ADMIN_PASSWORD` | password string | Password for `E2E_ADMIN_EMAIL`. |
| `PW_SPEED` | `normal` \| `slow` \| `very-slow` | Action pacing: `normal` (`50ms`), `slow` (`220ms`), `very-slow` (`550ms`). |
| `PLAYWRIGHT_SLOW_MO` | number (ms) | Optional exact millisecond delay overriding `PW_SPEED` (set `0` for max speed). |
| `PLAYWRIGHT_NO_OPEN` | `1` | Set to `1` to prevent auto-opening the browser after tests finish. |
| `INCLUDE_LEGACY_E2E` | `1` | Set to `1` to also run legacy `e2e/specs/**/*.spec.js`. |

### B. Testing a Deployed / Staging Link
Update `.env`:
```env
E2E_LIVE=1
E2E_ENV=Staging
PLAYWRIGHT_BASE_URL=https://staging.your-domain.com
BACKEND_API_URL=https://staging.your-domain.com/api/v1

E2E_ADMIN_EMAIL=qa-admin@growdesks.com
E2E_ADMIN_PASSWORD=your-staging-password
PW_SPEED=normal
```
Then run:
```powershell
npm run testcases
```

### C. Testing a Local Running Instance
Either update `.env` to point to `http://localhost:5173` / `http://localhost:5000/api/v1`, **or** keep your deployed URL in `.env` and invoke the local shortcut:
```powershell
npm run testcases:local
```
*(Ensure your local backend server and client Vite app are already running in separate terminals, because `QA_TestCases_Playwright` does not start dev servers automatically.)*

### D. One-Off Target Override from Terminal (PowerShell & Bash)
- **Windows PowerShell**:
  ```powershell
  $env:E2E_ENV="UAT"
  $env:PLAYWRIGHT_BASE_URL="https://uat.your-domain.com"
  $env:BACKEND_API_URL="https://uat.your-domain.com/api/v1"
  npm run testcases:module -- domains
  ```
- **macOS / Linux / Git Bash**:
  ```bash
  E2E_ENV=UAT PLAYWRIGHT_BASE_URL=https://uat.your-domain.com BACKEND_API_URL=https://uat.your-domain.com/api/v1 npm run testcases:module -- domains
  ```

---

## 5. Commands Reference

### Module-Wise Execution & Scaffolding
| Task | Command | Notes |
|---|---|---|
| List all discovered test specs | `npx playwright test --list` | Verifies config & specs without executing. |
| Run one entire module | `npm run testcases:module -- users` | Works for `users`, `roles`, `domains`, `locations`, `departments`, `responsiveness`, etc. |
| Alias for single-module run | `npm run test:quick -- roles` | Identical to `testcases:module`. |
| Run a single `.spec.ts` / `.spec.js` file | `npx playwright test pLaywright/domains/tests/domains/domains-add-and-edit.spec.ts` | Fast isolated verification. |
| Run specific test by title (`-g`) | `npm run testcases -- -g "Export CSV"` | Regex match against test title. |
| Scaffold a new module folder | `npm run testcases:new -- <module-name>` | Creates `pLaywright/<module-name>/tests/<module-name>.spec.ts`. |

### Full Suite Execution
| Task | Command | Notes |
|---|---|---|
| Run all module specs against `.env` target | `npm run testcases` | Standard entrypoint (`playwright test`). |
| Explicit full run alias | `npm run test:full` | Runs full Playwright suite. |
| Run all specs against Local URLs | `npm run testcases:local` | Targets `LOCAL_BASE_URL` / `http://localhost:5173`. |
| Run all specs explicitly in live mode | `npm run testcases:live` | Forces `E2E_LIVE=1`. |

### Interactive & Visual Debugging
| Task | Command | Notes |
|---|---|---|
| Watch tests run in visible browser | `npm run test:e2e:headed` | Launches Chromium headed (`--workers=3`). |
| Open Playwright UI Mode | `npm run test:e2e:ui` | Visual time-travel debugger, DOM snapshots, & network timeline. |
| Slow-motion visual debug (`220ms` delay) | `npm run test:debug` | Sequential headed run (`PW_SPEED=slow`, `workers: 1`). |
| Slow-debug one module | `npm run test:debug -- pLaywright/locations/tests/` | Ideal for visually confirming UI fixes. |

### Reporting & Workbook Tools
| Task | Command | Notes |
|---|---|---|
| Open QA Portal in Live Server | `npm run qa:report` | Also aliased as `npm run qa:portal`. Serves on `127.0.0.1:5505`. |
| Open standard Playwright HTML report | `npm run test:report` | Serves `.playwright/html-report`. |
| Sync QA Excel test cases to JSON | `npm run qa:import` | Runs `e2e/utils/syncQaWorkbook.mjs`. |

---

## 6. Custom QA Portal Report & Auto Live Server

Every test run automatically runs `e2e/reporters/qaBugReportReporter.js`, generating `.playwright/qa-portal/`:

- **`index.html`**: Interactive standalone QA Dashboard featuring:
  - **KPI Summary Cards**: Total Executed, Passed (`%`), Failed (`%`), Flaky, Skipped/Blocked, Confirmed Bugs, Unconfirmed, Total Duration.
  - **Environment Header**: Environment Name, Browser, Target URL, Generated Timestamp, Expand All / Collapse All, and Light/Dark Theme toggle.
  - **Module Line Tabs & Filters**: Filter by Module tab, Status pills (`All`, `Passed`, `Failed`, `Flaky`, `Skipped`), Severity dropdown, or live Search across QA ID, Bug ID, Module, Submodule, and Title.
  - **Detailed Expandable Cards**:
    - **Simple-English Failure Explanations**: Humanized `Expected Result`, `Actual Result`, `Description`, `Impact`, and `Suggested Check` tailored to the failure context (HTTP 5xx, 401/403, URL mismatch, text/value assertion mismatch, element visibility timeout, page crash, etc.).
    - **15-Category Failure Classifier (`e2e/utils/failureClassifier.js`)**: Automatically distinguishes `BACKEND_API_FAILURE`, `AUTHENTICATION_OR_PERMISSION_ISSUE`, `ENVIRONMENT_ISSUE`, `FRONTEND_RENDERING_ISSUE`, `CONFIRMED_APPLICATION_BUG`, `SELECTOR_OR_ASSERTION_ISSUE`, `LOADING_OR_TIMING_ISSUE`, `FLAKY_TEST`, etc., so QA does not falsely log environment/selector issues as app bugs.
    - **Execution Timeline**: Step-by-step PASS/FAIL breakdown recorded via `qa.step(...)`.
    - **API & Console Diagnostics**: Captured backend `/api/*` requests with status codes, durations, record counts, sanitized query params, and browser console/page errors.
    - **Visual Evidence**: Inline failure screenshot (`evidence/*-screenshot.png`), WebM video recording (`evidence/*-recording.webm`), and Playwright trace zip (`evidence/*-trace.zip`).
- **`bugs/<BUG-ID>.md`**: Ready-to-copy Markdown bug ticket files generated for every confirmed failure (`1. Bug Title` through `12. Suggested Investigation`).
- **`report-data.json`**: Machine-readable execution summary JSON.

### How Auto Live Server Works (`e2e/utils/openLiveServerReport.js`)
After tests complete (`onEnd`), `qaBugReportReporter` automatically calls `openReportInLiveServer()`:
1. Reads `.vscode/settings.json` (`host: 127.0.0.1`, `port: 5505` — isolated from port `5500` used by client dev workspaces).
2. If Live Server (`ritwickdey.liveserver`) is already serving on port `5505`, opens the report immediately.
3. Otherwise, if VS Code Live Server is installed locally, starts it in background serving `QA_TestCases_Playwright/`.
4. If VS Code Live Server is **not** installed, automatically starts a lightweight built-in Node static HTTP server on `127.0.0.1:5505` and opens `http://127.0.0.1:5505/.playwright/qa-portal/index.html` in the default browser!
5. You can also open the last generated report anytime without re-running tests using:
   ```powershell
   npm run qa:report
   ```

---

## 7. Shared Fixtures, Helpers & Test Code Templates

Always import from `pLaywright/_shared/` instead of rewriting login or readiness logic.

### Available Fixtures (`authentication.fixture.ts`)
- `adminPage`: Authenticated `Page` using worker-cached admin session cookies. Automatically monitors `/api/*`, wraps `goto` / `reload` / `goBack` / `goForward` with `waitForAppReady()`, and records failure video.
- `monitor`: `NetworkAndConsoleMonitor` instance capturing `apiCalls`, `consoleErrors`, and `pageErrors`.
- `cleanup`: `QACleanupHelper` supporting `trackUser(id)`, `trackDomain(id)`, `trackLocation(id)`, `trackRole(id)`, `trackDepartment(id)` — automatically soft-deletes & permanently purges test-created entities in `afterEach`/`teardown`.
- `apiBaseUrl`: Resolved backend `/api/v1` base URL.

### `QARecorder` API (`qa-test.helper.ts`)
```ts
const qa = new QARecorder(
  testInfo,
  {
    qaId: 'DOM-ADD-01',
    title: 'Create domain saves and appears in Domains table',
    module: 'Domains',
    severity: 'High', // 'Critical' | 'High' | 'Medium' | 'Low'
    objective: 'Verify creating a new domain updates table and backend cleanly.',
    expected: 'New domain appears in table without console or 5xx API errors.',
  },
  monitor,
);

await qa.step('Navigate to Domains page', async () => {
  await adminPage.goto('/admin/console/domains');
});

await qa.finalize('Created domain verified cleanly.');
```

### Complete Working `.spec.js` Example
You can write tests in plain JavaScript (`pLaywright/<module>/tests/<feature>.spec.js`):
```js
import { test, expect } from '../../_shared/fixtures/authentication.fixture';
import { QARecorder } from '../../_shared/helpers/qa-test.helper';

test.describe('Sample Feature QA Verification', () => {
  test('QA-SMP-01 Page loads and displays primary data', async ({
    adminPage,
    monitor,
  }, testInfo) => {
    const qa = new QARecorder(
      testInfo,
      {
        qaId: 'QA-SMP-01',
        title: 'Module page loads and renders KPI summary',
        module: 'Users',
        severity: 'High',
        objective: 'Confirm listing page loads cleanly against the target URL.',
        expected: 'Heading and primary table rows render with zero HTTP 5xx errors.',
      },
      monitor,
    );

    await qa.step('Open Users directory', async () => {
      await adminPage.goto('/admin/console/users');
      await expect(
        adminPage.getByRole('heading', { name: /Users/i }).first(),
      ).toBeVisible();
    });

    await qa.finalize('Users directory loaded cleanly.');
  });
});
```

### Rules for Deployed-Safe Test Authoring
1. **No `page.route()` network mocks**: Always exercise real backend endpoints and UI workflows.
2. **Use unique timestamps & cleanup**: Generate unique names/codes (`QA Domain ${Date.now()}`) and register IDs with `cleanup.track...()` so Staging data stays clean.
3. **Resilient locators**: Use `getByRole`, `getByLabel`, `getByPlaceholder`, `getByTestId`, or semantic text instead of utility CSS classes.
4. **Keep steps descriptive**: Wrap logical actions in `await qa.step('...', async () => { ... })` so the QA Portal generates crystal-clear reproduction steps on failure.

---

## 8. QA Daily Testing Workflows

### 1. Daily Smoke / Sanity Check (Post-Deployment)
```powershell
# 1. Confirm PLAYWRIGHT_BASE_URL in .env points to deployed Staging/UAT URL
npm run testcases:module -- responsiveness
npm run testcases:module -- users
# 2. Check the auto-opened QA Portal (or run: npm run qa:report)
```

### 2. Full Regression Suite (Pre-Release Sign-Off)
```powershell
npm run testcases
```
Wait for completion; review any failures in `.playwright/qa-portal/index.html` and attach `.playwright/qa-portal/bugs/*.md` + evidence screenshots/videos to Jira/Linear tickets.

### 3. Bug Fix Recheck (Visual Slow Mode)
```powershell
npm run test:debug -- pLaywright/roles/tests/roles-crud.spec.ts
```

---

## 9. How to Use with Antigravity AI

QA engineers can open `QA_TestCases_Playwright` directly in **Antigravity IDE** and collaborate with the AI agent to write, run, debug, and maintain test suites—without ever needing the application's React source repo.

### Step 1: Open Workspace & Set Target Environment
1. Open the `QA_TestCases_Playwright` folder in Antigravity.
2. Make sure `.env` points to either your **Deployed Staging URL** or your running **Local URL** and has valid QA admin credentials.

### Step 2: Ready-to-Use Antigravity Prompts for QA Tasks

#### Prompt A — Generate New Playwright Tests from Requirements / Acceptance Criteria
> "Create a new Playwright test file in `pLaywright/courses/tests/courses-schedule.spec.js` using `authentication.fixture.ts` and `QARecorder` (follow `pLaywright/playwright.md` and `qa_playwright_guide.md`). Test creating a course with schedule date & time, verifying the scheduled badge/clock, rescheduling inline, and cancelling schedule cleanup. Run it with `npm run testcases:module -- courses` and show me the result."

#### Prompt B — Scaffold & Test a Brand-New Module Against a Deployed URL
> "Scaffold a new module test folder using `npm run testcases:new -- announcements`. Write deployed-safe tests (no `page.route()` mocks, unique timestamps, cleanup) covering listing, search, filters, add/edit modal, and delete/trash. Run it against `https://staging.your-domain.com` and verify the QA Portal report."

#### Prompt C — Run Responsiveness & Mobile Overflow Audit
> "Run `npm run testcases:module -- responsiveness` against our `.env` URL and summarize any horizontal overflow, clipped text, overlapping controls, or small touch targets reported across mobile and tablet viewports."

#### Prompt D — Analyze Failed QA Test Reports (Read-Only Triage)
> "Inspect `.playwright/qa-portal/report-data.json` and the `.playwright/qa-portal/bugs/` markdown files from the latest test run. Group the failures by whether they are real application/backend bugs vs test-selector issues, explain the root cause from the captured API diagnostics/screenshots, and draft clear bug tickets we can share with developers."

#### Prompt E — Fix Brittle Locators or Flaky Timing in Existing Test Specs
> "`pLaywright/locations/tests/locations/locations-crud-and-bulk.spec.ts` failed after a UI label update. Inspect the failure screenshot and DOM trace in `.playwright/results/`, update the test selector cleanly in `pLaywright/locations/`, and re-run `npm run test:debug -- pLaywright/locations/tests/locations/locations-crud-and-bulk.spec.ts` to confirm it passes."

### Best Practices When Working with Antigravity AI
- Mention **"follow `qa_playwright_guide.md` and reuse `pLaywright/_shared/`"** so Antigravity never creates duplicate configs or login code.
- Ask Antigravity to verify selectors visually or via `npm run test:debug` / `--headed` whenever UI layouts change.
- Remember: this folder is strictly for **QA automation**—if Antigravity identifies an actual application/backend bug (HTTP 500 or wrong UI behavior), export the Markdown ticket from `.playwright/qa-portal/bugs/` and send it to the engineering repo/team rather than trying to edit app source code from here.

---

## 10. Troubleshooting Guide

| Symptom | Cause & Solution |
|---|---|
| **`[ENVIRONMENT_ISSUE] GrowDesk backend server is not reachable`** | Target `BACKEND_API_URL` in `.env` returned connection error or `/health` timed out. Verify the backend server is up (or `BACKEND_API_URL` matches your deployed API `/api/v1` origin). |
| **`Missing E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD in .env`** | Ensure `.env` exists in `QA_TestCases_Playwright/` with valid login credentials (`E2E_ADMIN_EMAIL`, `E2E_ADMIN_PASSWORD`). |
| **`npm run testcases` fails auth or redirects to `/admin/login`** | Delete stale session cache inside `.playwright/.auth/` and verify credentials in `.env` work manually on `${PLAYWRIGHT_BASE_URL}/admin/login`. |
| **Browser executable missing (`Executable doesn't exist`)** | Run `npx playwright install chromium` inside `QA_TestCases_Playwright/`. |
| **QA Portal HTML doesn't open automatically** | Check `PLAYWRIGHT_NO_OPEN` isn't `1`, ensure port `5505` in `.vscode/settings.json` isn't blocked, and run `npm run qa:report` manually to view logs. |
| **Tests click too fast or fail animations on slow staging servers** | Set `PW_SPEED=slow` (or `very-slow`) in `.env` and re-run. |
