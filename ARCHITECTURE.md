# Architecture

## 1. Boot & Providers

1. [src/main.jsx](src/main.jsx) renders `<BrowserRouter basename={import.meta.env.BASE_URL}>` wrapping `<App />` (`/` normally, `/staging/` when built with `--mode staging`).
2. [src/app/App.jsx](src/app/App.jsx) nests:
   - `AppProviders` ([src/app/providers/AppProviders.jsx](src/app/providers/AppProviders.jsx)): `QueryClientProvider` → MUI `ThemeProvider` (`appTheme`) + `CssBaseline` → MUI X `LocalizationProvider` (`AdapterDayjs`). Note: there is **no** global snackbar provider; snackbars are mounted per screen via `useAppSnackbar` + `<AppSnackbar>`.
   - `AuthProvider` ([src/app/providers/AuthProvider.jsx](src/app/providers/AuthProvider.jsx)): bootstraps cookie session (`GET /auth/session`), optionally consumes `?handoff=` tokens, monitors `sessionExpiresAt`, and handles logout.
   - `AppRoutes` ([src/app/routes/AppRoutes.jsx](src/app/routes/AppRoutes.jsx)): selects the active route tree.

## 2. Routing Architecture

`AppRoutes` renders a full-viewport `<CircularProgress />` while `isInitializing` is true, then switches on authentication state:

| Condition | Route Tree | Shell |
| --- | --- | --- |
| Unauthenticated | `PublicRoutes` ([src/app/routes/PublicRoutes.jsx](src/app/routes/PublicRoutes.jsx)) | Standalone (`/` & `/login` tenant login, `/admin-cp` super-admin login; `*` → `/login`) |
| `isAuthenticated && isSuperAdmin` | `SuperAdminRoutes` ([src/app/routes/SuperAdminRoutes.jsx](src/app/routes/SuperAdminRoutes.jsx)) | `DashboardLayout` (`/dashboard`, `/organizations*`, `/leads`, `/settings`) |
| `isAuthenticated && user.mustChangePassword` | Inline `<Routes>` in `AppRoutes.jsx` | Standalone (`/change-password`; all other paths redirect to `/change-password`) |
| `isAuthenticated` (all other tenant users) | `RequirePasswordChanged` → `TenantRoutes` ([src/app/routes/TenantRoutes.jsx](src/app/routes/TenantRoutes.jsx)) | Unified `TenantLayout` (ESS + HR routes in one sidebar; unknown paths redirect to `getDefaultDashboardPath(session)`) |

- **Settings routes** are injected flat inside `TenantRoutes` via `settingsFlatRoutes(organizationId)` ([src/features/settings/shell/settingsRouteConfig.jsx](src/features/settings/shell/settingsRouteConfig.jsx)) — each settings route wraps its page in `SettingsRouteGuard` and `SettingsShell` with no nested `<Outlet />`.
- **Orphaned routers**: `OrgAdminRoutes.jsx` and `EmployeeRoutes.jsx` are legacy split-portal routers not wired into `AppRoutes.jsx`.

## 3. State Management

- **Server State**: TanStack React Query v5 ([src/app/queryClient.js](src/app/queryClient.js) sets `retry: 1`, `refetchOnWindowFocus: false`). Most features define query key factories and `useQuery` / `useMutation` hooks under `hooks/`. Select screens/hooks (`EmployeesPage`, `OrganizationFormPage`, `OrganizationModulesPanel`, `useSuperAdminOrganizations`, Super Admin `SettingsPage`) use local `useState`/`useEffect` fetching.
- **Global Client State**: A single React Context (`AuthContext` in [src/app/providers/authContext.js](src/app/providers/authContext.js)) holds `{ session, user, isAuthenticated, isInitializing, isSuperAdmin, userName, bootstrapError }` and auth actions. No Redux or Zustand.
- **Form & URL State**: `react-hook-form` + `zod` (`@hookform/resolvers/zod`) for forms; `useSearchParams` for tabs, pagination, and filters (e.g., `/people`, `/leave/requests`, `/attendance`).
- **Browser Storage**:
  - `localStorage`: sidebar collapse preference (`ghoulhr.sidebar.collapsed`), HR onboarding drafts (`ghoulhr_hr_onboarding_draft_<orgId>`), performance assessment drafts (`ghoulhr_performance_draft_<assessmentId>`), and attendance shift clock format (`ghoulhr-attendance-clock-format`).
  - `sessionStorage`: one-time handoff replay guard (`ghoulhr_handoff_<code>`) and performance builder banner dismissal (`ghoulhr.performance.templateBannerDismissed`).
  - Auth tokens are **never** stored in `localStorage`; `readSession()` / `clearSession()` ([src/shared/utils/session.js](src/shared/utils/session.js)) actively delete legacy `ghoulhr_session` storage keys and `?session=` query params.

## 4. API Layer

- **Primary HTTP Client**: `apiFetch(path, options)` in [src/shared/api/httpClient.js](src/shared/api/httpClient.js) wraps native `fetch`:
  - Prepends `getApiBaseUrl()` ([src/app/config/appConfig.js](src/app/config/appConfig.js)), evaluated per request:
    - `*.localhost` → `http://<subdomain>.localhost:8080`
    - `localhost` / `127.0.0.1` → `VITE_API_BASE_URL` or `http://localhost:8080`
    - Deployed host with `VITE_API_BASE_URL` → `VITE_API_BASE_URL` (trailing slash stripped)
    - Deployed host without `VITE_API_BASE_URL` → `{origin}/staging/api/v1` (staging) or `{origin}/api/v1` (production), overridable via `VITE_API_PATH` (public tenant host labels use `VITE_APP_PUBLIC_DOMAIN` via `formatTenantHostname()`, defaulting to `peopleaiq.com`)
  - Sets `credentials: 'include'` (HttpOnly cookies) and `Content-Type: application/json` when `body` is present and not `FormData`.
  - **401 Single-Flight Refresh**: On `401` (unless `_skipAuthRetry` is true or `path` is a public `/auth/*` path), awaits a shared `POST /auth/refresh` promise and retries once. If refresh fails, dispatches `SESSION_EXPIRED_EVENT` (`ghoulhr:session-expired`) so `AuthProvider` logs out.
  - **403 Password Gate**: If `res.status === 403 && payload?.code === 'PASSWORD_CHANGE_REQUIRED'`, redirects to `${getAppBasePath()}/change-password`.
- **Org-Scoped Settings Header**: `settingsApi.js`, `biometricApi.js`, `performanceMasterApi.js`, `skillsMasterApi.js`, and `timesheetCategoryApi.js` inject `x-org-id: organizationId`.
- **File Storage**: [src/shared/api/storageApi.js](src/shared/api/storageApi.js) handles `POST /storage/upload` (`FormData`), document download/preview URLs, client-side `downloadStoredFile`, and org asset purge.
- **Direct `fetch` Exceptions**: [src/features/auth/api/authApi.js](src/features/auth/api/authApi.js) (`loginRequest`, `fetchSession`, `logoutRequest`, `changePasswordRequest`, `consumeHandoffRequest`, `bootstrapSuperAdminRequest`) and CSV blob exports in [src/features/employee-portal/api/employeePortalApi.js](src/features/employee-portal/api/employeePortalApi.js) call `fetch` directly with `credentials: 'include'`.

## 5. Auth, Subdomain Handoff & Role / Permission Handling

- **Cookie Session & Handoff**: On boot, if `?handoff=<code>` is present, `AuthProvider` calls `POST /auth/handoff/consume`, marks `sessionStorage` to prevent duplicate consumption in `React.StrictMode`, strips `?handoff` from the URL, and calls `GET /auth/session` (`{ user, entitledModules, permissions, roles, sessionExpiresAt }`). `useSessionExpiry` schedules auto-logout at `sessionExpiresAt`.
- **Role vs. Capability Gating**:
  - **Super Admin**: Checked by role (`user?.role === 'SUPER_ADMIN'` in [src/features/auth/utils/userRoles.js](src/features/auth/utils/userRoles.js)).
  - **Tenant Users (Unified Shell)**: Nav and routes are **not** split by role name. Every tenant surface is gated by `entitledModules` + `permissions` (`resource:action` codes) from `/auth/session`:
    - Registry: [src/features/auth/config/accessRegistry.js](src/features/auth/config/accessRegistry.js) & [src/features/auth/config/dashboardRegistry.js](src/features/auth/config/dashboardRegistry.js).
    - Helpers & hook: `hasModule`, `can`, `canAny`, `canAll`, `useAuthorization`.
    - Guards & UI gates: `RequireAccess`, `RequirePermission`, `DashboardRouteGuard`, `SettingsRouteGuard`, `Can`, and `filterTenantNavConfig`.
  - **Platform Modules Discrepancy**: [src/shared/constants/platformModules.js](src/shared/constants/platformModules.js) lists 11 module codes (`employees`, `settings`, `leave`, `attendance`, `timesheet`, `payroll`, `expense`, `tracking`, `approvals`, `rbac`, `jd`). `TenantRoutes.jsx` also checks `module="performance"` and `module="documents"` (`TODO: verify` how backend org module configuration issues `performance` and `documents` entitlements).

## 6. Error Handling

- **No React ErrorBoundary**: Uncaught render errors are not caught by a root ErrorBoundary.
- **API Errors**: `apiFetch` parses JSON error bodies, formats `payload.message` (joining arrays with `', '`) or `payload.error` (fallback `'Request failed. Please try again.'`), and throws `Error` with `error.status`.
- **UI Presentation**: Screens handle errors locally with React Query `isError`/`error` states, MUI `<Alert severity="error">`, `FormStatusAlerts`, and page-local `useAppSnackbar` + `<AppSnackbar>`.

## 7. End-to-End Screen Wiring Example (`/jd`)

```text
User navigates to /jd
  └─▶ TenantLayout sidebar item (`TENANT_NAV_CONFIG` in src/features/tenant/config/tenantNav.jsx)
        visible when hasModule('jd') && canAny(['jd.requests:read', 'jd.requests:apply'])
  └─▶ Route match in TenantRoutes.jsx
        <RequireAccess module="jd" permissions={['jd.requests:read', 'jd.requests:apply']} permissionsMode="any">
          <JdListPage />
        </RequireAccess>
  └─▶ Page component (src/features/jd/pages/JdListPage.jsx)
        reads `can('jd.requests:apply')` for "New demand" button, calls `useJdRequests(status, page)`
  └─▶ React Query hook (src/features/jd/hooks/useJdQueries.js)
        `useQuery({ queryKey: jdKeys.list(status, page), queryFn: () => api.listJdRequests(...) })`
  └─▶ Feature API module (src/features/jd/api/jdApi.js)
        calls `apiFetch('/jd/requests?...')`
  └─▶ Shared HTTP client (src/shared/api/httpClient.js)
        prepends `getApiBaseUrl()`, sends `credentials: 'include'`, refreshes on 401, parses JSON or throws Error
```
