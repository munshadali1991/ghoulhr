# Project Structure

Top-level and `src/` directory layout for `ghoulhr` (`peopleAIQ`).

```text
ghoulhr/
├── docs/                       # Split reference docs (MODULES, SCREENS, FLOWS, STYLE_GUIDE)
├── public/                     # Static public assets served at Vite base
├── scripts/                    # One-off import refactoring codemods (update-imports.mjs, update-settings-imports.mjs)
├── src/
│   ├── main.jsx                # React root mounting BrowserRouter + App
│   ├── index.css               # Global CSS reset & MUI CSS variable body defaults
│   ├── test/                   # Vitest global setup (setup.js)
│   ├── assets/                 # Static assets bundled by Vite
│   ├── app/                    # Application shell, config, providers, and top-level routers
│   │   ├── config/             # Runtime API URL & brand config (appConfig.js)
│   │   ├── providers/          # AppProviders (MUI/Query/Dayjs), AuthProvider, authContext, useAuth
│   │   └── routes/             # AppRoutes, PublicRoutes, SuperAdminRoutes, TenantRoutes (+ orphaned OrgAdminRoutes)
│   ├── shared/                 # Cross-feature primitives (cannot import from src/features/** per ESLint)
│   │   ├── api/                # Cookie-based fetch wrapper (httpClient.js) and S3/storage helpers (storageApi.js)
│   │   ├── components/
│   │   │   ├── data/           # ResponsiveDataTable, MobileDataCard, TableRowActions, ActiveSwitchCell
│   │   │   ├── feedback/       # AppSnackbar, FormStatusAlerts
│   │   │   ├── forms/          # RhfDesktopTimePicker
│   │   │   ├── layout/         # SidebarContent, sidebarLayout, PageToolbar, SettingsPageToolbar
│   │   │   ├── settings/       # SettingsSection, SettingsField, settingsLayout
│   │   │   └── ui/             # PageHeader, PageCard, CrudButton, BrandedButton, HeroBanner, DashboardWidgetCard, StickySaveBar
│   │   ├── constants/          # Platform module codes (platformModules.js)
│   │   ├── hooks/              # useAppSnackbar, useMobileDrawer, useIsMobileLayout
│   │   ├── theme/              # Design tokens, surfaces, MUI createAppTheme, appTheme, theme.d.ts
│   │   └── utils/              # Session cleanup, tenant/staging URL helpers, shiftTime, timestamps, uuid
│   └── features/               # Domain feature modules
│       ├── approvals/          # Manager leave, attendance regularization, and team timesheet approvals (no index.js)
│       ├── auth/               # Login, password change, cookie session API, guards, access & dashboard registries
│       ├── document-centre/    # Policies, forms, and Form-16 document centre
│       ├── employee-portal/    # ESS pages (home, leave, attendance/biometric ops, timesheet, my skills) + orphaned EmployeeRoutes/Layout
│       ├── employees/          # HR employee directory, 7-step onboarding wizard, credential dialogs, reporting managers
│       ├── expense/            # ESS expense claims, manager approvals, finance payout queue, expense settings
│       ├── jd/                 # Job Demand requisitions, candidate resume upload/preview, shortlisting & interviews
│       ├── org-admin/          # HR dashboard home (OrgAdminHome) & ModulePlaceholderPage (+ orphaned OrgAdminLayout/Nav)
│       ├── people/             # Read-only employee directory ("Everyone" & "My Team") with profile side panel
│       ├── performance/        # Performance assessment runtime (self, team review, HR assign/review)
│       ├── rbac/               # RBAC role catalog, permission matrix, employee role assignment, audit trail (no index.js)
│       ├── settings/           # Organization HR configuration shell & sections
│       │   ├── api/            # Org-scoped settings HTTP client (x-org-id)
│       │   ├── attendance/     # Shifts, schedule & rules, check-in configuration
│       │   ├── biometric/      # ZKTeco wall device registry & employee PIN mapping (no index.js)
│       │   ├── employees/      # Employee ID generation & required fields policy
│       │   ├── hooks/          # Shared settings section access hook
│       │   ├── leave/          # Leave types & rules configuration wizard
│       │   ├── locations/      # Office locations configuration
│       │   ├── org-structure/  # Departments & designations CRUD
│       │   ├── organization/   # Organization profile, branding & holiday calendar (with Excel import)
│       │   ├── performance/    # Performance cycles, rating scales & form template builder
│       │   ├── shared/         # Cross-tab settings CRUD table, form layout, delete dialog, empty state
│       │   ├── shell/          # SettingsShell, settingsRouteConfig, settingsNav, SettingsRouteGuard, settingsMapper
│       │   ├── skills/         # Skill master catalog (categories, subcategories, skills)
│       │   └── timesheet/      # Timesheet general rules & project/task categories
│       ├── skill-search/       # HR skill search across employees & skill profile panel
│       ├── super-admin/        # Platform operator UI: overview, organizations, subscriptions/modules, leads, SES email settings
│       └── tenant/             # Live unified tenant shell (TenantLayout, tenantNav, TenantDashboardPage, TenantAttendancePage; no index.js)
└── dist/                       # Production/staging build output (gitignored)
```

> [!NOTE]
> **Orphaned legacy files**: `src/app/routes/OrgAdminRoutes.jsx`, `src/features/org-admin/layouts/OrgAdminLayout.jsx`, `src/features/org-admin/config/orgAdminNav.jsx`, `src/features/employee-portal/routes/EmployeeRoutes.jsx`, `src/features/employee-portal/layouts/EmployeeLayout.jsx`, and `src/features/employee-portal/config/employeeNav.jsx` are not imported by `AppRoutes.jsx`. All live tenant screens run inside `TenantRoutes` + `TenantLayout`.
