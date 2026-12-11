# Beginner-Friendly Test Execution & Report Guide

This guide explains how to run the real-browser Playwright QA test suite against your running GrowDesk frontend (`http://localhost:5173`) and backend (`http://localhost:5000/api/v1`), and how to open the expandable HTML report.

---

## 1. Before You Run Tests

Make sure both servers are running in separate terminals:

1. **Backend Server**:
   ```powershell
   cd "e:\penoft\Grow Desk (M)\Growdesk-server"
   npm run dev
   ```
   Verify it is healthy by opening `http://localhost:5000/health` in your browser (`"status": "ok"`).

2. **Frontend Client**:
   ```powershell
   cd "e:\penoft\Grow Desk (M)\Growdesk_client"
   npm run dev
   ```
   Verify it opens at `http://localhost:5173`.

---

## 2. How to Run the Tests

Open a terminal inside the `test cases` folder:

```powershell
cd "e:\penoft\Grow Desk (M)\test cases"
```

### Run All Real-Browser E2E Tests
```powershell
npm test
```

### Watch Tests Run in a Visible Browser (Headed Mode)
```powershell
npm run test:headed
```

### Open Playwright Interactive UI Mode
```powershell
npm run test:ui
```

### Run Specific Feature Modules
```powershell
npm run test:auth         # Authentication & Users Directory KPIs
npm run test:users        # Users CRUD, Forms, Exports, Imports, Trash
npm run test:details      # User Details (3-dot menu + all 6 tabs)
npm run test:exploratory  # Responsive layouts & RBAC security checks
```

---

## 3. How to Open the Custom Expandable HTML Report (`test_result.html`)

After any test run completes, open:

```text
E:\penoft\Grow Desk (M)\test cases\reports\test_result.html
```

Or run:
```powershell
npm run test:report
```

Inside `test_result.html`:
- Click **any test row** (PASSED or FAILED) to expand its full 11-section report.
- **Failed tests** display `Bug Report – BUG-XXX` with inline **failure screenshot**, **playable screen recording**, **Playwright trace download**, **real API network log**, and **browser console errors**.
- **Passed tests** display `Test Execution Report – PASS-XXX` with executed steps, expected vs actual results, and real backend API status codes.
- Use the **All / Passed / Failed** filter pills, **Severity** dropdown, **Module** dropdown, and **Search** box (by QA ID like `ADM-USR-01` or `BUG-001`) to filter results, and click **Toggle Light/Dark** to switch themes.
