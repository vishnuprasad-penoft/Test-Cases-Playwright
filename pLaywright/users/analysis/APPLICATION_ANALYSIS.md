# GrowDesk RBAC Application — Architecture & Testing Analysis

## 1. Environment & Topology
- **Frontend**: React 19 + Vite dev server at `http://localhost:5173`
- **Backend**: Node.js + Express REST API at `http://localhost:5000` (`API_PREFIX`: `/api/v1`)
- **Database**: MySQL (`mysql2/promise`) with InnoDB tables and relational foreign keys
- **Cache / Rate Limiting**: Redis (`ioredis`) with automatic in-memory fallback (`fallback_in_memory`)
- **Health Endpoint**: `GET http://localhost:5000/health` returns `{ status: "ok", services: { database: "connected", redis: ... } }`

---

## 2. Frontend Architecture (`Growdesk_client`)
- **Framework & Tooling**: React 19 (`react-router-dom` v7), Vite 8, Tailwind CSS v4, Framer Motion, Lucide & AnimateIcons.
- **State Management**:
  - **Server State**: `@tanstack/react-query` v5 (custom hooks in `src/modules/admin/admin-console/users/hooks/useUserQueries.js`).
  - **Auth / Client State**: `zustand` (`src/store/useAuthStore.js`). Access tokens are stored **in memory only** (never persisted in `localStorage`/`sessionStorage`). Long-term session persistence relies on `HttpOnly` `refreshToken` cookies and transparent refresh on `401` inside `src/api/client.js`.
- **Routing & RBAC Guards**:
  - Public/Guest routes: `/admin/login`, `/admin/forgot-password` (`GuestRoute`).
  - Protected routes: `ProtectedRoute` redirects unauthenticated users to `/admin/login?redirect=...`.
  - Permission routes: `PermissionRoute` (`src/routes/PermissionRoute.jsx`) gates:
    - `/admin/console/users` → `users.directory.view`
    - `/admin/console/users/:id` → `users.directory.view`
    - `/admin/console/users/trash` → any of `users.directory.delete`, `users.trash.restore`, `users.trash.purge`
  - UI Component gating: `<Can permission={...}>` and `ActionDropdown` item-level `permission` checks.
- **Users Module (`src/modules/admin/admin-console/users/`)**:
  - **`pages/UserPage.jsx`**: Summary KPI cards (`UserKpiSection`), search/filter/sort bar (`SearchFilterBar`), bulk selection bar (`BulkActionBar`), data table with row actions (`ActionDropdown`), top-right `+ Add user` and 3-dot `More actions` dropdown (`Download Template`, `Bulk Upload`, `Download as CSV`, `Download as Excel`, `Download as PDF`, `Trash (N)`).
  - **`pages/UserDetailPage.jsx`**: User profile header (`UserProfileHeader`), top-right `Back` and 3-dot action menu, and 6 sub-tabs:
    1. `Personal` (`PersonalTab` + `EditNameModal`, `EditEmailModal`, `EditPhoneModal`, DOB picker)
    2. `Organisation` (`OrganisationalTab` + `EditDepartmentRoleModal`, `EditLocationModal`, `EditReportingManagerModal`)
    3. `Permission Matrix` (`PermissionsTab` + `UserPermissionMatrixModal` with 10 action columns: View, Create, Edit, Delete, Approve, Assign, Publish, Import, Download, Manage)
    4. `Security & Sessions` (`SecurityTab`: 6 posture fields, Security actions `Notify`, `Revoke sessions`, `Reset password`, `MFA` toggle, `Session history` table with filter/sort/revoke)
    5. `Lifecycle` (`LifecycleTab`: lifecycle history table, filter popover, email/notification delivery modals, CSV export)
    6. `Activity` (`ActivityTab`: audit log table, filter popover across Module/Action/IP Address, `UserActivityDetailsModal`)
  - **`pages/userTrash.jsx`**: Soft-deleted user listing, retention notice, search/filter, bulk restore & permanent delete, individual restore & permanent delete confirmation, back navigation to `/admin/console/users`.
  - **Modals**: `NewUserModal`, `EditUserModal`, `ImportUsersModal`, `DeleteUserModal`, `ResetPasswordModal`, `SendNotificationModal`, `SendUserEmailModal`, `ViewUserModal`, `UserPermissionMatrixModal`.
  - **Exports / Imports**: Client-side & server-backed CSV/Excel (`xlsx` SheetJS) and PDF (`jspdf` + `jspdf-autotable`) exports (`src/utils/printUtils.js`), plus bulk template generation & validation (`utils/userImportUtils.js`).

---

## 3. Backend Architecture (`Growdesk-server`)
- **Middleware Stack (`src/app.js`)**:
  - `helmet` (cross-origin resource policy)
  - `cors` (`credentials: true`, supporting `http://localhost:5173`)
  - `cookieParser`, `express.json({ limit: '5mb' })`
  - `csrfProtection` (`src/middleware/csrf.middleware.js` — checks `X-Requested-With: XMLHttpRequest` or origin/cookie rules on state-changing routes)
  - `sessionHeartbeat` (`src/middleware/sessionHeartbeat.middleware.js`)
  - `requireAuth` (JWT Bearer token verification + active session check)
  - `requirePermission` / `requireSelfOrPermission` (`src/middleware/permission.middleware.js` — Super Admin `ROL-0001` / `SUPER-ADMIN` bypasses, otherwise verifies `role_permissions` or custom `user_permissions`).
- **Rate Limiting**:
  - `POST /api/v1/admin/auth/login`: `maxRequests: 10` per 60 seconds per IP (`rl:admin:login`). E2E suite must use `workers: 1` and reuse authenticated sessions (`storageState` or shared login) to avoid triggering `429 Too Many Requests`.
- **Key Users API Endpoints (`/api/v1/admin/users`)**:
  - `GET /` — Paginated/filtered/sorted user directory (`users.directory.view`)
  - `GET /stats` — Summary counts (`total`, `created`, `invited`, `active`, `deactivated`)
  - `GET /filters/options` & `GET /reporting-managers`
  - `POST /` — Create user (`users.directory.create`)
  - `GET /:id`, `PUT /:id`, `PATCH /:id`, `PATCH /:id/status`, `DELETE /:id`
  - `POST /bulk-activate`, `/bulk-deactivate`, `/bulk-invite`, `/bulk-delete`, `/bulk-restore`, `/bulk-permanent-delete`
  - `GET /bulk-upload/template`, `POST /bulk-upload`, `GET /export`
  - `GET /trash`, `POST /:id/restore`, `DELETE /:id/permanent`
  - `POST /:id/bookmark`, `POST /:id/invite`, `POST /:id/revoke-invite`, `POST /:id/notify`, `POST /:id/email-connect`
  - `GET /:id/security-overview`, `GET /:id/sessions`, `POST /:id/sessions/:sessionId/revoke`, `POST /:id/sessions/revoke-all`, `PATCH /:id/security/mfa`, `POST /:id/security/reset-password`
  - `GET /:id/lifecycle`, `GET /:id/lifecycle/kpis`, `GET /:id/lifecycle/export`, `GET /:id/activities`

---

## 4. Database Architecture (MySQL Migrations)
- **`users`**: `id` (`USR-*`), `full_name` (`VARCHAR(120)`), `email` (unique), `password_hash`, `phone`, `date_of_birth`, `department_id`, `role_id`, `location`, `reporting_manager_id`, `status` (`active`, `invited`, `deactivated`), `mfa_enabled`, `access_type` (`ROLE_BASED`, `CUSTOM`), soft-delete columns (`deleted_at`, etc.).
- **`roles` & `permissions`**: `roles` (`ROL-0001` Super Administrator, etc.), `permissions` (10 actions: `view`, `create`, `edit`, `delete`, `approve`, `assign`, `publish`, `import`, `download`, `manage`), `role_permissions`, `user_permissions` (for custom overrides).
- **`user_sessions`**: Tracks active/ended sessions (`id`, `user_id`, `ip_address`, `location`, `device`, `status`, `started_at`, `last_seen_at`).
- **`user_lifecycle_events`**: Records lifecycle history + email/notification delivery status.
- **`audit_logs`**: Activity logs (`module`, `sub_module`, `action`, `ip_address`, `complete_details`, `timestamp`).
- **`user_bookmarks`**: Per-admin bookmarked users.

---

## 5. E2E Testing Strategy (Real Browser & Real Backend)
- **Zero Mocks**: No `page.route()` or mocked JSON responses. All Playwright tests run against `http://localhost:5173` backed by `http://localhost:5000/api/v1` and live MySQL.
- **Session Strategy**: Authenticate via real UI login (`/admin/login`) with `.env` QA credentials (`QA_ADMIN_EMAIL`, `QA_ADMIN_PASSWORD`), reuse authenticated context/storage where appropriate to respect login rate limits (`10 req/min`), and test unauthenticated/expired flows in isolated contexts.
- **Data Isolation & Cleanup**: Any test creating, updating, or deleting users uses uniquely prefixed QA records (e.g., `qa.e2e.<timestamp>@growdesks-qa.test`) and cleans them up via `DELETE` + permanent purge in `afterEach`/`afterAll` hooks so existing business records remain untouched.
