# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: pLaywright\users\tests\user-details\user-details-3dot-and-personal.spec.ts >> User Details - 3-Dot Action Menu & Personal Tab (Real Backend) >> USR-ACT-001 (3 dot) Open & Dismiss Three-Dot Action Menu
- Location: pLaywright\users\tests\user-details\user-details-3dot-and-personal.spec.ts:7:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('button[aria-label="More user actions"]:visible').first()
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('button[aria-label="More user actions"]:visible').first() with timeout 15000ms
  - waiting for locator('button[aria-label="More user actions"]:visible').first()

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
    - button "Startup Academy"
    - link "Help & FAQs":
      - /url: /admin/help-faqs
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
  - text: Fri, 11 Dec 2026 | 01:49 pm
  - button "Switch to Dark Mode"
  - button "AD"
- main:
  - heading "User details" [level=2]
  - text: Identity, organization, security, lifecycle, and activity information.
  - button "Back":
    - img
    - text: Back
  - button "More actions":
    - img
  - button "Change profile image":
    - img "Manu Mathew"
  - button "Change profile image":
    - img
  - heading "Manu Mathew" [level=3]
  - img
  - text: Active active
  - paragraph: manu@growdesks.com · USR-1001
  - text: +919898989898 Joined 12 Jan 2024, 08:15 pm
  - tablist:
    - tab "Personal" [selected]
    - tab "Organisation"
    - tab "Permission Matrix"
    - tab "Security & Sessions"
    - tab "Lifecycle"
    - tab "Activity"
  - heading "Personal information" [level=4]
  - paragraph: Contact and identity information. Email and number changes require email OTP verification.
  - paragraph: Full name
  - paragraph: Manu Mathew
  - button "Edit Full name":
    - img
  - paragraph: Email
  - paragraph: manu@growdesks.com
  - button "Edit Email":
    - img
  - paragraph: Number
  - paragraph: "+919898989898"
  - button "Edit Number":
    - img
  - paragraph: Date of birth
  - paragraph: —
  - button "Edit Date of birth":
    - img
  - paragraph: User ID
  - paragraph: USR-1001
  - paragraph: Joined on
  - paragraph: 12 Jan 2024, 08:15 pm
```