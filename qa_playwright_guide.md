# GrowDesk QA Playwright Automation Guide

A single-source handbook for the QA team covering the standalone **GrowDesk QA Playwright** framework (`QA_TestCases_Playwright`), folder structure, `.env` setup for deployed and local URLs, module-wise and full regression commands, QA Portal reporting features, and `.spec.js` / `.spec.ts` test authoring.

*(See [README.md](./README.md) for the complete A-to-Z onboarding manual, helper API examples, and Antigravity AI workflows.)*

---

## 1. How the System Works

This workspace is a standalone Playwright automation suite with **one root configuration** (`playwright.config.js`), **one dependency install** (`package.json`), **one shared helper layer** (`pLaywright/_shared/`), and **one custom QA HTML Portal reporter** (`e2e/reporters/qaBugReportReporter.js`).

- **Supports `.spec.js` and `.spec.ts` together**: `testMatch` in `playwright.config.js` runs all `pLaywright/*/**/*.spec.{js,ts}` tests cleanly (and optionally `e2e/specs/**` if `INCLUDE_LEGACY_E2E=1`).
- **Targets any URL via `.env`**: No local build or Vite dev server is started by this folder. Configure `PLAYWRIGHT_BASE_URL` and `BACKEND_API_URL` in `.env` to run against **Staging / Deployed** links or a running **Local** environment.
- **Zero-duplication rule**: Never create nested `package.json`, `playwright.config.*`, or duplicate `fixtures/` / `helpers/` folders inside `pLaywright/<module>/`. Every module shares the root config and `pLaywright/_shared/`.
- **Single-worker live pacing**: By default (`E2E_LIVE=1`), Playwright executes sequentially (`workers: 1`) with human-like pacing (`PW_SPEED=normal`, `50ms` default `slowMo`) so live API calls and UI state transitions settle reliably.

---

## 2. Folder Structure

```text
QA_TestCases_Playwright/
├── package.json                          # @playwright/test & xlsx install + QA test scripts
├── playwright.config.js                  # Unified Playwright config (reads .env targets, no local webServer)
├── .env                                  # Target URLs (Deployed or Local), credentials, PW_SPEED
├── .env.example                          # Clean environment template for new QA machines
├── qa_playwright_guide.md                # Quick QA handbook
├── README.md                             # Complete A-to-Z QA & Antigravity AI manual
│
├── pLaywright/                           # PRIMARY MODULE-WISE TEST WORKSPACE
│   ├── playwright.md                     # Quick module layout note
│   ├── _shared/                          # Shared fixtures & helpers (DO NOT duplicate per module)
│   │   ├── fixtures/
│   │   │   └── authentication.fixture.ts # Worker-cached admin login + auto network/readiness/cleanup fixtures
│   │   └── helpers/
│   │       ├── backend-health.helper.ts  # Pre-flight /health reachability check
│   │       ├── cleanup.helper.ts         # Automatic post-test record soft-delete + permanent purge
│   │       ├── network-monitor.ts        # Captures /api/ calls, HTTP 4xx/5xx, console errors, page crashes
│   │       ├── page-readiness.helper.ts  # Waits for React mount, API idle, and skeletons/spinners
│   │       └── qa-test.helper.ts         # QARecorder class (steps, metadata, actual summary, JSON attachments)
│   │
│   ├── access-security/tests/            # Access & Security policy/MFA specs
│   ├── audit-logs/tests/                 # Audit Logs specs
│   ├── departments/tests/                # Departments & Department Details specs
│   ├── domains/tests/                    # Domains CRUD, search/filter, export, trash specs
│   ├── lifecycle/tests/                  # Account lifecycle specs
│   ├── locations/tests/                  # Locations & Location Details specs
│   ├── permission-matrix/tests/          # Permission Matrix specs
│   ├── responsiveness/                   # Cross-module mobile/tablet/desktop viewport audits
│   │   ├── helpers/                      # Device presets & layout overflow auditor
│   │   └── tests/                        # Auth/shell, Admin Console, Settings responsive specs
│   ├── roles/tests/                      # Roles & Role Details specs
│   ├── sessions/tests/                   # Admin Sessions specs
│   ├── settings/tests/                   # Profile, Security, Sessions, Preferences, Notifications specs
│   └── users/tests/                      # Users & User Details specs
│
├── e2e/                                  # CUSTOM QA PORTAL REPORTER, CLASSIFIER & CLI TOOLS
│   ├── fixtures/
│   │   ├── mockAdminApi.js               # Mock fixture for legacy specs (when testing offline)
│   │   └── qaWorkbookCases.json          # Synced QA workbook test case catalog
│   ├── reporters/
│   │   ├── qaBugReportReporter.js        # Generates HTML QA Portal, JSON summary, & Markdown bug reports
│   │   └── qa-report.css                 # Styling for the QA Portal UI
│   ├── specs/                            # Legacy smoke specs (optional via INCLUDE_LEGACY_E2E=1)
│   └── utils/
│       ├── createModulePlaywright.js     # Scaffolds pLaywright/<module>/tests/<module>.spec.ts
│       ├── runModulePlaywright.js        # Runs a single module under pLaywright/<module>/
│       ├── failureClassifier.js          # 15-category evidence-based failure classifier
│       ├── openLiveServerReport.js       # Auto-opens QA Portal in Live Server / local static server
│       ├── qaMeta.js                     # Structured QA metadata & runtime diagnostics helper
│       └── syncQaWorkbook.mjs            # Syncs QA Excel workbooks into qaWorkbookCases.json
│
└── .playwright/                          # TEST OUTPUTS & REPORTS
    ├── .auth/                            # Auto-generated cached login session (gitignored)
    ├── results/                          # Failure screenshots, videos, traces
    ├── html-report/                      # Built-in Playwright HTML report
    └── qa-portal/                        # Custom GrowDesk QA Portal (index.html, bugs/, evidence/)
```

---

## 3. Setup & Environment Configuration (`.env`)

Run once inside `QA_TestCases_Playwright/`:

```bash
npm install
npx playwright install chromium
```

Copy `.env.example` to `.env` (already pre-created) and configure your target:

### Deployed URL / Staging `.env` Setup
```env
E2E_LIVE=1
E2E_ENV=Staging

PLAYWRIGHT_BASE_URL=https://your-deployed-staging-url.com
BACKEND_API_URL=https://your-deployed-staging-url.com/api/v1

E2E_ADMIN_EMAIL=your-qa-admin@growdesks.com
E2E_ADMIN_PASSWORD=your-password

PW_SPEED=normal
```

### Local URL `.env` Setup
```env
E2E_LIVE=1
E2E_ENV=Local

PLAYWRIGHT_BASE_URL=http://localhost:5173
BACKEND_API_URL=http://localhost:5000/api/v1
```

Or keep Deployed URL in `.env` and run `npm run testcases:local` whenever testing locally!

---

## 4. Commands Reference

### A. Module-Wise Testing
| Goal | Command |
|---|---|
| Run all tests for **one module** (e.g. `users`, `roles`, `domains`) | `npm run testcases:module -- <module-name>` |
| Alias for single-module run | `npm run test:quick -- <module-name>` |
| Run **one specific spec file** | `npx playwright test pLaywright/<module>/tests/<file>.spec.ts` |
| Run a single test by title (`-g`) | `npm run testcases -- -g "test name"` |
| Scaffold a new module test folder | `npm run testcases:new -- <module-name>` |

### B. Full Regression Testing
| Goal | Command |
|---|---|
| Run **all** module specs using `.env` target | `npm run testcases` |
| Same full run alias | `npm run test:full` |
| Explicitly run against Local URLs (`http://localhost:5173`) | `npm run testcases:local` |
| Explicitly run against Live / `.env` target | `npm run testcases:live` |

### C. Visual Debugging & Interactive Modes
| Goal | Command |
|---|---|
| Watch browser live (`--headed`, 3 workers) | `npm run test:e2e:headed` |
| Open interactive Playwright UI (time-travel & step inspector) | `npm run test:e2e:ui` |
| Slow-motion single-worker headed debug (`PW_SPEED=slow`) | `npm run test:debug` |
| Debug a single module slowly in browser | `npm run test:debug -- pLaywright/<module>/tests/` |

### D. Reports & Live Server Auto-Open
| Goal | Command |
|---|---|
| Open GrowDesk QA Portal (`.playwright/qa-portal/index.html`) in Live Server | `npm run qa:report` |
| Open built-in Playwright HTML report | `npm run test:report` |
| Sync QA workbook Excel sheets | `npm run qa:import` |

---

## 5. QA Process Workflows

### 1. Daily Smoke / Sanity Check (After Deployment)
1. Confirm `.env` points to `PLAYWRIGHT_BASE_URL=<deployed-url>` and `BACKEND_API_URL=<deployed-api-url>`.
2. Run key checks:
   ```bash
   npm run testcases:module -- responsiveness
   npm run testcases:module -- users
   ```
3. Inspect the auto-opened QA Portal report (or run `npm run qa:report`).

### 2. Full Regression Testing (Before Release)
1. Run `npm run testcases` (or `npm run test:full`).
2. Review failed/flaky items in the QA Portal (`Passed`, `Failed`, `Flaky`, module tabs, severity filter, API logs, screenshots, videos, and `.md` bug cards in `.playwright/qa-portal/bugs/`).

### 3. Bug Recheck & Cross-Check
1. Run the affected spec slowly with visual browser feedback:
   ```bash
   npm run test:debug -- pLaywright/<module>/tests/<spec-file>
   ```
2. Cross-check related modules via `npm run testcases:module -- <related-module>`.

---

## 6. Rules for Writing Deployed-Safe `.spec.js` / `.spec.ts` Tests

1. **Place files in the right module**: `pLaywright/<module>/tests/<feature>.spec.ts` (or `.spec.js`). Never put feature specs inside `e2e/specs/`.
2. **Do NOT use `page.route()` mocks** in deployed regression specs—always test against the real UI and live API.
3. **Create unique test data & clean up**: Prefix records with a timestamp (e.g., `QA Test ${Date.now()}`) and register them with `cleanup.trackUser(id)` / `trackDomain(id)` / `trackLocation(id)` / `trackRole(id)` / `trackDepartment(id)` so staging stays clean.
4. **Use resilient selectors**: Prefer `getByRole`, `getByLabel`, `getByPlaceholder`, and `getByText` over fragile CSS class selectors.
5. **Reuse `pLaywright/_shared/`**: Import `{ test, expect }` from `authentication.fixture` and `QARecorder` from `qa-test.helper` rather than writing custom login or readiness code.
