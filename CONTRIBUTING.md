# Contributing Conventions

Conventions verified directly in the `ghoulhr` codebase.

## Language & Typing

- **JavaScript + ES Modules** (`"type": "module"` in `package.json`), `.js` and `.jsx` files (no TypeScript compiler).
- Complex objects, hooks, and component props use **JSDoc** `@typedef` / `@param` / `@returns` annotations (with `src/shared/theme/theme.d.ts` for theme declaration types).

## Naming Conventions

| Artifact | Convention | Examples |
| --- | --- | --- |
| React pages & components | PascalCase `.jsx` | `LeaveApplyPage.jsx`, `ApproveLeaveDialog.jsx`, `RegularizationTabPanel.jsx` |
| Hooks | camelCase `.js` prefixed with `use` | `useAuthorization.js`, `useJdQueries.js`, `useAppSnackbar.js` |
| Feature API clients | camelCase `*Api.js` under `api/` | `expenseApi.js`, `jdApi.js`, `approvalsApi.js` |
| Validation schemas | `*Schema.js` or `schemas.js` | `leaveApplySchema.js`, `onboardingSchema.js`, `src/features/settings/skills/schemas.js` |
| Unit / component tests | Co-located `*.test.js` or `*.test.jsx` | `tenant.test.js`, `LeadsPage.test.jsx`, `settingsNavigation.test.jsx` |
| Intentionally unused identifiers | `_` prefix for args; uppercase/`_` for vars | `eslint.config.js` (`varsIgnorePattern: '^[A-Z_]'`, `argsIgnorePattern: '^_'`) |

## Feature Module Layout

Most features follow:

```text
src/features/<feature>/
├── index.js        # Public barrel exports (missing on tenant, approvals, rbac, settings/biometric; super-admin/index.js omits SettingsPage)
├── api/            # Feature HTTP functions wrapping apiFetch
├── components/     # Feature-specific UI components
├── hooks/          # React Query / form hooks
├── pages/          # Route-level page components
├── schemas/        # Zod validation schemas
├── constants.js    # Feature enums/constants (or constants/)
└── utils/          # Pure mappers and helpers
```

## Path Aliases & ESLint Import Boundaries

- Use `@/` (`./src`) for cross-layer or cross-feature imports; use relative imports inside the same feature.
- `eslint.config.js` enforces `import/no-restricted-paths`:
  - `src/shared/**` **must not** import from `src/features/**`. *(Known existing violation: `src/shared/api/httpClient.js` imports `SESSION_EXPIRED_EVENT` from `@/features/auth/hooks/useSessionExpiry`.)*
  - Restricted top-level features (`auth`, `super-admin`, `org-admin`, `employees`, `employee-portal`, `settings`) cannot import other top-level features except:
    - `org-admin` → `employees`, `settings`
    - `employees` → `settings/employees`
  - `src/features/settings/<tab>/**` may only import `@/shared/**`, settings `shared/`, `api/`, `shell/` (except `shell` itself), its own tab, and declared sibling barrels (`org-structure` → `employees`; `leave` → `locations`; `attendance` → `locations`; `shell` → `organization`, `employees`, `org-structure`, `locations`, `leave`, `attendance`).
  - *Current lint reality*: `npm run lint` currently reports 50+ `import/no-restricted-paths` errors across 34 files (163 total lint issues: 89 errors, 74 warnings), including `OrganizationModulesPanel.jsx` importing `rbacApi`, restricted features importing `@/features/auth/*` or `@/features/settings/hooks/*`, and `settings/shell` importing newer settings tabs (`timesheet`, `performance`, `skills`, `biometric`, `expense`, `rbac`) not yet added to `eslint.config.js` exceptions.
  - Features/tabs **without** declared restriction zones in `eslint.config.js`: `tenant`, `approvals`, `rbac`, `performance`, `skill-search`, `document-centre`, `expense`, `jd`, `people`, and `settings/{biometric,timesheet,performance,skills}`.

## Adding New Tenant Screens or Settings Tabs

- **Tenant screen**:
  1. Implement the feature under `src/features/<module>/`.
  2. Add permission/module definitions to `src/features/auth/config/accessRegistry.js` if introducing new codes.
  3. Mount `<Route>` inside `src/app/routes/TenantRoutes.jsx` wrapped in `<RequireAccess ...>`.
  4. Add the sidebar entry in `src/features/tenant/config/tenantNav.jsx`.
  5. **Do not** add routes or nav items to orphaned `OrgAdminRoutes.jsx` / `orgAdminNav.jsx` or `EmployeeRoutes.jsx` / `employeeNav.jsx`.
- **Settings tab**:
  1. Add the section to `SETTINGS_ACCESS` and `SETTINGS_SLUG_ORDER` in `src/features/auth/config/accessRegistry.js`.
  2. Register its flat route in `src/features/settings/shell/settingsRouteConfig.jsx` using `guardedSettingsRoute(organizationId, ...)`.
  3. Scope settings API requests with the `x-org-id` header (`src/features/settings/api/settingsApi.js` pattern).
  4. Do not duplicate settings child items in `tenantNav.jsx` — they are derived via `settingsNavChildren(session)`.
