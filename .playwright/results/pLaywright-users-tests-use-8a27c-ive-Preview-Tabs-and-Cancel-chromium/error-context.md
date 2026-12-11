# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: pLaywright\users\tests\user-details\user-details-3dot-and-personal.spec.ts >> User Details - 3-Dot Action Menu & Personal Tab (Real Backend) >> USR-ACT-019 Email Connect Modal — Edit & Live Preview Tabs and Cancel
- Location: pLaywright\users\tests\user-details\user-details-3dot-and-personal.spec.ts:101:3

# Error details

```
TimeoutError: locator.click: Timeout 20000ms exceeded.
Call log:
  - waiting for locator('button[aria-label="More user actions"]:visible').first()

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - complementary [ref=e4]:
    - link [ref=e6] [cursor=pointer]:
      - /url: /admin
      - img "Growdesk" [ref=e7]
    - navigation [ref=e10]:
      - link "Dashboard" [ref=e11] [cursor=pointer]:
        - /url: /admin
      - link "Design System" [ref=e18] [cursor=pointer]:
        - /url: /admin/design-system
      - button "Startup Academy" [ref=e27] [cursor=pointer]
      - link "Help & FAQs" [ref=e34] [cursor=pointer]:
        - /url: /admin/help-faqs
      - generic [ref=e39]:
        - button "Admin Console" [ref=e40] [cursor=pointer]
        - generic [ref=e47]:
          - link "Users" [ref=e48] [cursor=pointer]:
            - /url: /admin/console/users
          - link "Domains" [ref=e55] [cursor=pointer]:
            - /url: /admin/console/domains
          - link "Roles" [ref=e60] [cursor=pointer]:
            - /url: /admin/console/roles
          - link "Permission Matrix" [ref=e65] [cursor=pointer]:
            - /url: /admin/console/permission-matrix
          - link "Departments" [ref=e70] [cursor=pointer]:
            - /url: /admin/console/departments
          - link "Locations" [ref=e76] [cursor=pointer]:
            - /url: /admin/console/locations
          - link "Lifecycle" [ref=e81] [cursor=pointer]:
            - /url: /admin/console/lifecycle
          - link "Sessions" [ref=e87] [cursor=pointer]:
            - /url: /admin/console/sessions
          - link "Audit Logs" [ref=e92] [cursor=pointer]:
            - /url: /admin/console/audit-logs
          - link "Access & Security" [ref=e97] [cursor=pointer]:
            - /url: /admin/console/access-security
      - button "Settings" [ref=e102] [cursor=pointer]
    - generic [ref=e109]:
      - generic [ref=e110]:
        - img "Manu Mathew" [ref=e112]
        - generic [ref=e113]:
          - paragraph [ref=e114]: Manu Mathew
          - paragraph [ref=e115]: manu@growdesks.com
      - button "Sign out" [ref=e116] [cursor=pointer]
    - button "Collapse sidebar" [ref=e121] [cursor=pointer]
  - generic [ref=e124]:
    - banner [ref=e125]:
      - generic [ref=e127]:
        - generic [ref=e130]: Fri, 11 Dec 2026
        - generic [ref=e131]: "|"
        - generic [ref=e132]: 01:51 pm
      - generic [ref=e133]:
        - button "Switch to Dark Mode" [ref=e134] [cursor=pointer]
        - button "AD" [ref=e140] [cursor=pointer]
    - main [ref=e141]:
      - generic [ref=e143]:
        - generic [ref=e146]:
          - generic [ref=e147]:
            - heading "User details" [level=2] [ref=e149]
            - generic [ref=e150]: Identity, organization, security, lifecycle, and activity information.
          - generic [ref=e152]:
            - button "Back" [ref=e153] [cursor=pointer]
            - button "More actions" [ref=e159] [cursor=pointer]
        - generic [ref=e165]:
          - generic [ref=e166]:
            - button "Change profile image" [ref=e167] [cursor=pointer]:
              - img "Manu Mathew" [ref=e168]
            - button "Change profile image" [ref=e169] [cursor=pointer]
          - generic [ref=e175]:
            - generic [ref=e176]:
              - generic [ref=e177]:
                - heading "Manu Mathew" [level=3] [ref=e178]
                - generic "Bookmarked" [ref=e179]
              - generic [ref=e184]:
                - text: Active
                - generic [ref=e185]: active
            - paragraph [ref=e186]: manu@growdesks.com · USR-1001
            - generic [ref=e187]:
              - generic [ref=e188]: "+919898989898"
              - generic [ref=e189]: Joined 12 Jan 2024, 08:15 pm
        - tablist [ref=e192]:
          - tab "Personal" [selected] [ref=e193] [cursor=pointer]
          - tab "Organisation" [ref=e195] [cursor=pointer]
          - tab "Permission Matrix" [ref=e197] [cursor=pointer]
          - tab "Security & Sessions" [ref=e199] [cursor=pointer]
          - tab "Lifecycle" [ref=e201] [cursor=pointer]
          - tab "Activity" [ref=e203] [cursor=pointer]
        - generic [ref=e206]:
          - generic [ref=e208]:
            - heading "Personal information" [level=4] [ref=e209]
            - paragraph [ref=e210]: Contact and identity information. Email and number changes require email OTP verification.
          - generic [ref=e212]:
            - generic [ref=e213]:
              - paragraph [ref=e214]: Full name
              - generic [ref=e215]:
                - paragraph [ref=e216]: Manu Mathew
                - button "Edit Full name" [ref=e217] [cursor=pointer]
            - generic [ref=e224]:
              - paragraph [ref=e225]: Email
              - generic [ref=e226]:
                - paragraph [ref=e227]: manu@growdesks.com
                - button "Edit Email" [ref=e228] [cursor=pointer]
            - generic [ref=e235]:
              - paragraph [ref=e236]: Number
              - generic [ref=e237]:
                - paragraph [ref=e238]: "+919898989898"
                - button "Edit Number" [ref=e239] [cursor=pointer]
            - generic [ref=e246]:
              - paragraph [ref=e247]: Date of birth
              - generic [ref=e248]:
                - paragraph [ref=e249]: —
                - button "Edit Date of birth" [ref=e250] [cursor=pointer]
            - generic [ref=e257]:
              - paragraph [ref=e258]: User ID
              - paragraph [ref=e260]: USR-1001
            - generic [ref=e261]:
              - paragraph [ref=e262]: Joined on
              - paragraph [ref=e264]: 12 Jan 2024, 08:15 pm
```