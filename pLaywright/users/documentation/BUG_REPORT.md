# Discovered Application Bugs (Real Browser & Real Backend E2E)

All defects below were observed directly during real-browser Playwright execution against `http://localhost:5173` and `http://localhost:5000/api/v1`.

---

## BUG-001 (`ADM-USR-05`): Browser Tab Title Does Not Reflect Users Page
- **Module**: Users Directory (`Growdesk_client`)
- **Severity**: Low
- **Expected Result**: Tab title reflects the Users page (e.g., includes `"Users"`) and is not blank/undefined.
- **Actual Result**: `document.title` on `/admin/console/users` does not contain `"Users"` (static document title).
- **Evidence**: Captured in `reports/test_result.html` (`ADM-USR-05` failure screenshot, video, trace).
- **Suggested Investigation**: Add `<Helmet><title>Users | GrowDesk</title></Helmet>` (via `react-helmet-async`, already installed in `package.json`) inside `UserPage.jsx`.

---

## BUG-002 (`ADM-USR-51`): Sum of Status KPI Cards Does Not Equal Total Users
- **Module**: Users Directory / Backend Stats API (`GET /api/v1/admin/users/stats`)
- **Severity**: Critical
- **Expected Result**: `Created + Invited + Active + Inactive === Total Users`.
- **Actual Result**: Real backend `/api/v1/admin/users/stats` returned `total_users: 215`, while `created_users (41) + invited_users (78) + active_users (94) + deactivated_users (0) = 213` (a 2-record discrepancy).
- **Confirmed vs Suspected**:
  - *Confirmed*: `GET /api/v1/admin/users/stats` returned `215` total vs `213` sum of status buckets.
  - *Suspected*: 2 non-deleted records in the `users` table may have a legacy/null/unmapped `status` value not included in the 4 status bucket queries.
- **Evidence**: Captured in `reports/test_result.html` (`ADM-USR-51` network log, screenshot, video, trace).
- **Suggested Investigation**: Inspect `UserController.getUserStats` and the `users` table status distribution (`SELECT status, COUNT(*) FROM users WHERE deleted_at IS NULL GROUP BY status`).

---

## BUG-003 (`ADM-USR-182`): "Export as PDF" Uses Browser Print Frame Instead of Direct `.pdf` File Download
- **Module**: Users Directory (`UserPage.jsx` / `printUtils.js`)
- **Severity**: Critical (per QA Excel specification)
- **Expected Result**: Clicking PDF export downloads a `.pdf` file cleanly.
- **Actual Result**: Clicking `Export as PDF` invokes `printUsersReport()` which opens a browser print preview iframe rather than triggering a `.pdf` file download.
- **Evidence**: Captured in `reports/test_result.html` (`ADM-USR-182` screenshot, video, trace).
- **Suggested Investigation**: Confirm product requirement: if direct `.pdf` download is required, generate and save via `jspdf` (`doc.save('growdesk_users.pdf')`, already installed in `Growdesk_client`).
