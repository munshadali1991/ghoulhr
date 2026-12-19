# HRMS Modules

Status legend: **Live** (wired end-to-end against backend APIs), **Partial / Placeholder** (coming-soon screen or widget-only entitlement).

| Module ID | Name | Key Screens | Status |
| --- | --- | --- | --- |
| `AUTH` | Authentication & Session | Tenant Login (`/` & `/login`), Super Admin Login (`/admin-cp`), Change Password (`/change-password`) | **Live** |
| `SUPER_ADMIN` | Platform Control Panel | Overview (`/dashboard`), Organizations (`/organizations`, `/organizations/new`, `/organizations/:id/edit`), Leads (`/leads`), Email Settings (`/settings`) | **Live** |
| `DASHBOARD` | Tenant Dashboards & Notifications | Employee Dashboard (`/home`), Admin Dashboard (`/dashboard`), Header Notifications Menu | **Live** |
| `LEAVE` | Leave Management & Approvals | Apply / Pending / History (`/leave/apply`), Balances (`/leave/balances`, `/leave/balances/:leaveConfigurationId`), Calendar (`/leave/calendar`), Holidays (`/leave/holidays`), Team On Leave (`/leave/team-on-leave`), Leave Requests Inbox (`/leave/requests`) | **Live** |
| `ATTENDANCE` | Attendance, Regularization & Biometric Ops | Attendance Info & Regularization (`/attendance`), Regularization Approvals (`/leave/requests?tab=regularization`), Who Is In (`/attendance/who-is-in`), Employee Swipes (`/attendance/swipes`), Live Attendance (`/attendance/live`), Unmapped Punches (`/attendance/unmapped`) | **Live** (shows Coming Soon placeholder on `/attendance` if user lacks `ess.attendance:read`) |
| `TIMESHEET` | Timesheet & Team Approvals | My Timesheet & My Report (`/timesheet`), Team Timesheets (`/timesheet/team`) | **Live** |
| `EXPENSE` | Expense Claims, Approvals & Finance | My Claims (`/expense/claims`), Claim Editor (`/expense/claims/new`, `/expense/claims/:id`), Approvals (`/expense/approvals`), Finance Queue (`/expense/finance`) | **Live** *(settings at `/settings/expense` under `SETTINGS`)* |
| `PERFORMANCE` | Performance Assessments | My Assessments (`/performance`), Team Reviews (`/performance/team`), Manage & Assign (`/performance/manage`), Assessment Form (`/performance/:assessmentId`) | **Live** *(master template builder at `/settings/performance` under `SETTINGS`)* |
| `SKILLS` | Skills & HR Skill Search | My Skills (`/skills`), Skill Search (`/skills/search`) | **Live** *(master catalog at `/settings/skills` under `SETTINGS`)* |
| `JD` | Job Demand | Job Demand List (`/jd`), New Job Demand (`/jd/new`), Job Demand Detail & Candidate Pipeline (`/jd/:id`) | **Live** |
| `PEOPLE` | People Directory | Everyone & My Team Read-Only Directory (`/people`, `/people/:employeeId`) | **Live** |
| `EMPLOYEES` | HR Employee Management & Onboarding | Employee Directory, 7-Step Onboarding / Edit / View Wizard, Credential Regeneration & Email Dialog, Reporting Managers (`/employees`) | **Live** *(note: legacy `createEmployee` / `updateEmployee` helpers in `employeesApi.js` are unused)* |
| `DOCUMENTS` | Document Centre | Document Centre — Form-16, Policies, Forms (`/document-centre`) | **Live** |
| `PAYROLL` | Payroll | Payroll Placeholder (`/payroll`), ESS Home Payslip Card (`/home`) | **Partial / Placeholder** ("Coming Soon" page on `/payroll`) |
| `TRACKING` | Tracking | ESS Home Pending-Leave "Track" Card (`/home` — no dedicated route) | **Partial / Placeholder** (entitlement code `tracking` + `dashboard.ess.track:read` widget only) |
| `SETTINGS` | Organization & HR Settings | Organization Profile & Holiday Calendar, Employees, Departments & Designations, Locations, Leave Config, Expense, Attendance, Biometric, Timesheet, Performance Master, Skills Master (`/settings/*`) | **Live** |
| `RBAC` | Roles, Permissions & Audit | Role Catalog & Permission Matrix (`/settings/rbac/roles`), Employee Access (`/settings/rbac/employees`), Audit Trail (`/settings/rbac/audit`) | **Live** *(permission eye-icon preview dialog uses illustrative mock cards)* |
