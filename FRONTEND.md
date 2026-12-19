# Frontend Documentation (Handbook)

Concise engineering handbook for the **peopleAIQ** (`ghoulhr`) React SPA. For detailed breakdowns, see:

- [README.md](README.md) — Stack, prerequisites, scripts, and `VITE_*` environment variables
- [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) — Folder layout (`src/app`, `src/shared`, `src/features`)
- [ARCHITECTURE.md](ARCHITECTURE.md) — Boot, routing, state, HTTP client, cookie auth, and RBAC model
- [CONTRIBUTING.md](CONTRIBUTING.md) — Naming, ESLint import boundaries, and adding routes/settings tabs
- [docs/MODULES.md](docs/MODULES.md) · [docs/SCREENS.md](docs/SCREENS.md) · [docs/FLOWS.md](docs/FLOWS.md) · [docs/STYLE_GUIDE.md](docs/STYLE_GUIDE.md)

## Quick Facts (Verified Against Code)

- **Three live surfaces** in [src/app/routes/AppRoutes.jsx](src/app/routes/AppRoutes.jsx):
  1. `PublicRoutes` — Tenant login (`/` and `/login`), Super Admin login (`/admin-cp`), unmatched `*` → `/login`.
  2. `SuperAdminRoutes` (`user.role === 'SUPER_ADMIN'`) — `/dashboard`, `/organizations`, `/organizations/new`, `/organizations/:id/edit`, `/leads`, `/settings` (Amazon SES email status & test) inside `DashboardLayout`.
  3. `TenantRoutes` — Unified `TenantLayout` sidebar combining ESS and HR routes gated by `entitledModules` + `permissions` (`src/features/auth/config/accessRegistry.js` and `dashboardRegistry.js`). `user.mustChangePassword` locks all routes to `/change-password`.
- **Live tenant domains**: Dashboards (`/home`, `/dashboard`), Leave (`/leave/*`), Attendance & Biometric ops (`/attendance`, `/attendance/who-is-in`, `/attendance/swipes`, `/attendance/live`, `/attendance/unmapped`), Approvals (`/leave/requests`, `/timesheet/team`), Timesheet (`/timesheet`), Expense (`/expense/*`), Performance (`/performance*`), Skills (`/skills`, `/skills/search`), Job Demand (`/jd*`), People (`/people*`), Employees (`/employees` with live department/designation settings in 7-step onboarding), Document Centre (`/document-centre`), Payroll (`/payroll` placeholder), and Settings + RBAC (`/settings/*`, including `expense` and `biometric`).
- **Platform modules** (`src/shared/constants/platformModules.js`): `employees`, `settings`, `leave`, `attendance`, `timesheet`, `payroll`, `expense`, `tracking` (ESS home widget only), `approvals`, `rbac`, `jd`. (`TenantRoutes.jsx` also gates routes on `performance` and `documents` — `TODO: verify` backend module registration.)
- **Known gaps & legacy artifacts**:
  - **Orphaned routers/layouts** (do not edit or add routes here): `OrgAdminRoutes.jsx`, `orgAdminNav.jsx`, `OrgAdminLayout.jsx`, `EmployeeRoutes.jsx`, `employeeNav.jsx`, `EmployeeLayout.jsx`.
  - **Unused/mock UI pieces**: `createEmployee` / `updateEmployee` in `employeesApi.js` (onboarding & credential reset endpoints are used instead) and `DEPARTMENT_SUGGESTIONS` / `DESIGNATION_SUGGESTIONS` in `onboarding/constants.js` are unused; RBAC permission previews (`permissionPreviewRegistry.js`) are illustrative cards; `/payroll` is a Coming Soon placeholder.
  - **Providers & lint**: `AppProviders` provides React Query, MUI theme, and Dayjs pickers (no global snackbar provider — pages use `useAppSnackbar`). `npm run test` passes (13 files, 91 tests); `npm run lint` currently exits with 163 problems (89 errors, 74 warnings), including 50+ `import/no-restricted-paths` errors across 34 files.
  - **Env files**: `.gitignore` ignores `.env`, `.env.*`, and `*.local`, though `.env` currently remains tracked in Git's index until untracked with `git rm --cached .env`. Use `.env.local` for local overrides and never commit secrets.
