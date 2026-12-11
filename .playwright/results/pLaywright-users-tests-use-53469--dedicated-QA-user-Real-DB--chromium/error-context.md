# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: pLaywright\users\tests\users\users-crud-and-forms.spec.ts >> Users Directory - Forms, CRUD, Search, Filter, Sort & Bulk Selection (Real Backend) >> ADM-USR-20 Create, verify, search, edit & cleanup dedicated QA user (Real DB)
- Location: pLaywright\users\tests\users\users-crud-and-forms.spec.ts:130:3

# Error details

```
Error: expect(locator).toBeEnabled() failed

Locator:  getByRole('dialog').getByRole('button', { name: /Create user|Add user/i }).last()
Expected: enabled
Received: disabled
Timeout:  5000ms

Call log:
  - Expect "toBeEnabled" getByRole('dialog').getByRole('button', { name: /Create user|Add user/i }).last() with timeout 5000ms
  - waiting for getByRole('dialog').getByRole('button', { name: /Create user|Add user/i }).last()
    14 × locator resolved to <button disabled type="button" class="inline-flex items-center justify-center font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 select-none rounded-[var(--radius-md)] whitespace-nowrap cursor-not-allowed opacity-50 bg-primary text-primary-foreground shadow-sm h-9 px-4 text-body-sm gap-2 w-full sm:w-auto">Create user</button>
       - unexpected value "disabled"

```

```yaml
- button "Create user" [disabled]
```