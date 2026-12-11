# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: pLaywright\domains\tests\domains\domains-lifecycle-and-delete.spec.ts >> Domains — Activate/Deactivate Lifecycle, Delete & Trash Flows (Real Backend) >> ADM-DOM-034 to ADM-DOM-041 Deactivate ("Deactivating..."), Activate ("Activating..."), Delete ("Deleting...") & Trash Purge
- Location: pLaywright\domains\tests\domains\domains-lifecycle-and-delete.spec.ts:5:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText(/Domains moved to trash are soft-deleted and retained for 90 days/i).first()
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText(/Domains moved to trash are soft-deleted and retained for 90 days/i).first() with timeout 10000ms
  - waiting for getByText(/Domains moved to trash are soft-deleted and retained for 90 days/i).first()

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
  - text: Tue, 01 Dec 2026 | 03:16 pm
  - button "Switch to Dark Mode"
  - button "AD"
- main:
  - heading "Trash" [level=2]
  - text: Manage soft-deleted domains. Domains here will be permanently deleted after 90 days.
  - button "Back":
    - img
    - text: Back
  - paragraph: Deleted domains are soft-deleted and moved to Inactive status.
  - paragraph: They will be permanently deleted 90 days after deletion unless restored.
  - textbox "Search trashed domains..."
  - button "All fields":
    - img
    - text: All fields
  - combobox: Deleted By
  - button "Advanced":
    - img
    - text: Advanced
  - button "Reset"
  - table:
    - rowgroup:
      - row "Sl/No Domain Status Total users Expires on Deleted on Deleted by Actions":
        - columnheader:
          - checkbox
        - columnheader "Sl/No"
        - columnheader "Domain"
        - columnheader "Status"
        - columnheader "Total users"
        - columnheader "Expires on"
        - columnheader "Deleted on"
        - columnheader "Deleted by"
        - columnheader "Actions"
    - rowgroup:
      - row "1 qa-life-mx4iiga0.penoft.com DOM-0040 Inactive 0 01 Mar 2027, 03:16 PM 90 days remaining Today, 03:16 PM Manu Mathew Manu Mathew Super Administrator Restore qa-life-mx4iiga0.penoft.com Delete permanently qa-life-mx4iiga0.penoft.com":
        - cell:
          - checkbox
        - cell "1"
        - cell "qa-life-mx4iiga0.penoft.com DOM-0040"
        - cell "Inactive"
        - cell "0":
          - button "0"
        - cell "01 Mar 2027, 03:16 PM 90 days remaining"
        - cell "Today, 03:16 PM"
        - cell "Manu Mathew Manu Mathew Super Administrator":
          - img "Manu Mathew"
          - text: Manu Mathew Super Administrator
        - cell "Restore qa-life-mx4iiga0.penoft.com Delete permanently qa-life-mx4iiga0.penoft.com":
          - button "Restore qa-life-mx4iiga0.penoft.com":
            - img
          - button "Delete permanently qa-life-mx4iiga0.penoft.com":
            - img
      - row "2 www.test.com DOM-0032 Inactive 0 23 Feb 2027, 10:15 AM 84 days remaining 25 Nov 2026, 10:15 AM Manu Mathew Manu Mathew Super Administrator Restore www.test.com Delete permanently www.test.com":
        - cell:
          - checkbox
        - cell "2"
        - cell "www.test.com DOM-0032"
        - cell "Inactive"
        - cell "0":
          - button "0"
        - cell "23 Feb 2027, 10:15 AM 84 days remaining"
        - cell "25 Nov 2026, 10:15 AM"
        - cell "Manu Mathew Manu Mathew Super Administrator":
          - img "Manu Mathew"
          - text: Manu Mathew Super Administrator
        - cell "Restore www.test.com Delete permanently www.test.com":
          - button "Restore www.test.com":
            - img
          - button "Delete permanently www.test.com":
            - img
      - row "3 www.gmail.com DOM-0031 Inactive 0 22 Feb 2027, 05:58 PM 83 days remaining 24 Nov 2026, 05:58 PM Manu Mathew Manu Mathew Super Administrator Restore www.gmail.com Delete permanently www.gmail.com":
        - cell:
          - checkbox
        - cell "3"
        - cell "www.gmail.com DOM-0031"
        - cell "Inactive"
        - cell "0":
          - button "0"
        - cell "22 Feb 2027, 05:58 PM 83 days remaining"
        - cell "24 Nov 2026, 05:58 PM"
        - cell "Manu Mathew Manu Mathew Super Administrator":
          - img "Manu Mathew"
          - text: Manu Mathew Super Administrator
        - cell "Restore www.gmail.com Delete permanently www.gmail.com":
          - button "Restore www.gmail.com":
            - img
          - button "Delete permanently www.gmail.com":
            - img
      - row "4 testdomain.com DOM-0029 Inactive 0 21 Feb 2027, 01:35 PM 82 days remaining 23 Nov 2026, 01:35 PM Manu Mathew Manu Mathew Super Administrator Restore testdomain.com Delete permanently testdomain.com":
        - cell:
          - checkbox
        - cell "4"
        - cell "testdomain.com DOM-0029"
        - cell "Inactive"
        - cell "0":
          - button "0"
        - cell "21 Feb 2027, 01:35 PM 82 days remaining"
        - cell "23 Nov 2026, 01:35 PM"
        - cell "Manu Mathew Manu Mathew Super Administrator":
          - img "Manu Mathew"
          - text: Manu Mathew Super Administrator
        - cell "Restore testdomain.com Delete permanently testdomain.com":
          - button "Restore testdomain.com":
            - img
          - button "Delete permanently testdomain.com":
            - img
      - row "5 www.growdesks.com DOM-0005 Inactive 0 19 Feb 2027, 12:06 AM 80 days remaining 21 Nov 2026, 12:06 AM Manu Mathew Manu Mathew Super Administrator Restore www.growdesks.com Delete permanently www.growdesks.com":
        - cell:
          - checkbox
        - cell "5"
        - cell "www.growdesks.com DOM-0005"
        - cell "Inactive"
        - cell "0":
          - button "0"
        - cell "19 Feb 2027, 12:06 AM 80 days remaining"
        - cell "21 Nov 2026, 12:06 AM"
        - cell "Manu Mathew Manu Mathew Super Administrator":
          - img "Manu Mathew"
          - text: Manu Mathew Super Administrator
        - cell "Restore www.growdesks.com Delete permanently www.growdesks.com":
          - button "Restore www.growdesks.com":
            - img
          - button "Delete permanently www.growdesks.com":
            - img
      - row "6 www.vishnu.com DOM-0003 Inactive 0 19 Feb 2027, 12:05 AM 80 days remaining 21 Nov 2026, 12:05 AM Manu Mathew Manu Mathew Super Administrator Restore www.vishnu.com Delete permanently www.vishnu.com":
        - cell:
          - checkbox
        - cell "6"
        - cell "www.vishnu.com DOM-0003"
        - cell "Inactive"
        - cell "0":
          - button "0"
        - cell "19 Feb 2027, 12:05 AM 80 days remaining"
        - cell "21 Nov 2026, 12:05 AM"
        - cell "Manu Mathew Manu Mathew Super Administrator":
          - img "Manu Mathew"
          - text: Manu Mathew Super Administrator
        - cell "Restore www.vishnu.com Delete permanently www.vishnu.com":
          - button "Restore www.vishnu.com":
            - img
          - button "Delete permanently www.vishnu.com":
            - img
  - paragraph: 1–6 of 6
```