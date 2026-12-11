# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: pLaywright\domains\tests\domains\domains-search-filter-sort-pagination.spec.ts >> Domains — API Sorting, Search, Filters, Pagination, Error Recovery, RBAC & Responsiveness >> ADM-DOM-044 API 500 Error State & Retry Recovery on Domains Load
- Location: pLaywright\domains\tests\domains\domains-search-filter-sort-pagination.spec.ts:194:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('button', { name: 'Retry', exact: true })
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('button', { name: 'Retry', exact: true }) with timeout 15000ms
  - waiting for getByRole('button', { name: 'Retry', exact: true })

```

```yaml
- complementary:
  - link "Growdesk":
    - /url: /admin
    - img "Growdesk"
  - navigation:
    - link "Dashboard":
      - /url: /admin
    - link "Design System":
      - /url: /admin/design-system
    - button "Admin Console"
    - link "Users":
      - /url: /admin/console/users
    - link "Domains":
      - /url: /admin/console/domains
    - link "Roles":
      - /url: /admin/console/roles
    - link "Permission Matrix":
      - /url: /admin/console/permission-matrix
    - link "Departments":
      - /url: /admin/console/departments
    - link "Locations":
      - /url: /admin/console/locations
    - link "Lifecycle":
      - /url: /admin/console/lifecycle
    - link "Sessions":
      - /url: /admin/console/sessions
    - link "Audit Logs":
      - /url: /admin/console/audit-logs
    - link "Access & Security":
      - /url: /admin/console/access-security
    - button "Settings"
  - img "Manu Mathew"
  - paragraph: Manu Mathew
  - paragraph: manu@growdesks.com
  - button "Sign out"
  - button "Collapse sidebar"
- banner:
  - text: Tue, 01 Dec 2026 | 03:17 pm
  - button "Switch to Dark Mode"
  - button "AD"
- main:
  - heading "Domains" [level=2]
  - text: Control which email domains can be used for administrative accounts.
  - button "Add Domain"
  - button "More actions":
    - img
  - textbox "Search domain, ID, or administrator..."
  - button "All fields":
    - img
  - combobox: All Statuses
  - button "Advanced":
    - img
    - text: Advanced
  - button "Reset"
  - table:
    - rowgroup:
      - row "Sl/No Domain Total users Active users Status Created on Updated on Actions":
        - columnheader:
          - checkbox
        - columnheader "Sl/No"
        - columnheader "Domain"
        - columnheader "Total users"
        - columnheader "Active users"
        - columnheader "Status"
        - columnheader "Created on"
        - columnheader "Updated on"
        - columnheader "Actions"
    - rowgroup:
      - row "No domains found No approved email domains configured yet.":
        - cell "No domains found No approved email domains configured yet.":
          - img
          - heading "No domains found" [level=4]
          - paragraph: No approved email domains configured yet.
```