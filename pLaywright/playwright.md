# GrowDesk QA Playwright Module Framework (`pLaywright/`)

Standard guide for organizing Playwright test specs per module inside `QA_TestCases_Playwright/pLaywright/` using **one root config** (`playwright.config.js`), **one root install** (`package.json`), and **one shared helper layer** (`pLaywright/_shared/`).

---

## 1. Zero-Duplication Directory Layout

```text
QA_TestCases_Playwright/
├── package.json                  # Standalone @playwright/test install
├── playwright.config.js          # Unified config running pLaywright/*/** against .env targets
├── .env                          # Local / Deployed URL & QA credentials
├── e2e/reporters/qaBugReportReporter.js
└── pLaywright/
    ├── playwright.md             # This quick guide
    ├── _shared/                  # Shared authentication fixture, network monitor, QARecorder, cleanup
    ├── users/tests/...           # Users & User Details test specs only
    ├── domains/tests/...         # Domains test specs only
    └── <module>/tests/...        # Any module's test specs only
```

> Do **not** place `package.json`, `playwright.config.ts`, `tsconfig.json`, or duplicate `fixtures/` / `helpers/` / `reporters/` inside individual `pLaywright/<module>/` folders.

---

## 2. Commands

- Create a new module test folder:
  `npm run testcases:new -- <module-name>`
- Run a single module:
  `npm run testcases:module -- <module-name>`
- Run **all** modules (`pLaywright/<module>/`):
  `npm run testcases`
- Run against Local App explicitly (`http://localhost:5173`):
  `npm run testcases:local`
- Generate & open unified QA HTML Portal report:
  `npm run qa:report` (also auto-opens `.playwright/qa-portal/index.html` in Live Server after runs)
