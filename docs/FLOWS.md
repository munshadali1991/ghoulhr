# Complex User Flows

End-to-end user and data flows verified from `ghoulhr` frontend code.

## `AUTH-01` — Tenant Login, Subdomain Handoff, Forced Password Change & 401 Refresh

- **Screens involved**: Tenant Login (`/` or `/login`), Change Password (`/change-password`), Target Tenant Dashboard (`/home` or `/dashboard`)
- **API calls**: `POST /auth/login`, `POST /auth/handoff/consume`, `GET /auth/session`, `POST /auth/change-password`, `POST /auth/refresh`, `POST /auth/logout`
- **Steps**:
  1. User submits credentials on `/` or `/login` (`useLoginForm('tenant')` → `POST /auth/login` with `credentials: 'include'`).
  2. `finalizeLogin()` checks `resolvePostAuthRedirect(user)`. If logging in from a non-tenant host (`localhost` or apex domain) and `user.organizationSubdomain` differs, it redirects the browser to `https://<subdomain>.<domain>/?handoff=<code>` (or `/change-password?handoff=<code>` if `mustChangePassword` is true).
  3. On boot at the tenant subdomain, `AuthProvider` detects `?handoff=`, guards against duplicate execution via `sessionStorage` (`ghoulhr_handoff_<code>`), calls `POST /auth/handoff/consume`, strips `?handoff` from the URL, and fetches `GET /auth/session`.
  4. If `user.mustChangePassword` is true, `AppRoutes` restricts routing to `/change-password`. Submitting a valid 12+ character password calls `POST /auth/change-password` then refreshes `/auth/session` and navigates to `getDefaultDashboardPath(session)`.
  5. During active usage, any `401` on `apiFetch` triggers a single-flight `POST /auth/refresh` and retries once; if refresh fails, `SESSION_EXPIRED_EVENT` logs the user out.

```mermaid
sequenceDiagram
    participant U as "User (Browser)"
    participant LP as "LoginPage (/ or /login)"
    participant AP as "AuthProvider"
    participant API as "Backend API"

    U->>LP: Submit email + password
    LP->>API: POST /auth/login
    API-->>LP: 200 { user, handoff, mustChangePassword }
    alt Different host (apex/localhost -> subdomain)
        LP->>U: window.location.replace(subdomain + ?handoff=code)
        U->>AP: Boot on tenant subdomain
        AP->>API: POST /auth/handoff/consume { code }
        AP->>API: GET /auth/session
    else Same tenant host
        LP->>API: GET /auth/session
    end
    alt user.mustChangePassword == true
        AP-->>U: Lock routes to /change-password
        U->>API: POST /auth/change-password
        AP->>API: GET /auth/session
    end
    AP-->>U: Render TenantRoutes (/home or /dashboard)
```

## `SA-01` — Organization Provisioning, Module Entitlements, Subscriptions & SES Email

- **Screens involved**: Organizations Directory (`/organizations`), Create / Edit Organization (`/organizations/new`, `/organizations/:id/edit`), Platform Email Settings (`/settings`)
- **API calls**: `POST /organizations`, `GET /organizations/id/:id`, `PATCH /organizations/id/:id`, `GET /organizations/id/:id/modules`, `PATCH /organizations/id/:id/modules`, `GET /organizations/id/:id/subscription`, `GET /organizations/id/:id/subscriptions`, `POST /organizations/id/:id/subscription`, `POST /organizations/id/:id/subscription/renew`, `POST /organizations/id/:id/regenerate-admin-password`, `POST /organizations/id/:id/email-admin-credentials`, `GET /email/status`, `POST /email/test`
- **Steps**:
  1. Super Admin opens `/organizations/new`, fills organization, statutory, payroll, admin user, and bank sections, selects initial `enabledModules` (`OrganizationModulesPicker`), and submits `POST /organizations`.
  2. When editing an existing organization at `/organizations/:id/edit`, `OrganizationFormPage` loads `GET /organizations/id/:id` plus two inline panels:
     - **Enabled Modules (`OrganizationModulesPanel`)**: reads `GET /organizations/id/:id/modules` and immediately toggles module entitlements via `PATCH /organizations/id/:id/modules`.
     - **Subscription Plan (`OrganizationSubscriptionPanel`)**: reads current plan (`GET /organizations/id/:id/subscription`) and history (`GET /organizations/id/:id/subscriptions`), and assigns or renews plans (`POST .../subscription` or `.../subscription/renew`).
  3. On `/organizations`, Super Admin can soft-delete (`DELETE`), restore (`PATCH .../restore`), or regenerate/email org-admin credentials (`POST .../regenerate-admin-password`, `POST .../email-admin-credentials`). Platform Amazon SES configuration can be verified and tested on `/settings` (`GET /email/status`, `POST /email/test`).

```mermaid
flowchart TD
    SA["Super Admin (/organizations)"] -->|"Add Organization"| NewOrg["/organizations/new"]
    NewOrg -->|"Select modules + submit"| CreateAPI["POST /organizations"]
    CreateAPI -->|"onSaved() -> refresh"| SA
    SA -->|"Edit Organization"| EditOrg["/organizations/:id/edit"]
    EditOrg -->|"Save org details"| UpdateAPI["PATCH /organizations/id/:id"]
    EditOrg -->|"Toggle module checkboxes"| ModAPI["PATCH /organizations/id/:id/modules"]
    EditOrg -->|"Assign or renew plan"| SubAPI["POST /organizations/id/:id/subscription(/renew)"]
    SA -->|"Key icon"| RegenAPI["POST /organizations/id/:id/regenerate-admin-password"]
```

## `LEAVE-01` — Leave Application, Day Preview, Document Upload & Manager Approval

- **Screens involved**: Leave Apply (`/leave/apply`), Leave Requests Inbox (`/leave/requests`)
- **API calls**: `GET /ess/leave/types`, `GET /ess/leave/preview-days`, `GET /ess/leave/colleagues`, `POST /storage/upload`, `POST /ess/leave/requests`, `POST /ess/leave/requests/:id/withdraw`, `GET /ess/approvals/leave`, `GET /ess/approvals/leave/:id`, `GET /ess/approvals/leave/:id/document`, `POST /ess/approvals/leave/:id/approve`, `POST /ess/approvals/leave/:id/reject`
- **Steps**:
  1. Employee opens `/leave/apply`. `LeaveApplyPage` loads leave types, approvers, `hasAssignedManager`, and policy rules from `GET /ess/leave/types` plus current balances (`GET /ess/leave/balances`).
  2. As leave type, date range, and half-day sessions change, `LeaveApplyForm` fetches `GET /ess/leave/preview-days` to show day count and check against remaining balance. Optional CC recipients load from `GET /ess/leave/colleagues`.
  3. If a supporting file is attached, `LeaveApplyForm` uploads it immediately via `POST /storage/upload` (`category: 'employee-documents'`, `module: 'leave'`) and attaches `supportingDocumentId` to the request.
  4. Submitting calls `POST /ess/leave/requests` and switches to `?tab=pending` (where the employee can withdraw via `POST /ess/leave/requests/:id/withdraw`).
  5. Manager opens `/leave/requests` (or clicks a `LEAVE_PENDING_APPROVAL` notification), inspects employee balances, history, team coverage, and document (`GET /ess/approvals/leave/:id` & `.../document`), then approves (`POST .../approve`) or rejects/sends back (`POST .../reject`).

```mermaid
sequenceDiagram
    participant Emp as "Employee (/leave/apply)"
    participant API as "Backend API"
    participant Mgr as "Manager (/leave/requests)"

    Emp->>API: GET /ess/leave/types & /ess/leave/balances
    Emp->>API: GET /ess/leave/preview-days
    opt Supporting file attached
        Emp->>API: POST /storage/upload (FormData)
        API-->>Emp: { documentId }
    end
    Emp->>API: POST /ess/leave/requests
    API-->>Emp: Created PENDING request
    Mgr->>API: GET /ess/approvals/leave
    Mgr->>API: GET /ess/approvals/leave/:id
    alt Approve
        Mgr->>API: POST /ess/approvals/leave/:id/approve
    else Reject / Send back
        Mgr->>API: POST /ess/approvals/leave/:id/reject
    end
```

## `ATT-01` — Geolocation Web Punch & Attendance Regularization

- **Screens involved**: Employee Home (`/home`), Attendance Info (`/attendance`), Leave & Regularization Requests (`/leave/requests?tab=regularization`)
- **API calls**: `POST /ess/attendance/sign-in`, `POST /ess/attendance/sign-out`, `GET /ess/attendance/regularization`, `POST /ess/attendance/regularization`, `POST /ess/attendance/regularization/:id/withdraw`, `GET /ess/approvals/attendance-regularization`, `GET /ess/approvals/attendance-regularization/:id`, `POST /ess/approvals/attendance-regularization/:id/approve`, `POST /ess/approvals/attendance-regularization/:id/reject`
- **Steps**:
  1. **Web punch**: From `/home` (`AttendanceHomeWidget`) or `/attendance` (`AttendanceInfoPage`), user with `ess.attendance:punch` clicks **Sign In** (opens `SignInLocationDialog`), `getCurrentPosition()` collects browser geolocation, and `POST /ess/attendance/sign-in` (or `sign-out`) records the punch.
  2. **Regularization apply**: User with `ess.attendance.regularization:apply` opens `/attendance?tab=regularization`, picks a work date, requested in/out times, and reason, and submits `POST /ess/attendance/regularization` (disabled if `hasAssignedManager` is false). Pending requests can be withdrawn via `POST .../withdraw`.
  3. **Manager approval**: Approver with `approvals.attendance:read` opens `/leave/requests?tab=regularization` (or clicks a `REGULARIZATION_PENDING_APPROVAL` notification), views detail (`GET /ess/approvals/attendance-regularization/:id`), and approves or rejects (`POST .../approve` or `.../reject`).

```mermaid
sequenceDiagram
    participant Emp as "Employee (/home or /attendance)"
    participant Geo as "Browser Geolocation"
    participant API as "Backend API"
    participant Mgr as "Manager (/leave/requests?tab=regularization)"

    Emp->>Geo: getCurrentPosition()
    Geo-->>Emp: { latitude, longitude }
    Emp->>API: POST /ess/attendance/sign-in (or sign-out)
    Note over Emp,API: Missed punch regularization
    Emp->>API: POST /ess/attendance/regularization
    Mgr->>API: GET /ess/approvals/attendance-regularization/:id
    alt Approve (approvals.attendance:act)
        Mgr->>API: POST /ess/approvals/attendance-regularization/:id/approve
    else Reject
        Mgr->>API: POST /ess/approvals/attendance-regularization/:id/reject
    end
```

## `ATT-02` — Unmapped Biometric Punch Resolution

- **Screens involved**: Unmapped Punches (`/attendance/unmapped`)
- **API calls**: `GET /settings/biometric/unmapped?status=OPEN` (`x-org-id`), `GET /employees`, `POST /settings/biometric/unmapped/:id/resolve` (`x-org-id`)
- **Steps**:
  1. `UnmappedPunchesPage` polls `GET /settings/biometric/unmapped?status=OPEN` every 15s for hardware PIN scans not yet bound to an employee.
  2. Operator with `ess.attendance.unmapped:write` either clicks **Bind** (loads `GET /employees`, picks an employee + optional audit reason, sends `action: 'bind'`) or **Ignore** (confirms via `window.confirm`, sends `action: 'ignore'`).
  3. On success, React Query invalidates `['biometric-unmapped', organizationId]` and `['biometric-mappings', organizationId]`.

```mermaid
flowchart TD
    Poll["GET /settings/biometric/unmapped?status=OPEN (every 15s)"] --> Queue["UnmappedPunchesPage (/attendance/unmapped)"]
    Queue -->|"Click Bind"| EmpList["GET /employees"]
    EmpList -->|"Select employee + reason"| BindAPI["POST /settings/biometric/unmapped/:id/resolve (action: bind)"]
    Queue -->|"Click Ignore + confirm"| IgnoreAPI["POST /settings/biometric/unmapped/:id/resolve (action: ignore)"]
    BindAPI --> Invalidate["Invalidate biometric-unmapped & biometric-mappings queries"]
    IgnoreAPI --> Invalidate
```

## `TS-01` — Daily Timesheet Logging, Submission, Reopen & Manager Bulk Approval

- **Screens involved**: My Timesheet (`/timesheet`), Team Timesheets (`/timesheet/team`)
- **API calls**: `GET /ess/timesheet/categories`, `GET /ess/timesheet/days/:date`, `PUT /ess/timesheet/days/:date`, `POST /ess/timesheet/days/:date/reopen`, `GET /ess/approvals/timesheet/team`, `GET /ess/approvals/timesheet/:id`, `POST /ess/approvals/timesheet/:id/approve`, `POST /ess/approvals/timesheet/:id/reject`, `POST /ess/approvals/timesheet/bulk-approve`
- **Steps**:
  1. Employee opens `/timesheet` (`TimesheetDayPage`), which loads categories (`GET /ess/timesheet/categories`) and the selected date's sheet (`GET /ess/timesheet/days/:date`).
  2. Inline rows are validated via `timesheetInlineRowSchema` (`zod`) and saved as `DRAFT` or `SUBMITTED` using `PUT /ess/timesheet/days/:date`. Submitted days can be reopened back to `DRAFT` via `POST /ess/timesheet/days/:date/reopen`.
  3. Manager opens `/timesheet/team`, filters the date range (`status: 'SUBMITTED'`), reviews individual day entries (`GET /ess/approvals/timesheet/:id`), and approves/rejects single rows or runs bulk approval (`POST /ess/approvals/timesheet/bulk-approve`).

```mermaid
sequenceDiagram
    participant Emp as "Employee (/timesheet)"
    participant API as "Backend API"
    participant Mgr as "Manager (/timesheet/team)"

    Emp->>API: GET /ess/timesheet/categories & /days/:date
    Emp->>API: PUT /ess/timesheet/days/:date { status: "DRAFT" | "SUBMITTED", entries }
    opt Edit after submission
        Emp->>API: POST /ess/timesheet/days/:date/reopen
    end
    Mgr->>API: GET /ess/approvals/timesheet/team?from=...&to=...&status=SUBMITTED
    Mgr->>API: GET /ess/approvals/timesheet/:id
    alt Bulk or single approve (approvals.timesheet:act)
        Mgr->>API: POST /ess/approvals/timesheet/bulk-approve (or /:id/approve)
    else Reject
        Mgr->>API: POST /ess/approvals/timesheet/:id/reject
    end
```

## `EXP-01` — Multi-Stage Expense Claim Lifecycle (Employee → Manager → Finance)

- **Screens involved**: Claim Editor (`/expense/claims/new`, `/expense/claims/:id`), My Claims (`/expense/claims`), Expense Approvals (`/expense/approvals`), Expense Finance (`/expense/finance`)
- **API calls**: `POST /ess/expense/claims`, `POST /storage/upload`, `POST /ess/expense/claims/:id/lines`, `POST /ess/expense/claims/:id/submit`, `POST /ess/approvals/expense/:id/{approve,send-back,reject}`, `POST /ess/expense/finance/:id/{approve,send-back,reject,mark-paid}`, `GET /ess/expense/finance/export`
- **Steps**:
  1. Employee creates a draft claim (`POST /ess/expense/claims`), uploads line receipts (`POST /storage/upload` with `expenseClaimId`), adds line items (`POST .../lines`), and submits (`POST .../submit` → status `PENDING_MANAGER`).
  2. Manager reviews receipts on `/expense/approvals` (`GET /ess/approvals/expense/:id` and `.../receipt/preview`), then approves (`PENDING_FINANCE`), sends back (`SENT_BACK`, editable again by employee), or rejects (`REJECTED`).
  3. Finance reviews `Pending finance` on `/expense/finance` (`POST /ess/expense/finance/:id/approve` → `APPROVED` / `Payable` tab), settles payout (`POST .../mark-paid` with `paidAt`, `paymentMode`, `paymentReference` → `PAID`), and exports CSV (`GET /ess/expense/finance/export`).

```mermaid
flowchart TD
    Draft["Employee creates DRAFT (/expense/claims/new)"] -->|"POST /storage/upload + POST .../lines"| Lines["Saved Expense Lines"]
    Lines -->|"POST /ess/expense/claims/:id/submit"| MgrQueue["PENDING_MANAGER (/expense/approvals)"]
    MgrQueue -->|"send-back"| SentBack["SENT_BACK (Employee edits & resubmits)"]
    SentBack --> MgrQueue
    MgrQueue -->|"approve"| FinQueue["PENDING_FINANCE (/expense/finance)"]
    FinQueue -->|"send-back"| SentBack
    FinQueue -->|"approve"| Payable["APPROVED (Payable tab)"]
    Payable -->|"POST .../mark-paid"| Paid["PAID (+ GET .../finance/export CSV)"]
```

## `PERF-01` — Performance Cycle Assignment, Self-Assessment & Multi-Role Review

- **Screens involved**: Manage & Assign (`/performance/manage`), My Assessments (`/performance`), Team Reviews (`/performance/team`), Assessment Form (`/performance/:assessmentId`)
- **API calls**: `GET /employees`, `POST /ess/performance/assessments`, `GET /ess/performance/assessments`, `GET /ess/performance/assessments/reviews`, `GET /ess/performance/assessments/:id`, `PUT /ess/performance/assessments/:id/draft`, `POST /ess/performance/assessments/:id/submit`, `PUT /ess/performance/assessments/:id/{manager-review,hr-review,role-review/:roleCode}`
- **Steps**:
  1. HR opens `/performance/manage`, picks a non-terminated employee (`GET /employees`), enters cycle label and optional deadline, and calls `POST /ess/performance/assessments`.
  2. Employee opens `/performance` → `/performance/:assessmentId`. `PerformanceAssessmentPage` computes live weighted scores (`computeLiveScore`), autosaves dirty answers to `localStorage` (`useAssessmentDraft`), saves server drafts (`PUT .../draft`), and submits (`POST .../submit`).
  3. Reviewers open `/performance/team` or `/performance/manage` → `/performance/:assessmentId` and complete role-gated sections via `PUT .../manager-review`, `PUT .../hr-review`, or `PUT .../role-review/:roleCode`.

```mermaid
sequenceDiagram
    participant HR as "HR (/performance/manage)"
    participant API as "Backend API"
    participant Emp as "Employee (/performance/:id)"
    participant Rev as "Manager / Role Reviewer"

    HR->>API: POST /ess/performance/assessments { employeeId, cycleLabel, dueDate }
    Emp->>API: GET /ess/performance/assessments/:id
    Emp->>Emp: Debounced localStorage autosave + live score calculation
    Emp->>API: PUT /ess/performance/assessments/:id/draft
    Emp->>API: POST /ess/performance/assessments/:id/submit
    Rev->>API: PUT /ess/performance/assessments/:id/manager-review (or hr-review / role-review/:roleCode)
```

## `JD-01` — Job Demand Requisition, Resume Preview (PDF/DOCX) & Candidate Pipeline

- **Screens involved**: Job Demand List (`/jd`), New Job Demand (`/jd/new`), Job Demand Detail (`/jd/:id`)
- **API calls**: `GET /jd/form-options`, `POST /jd/requests`, `PATCH /jd/requests/:id`, `POST /jd/requests/:id/{submit,cancel,fill}`, `POST /jd/requests/:id/candidates`, `GET /jd/requests/:id/candidates/:candidateId/resume(/preview)`, `POST /jd/requests/:id/candidates/:candidateId/{shortlist,reject,meeting}`
- **Steps**:
  1. Requester (`jd.requests:apply`) opens `/jd/new`, loads departments & designations (`GET /jd/form-options`), and either saves a `DRAFT` or submits directly to HR (`POST /jd/requests` with `submit: false | true`).
  2. On `/jd/:id`, HR (`jd.candidates:write` / `request.permissions.canUploadCandidates`) uploads candidate resumes via `FormData` (`POST /jd/requests/:id/candidates`).
  3. Reviewers preview resumes in `ResumePreviewDialog` (`GET .../resume/preview` rendered client-side with `pdfjs-dist` for PDFs or `docx-preview` for `.docx`), shortlist or reject candidates with notes (`POST .../shortlist` | `.../reject`), schedule interview meetings (`POST .../meeting`), and close/cancel the demand (`POST .../fill` | `.../cancel`).

```mermaid
flowchart TD
    NewJD["Requester (/jd/new)"] -->|"POST /jd/requests (submit: false)"| DraftJD["DRAFT (/jd/:id)"]
    NewJD -->|"POST /jd/requests (submit: true)"| OpenJD["OPEN (/jd/:id)"]
    DraftJD -->|"POST /jd/requests/:id/submit"| OpenJD
    OpenJD -->|"HR uploads FormData"| Cand["POST /jd/requests/:id/candidates"]
    Cand -->|"GET .../resume/preview"| Preview["ResumePreviewDialog (pdfjs-dist / docx-preview)"]
    Preview -->|"POST .../shortlist"| Shortlisted["SHORTLISTED"]
    Preview -->|"POST .../reject"| Rejected["REJECTED"]
    Shortlisted -->|"POST .../meeting"| Meeting["MEETING_SCHEDULED"]
    OpenJD -->|"POST .../fill or .../cancel"| Closed["FILLED / CANCELLED"]
```

## `EMP-01` — 7-Step HR Employee Onboarding Wizard & Credential Delivery

- **Screens involved**: Employee Management, Onboarding Wizard & Credentials Dialog (`/employees`)
- **API calls**: `GET /settings/employee` (`x-org-id`), `GET /settings/locations` (`x-org-id`), `GET /settings/attendance` (`x-org-id`), `POST /employees/check-duplicate`, `POST /storage/upload`, `POST /employees/hr-onboarding`, `GET /employees/:id`, `PATCH /employees/:id/hr-onboarding`, `POST /employees/:id/reset-password`, `POST /employees/:id/email-credentials`, `GET /employees`
- **Steps**:
  1. HR clicks **Add Employee** on `/employees` (`EmployeesPage`), mounting `EmployeeOnboardingWizard` across 7 steps (`Basic info` → `Employment` → `Experience` → `Payroll & bank` → `Compliance` → `Documents` → `System access`).
  2. On mount, the wizard loads org required-field rules, departments, and designations (`GET /settings/employee`) plus active locations (`GET /settings/locations`) and location shifts (`GET /settings/attendance`), and restores any saved device draft from `localStorage` (`ghoulhr_hr_onboarding_draft_<orgId>`).
  3. Typing personal/official email or mobile number runs a debounced (650 ms) `POST /employees/check-duplicate` check that blocks advancing past Step 1 if taken. Profile photos (Step 1) and onboarding documents (Step 6) upload immediately via `POST /storage/upload` sharing a generated `uploadBatchId`.
  4. On Step 7 submit, `buildFullOnboardingSchema` validates all steps with `zod` and sends `POST /employees/hr-onboarding` (or `PATCH /employees/:id/hr-onboarding` in edit mode). On creation, `EmployeesPage` clears the local draft, refreshes `GET /employees`, and opens `EmployeeCredentialsDialog` (which can copy credentials or email them via `POST /employees/:id/email-credentials`).
  5. For existing employees, users with `employees:reset-password` can click the row key action (**Regenerate credentials**) to call `POST /employees/:id/reset-password` and reopen `EmployeeCredentialsDialog`.

```mermaid
flowchart TD
    Dir["EmployeesPage (/employees)"] -->|"Add Employee"| Boot["Load settings (/settings/employee, /locations, /attendance) + localStorage draft"]
    Boot --> Step1["Step 1: Basic Info + photo upload (POST /storage/upload)"]
    Step1 -->|"650ms debounce"| Dup["POST /employees/check-duplicate"]
    Dup --> Steps2to5["Steps 2-5: Employment, Experience, Payroll & Bank, Compliance"]
    Steps2to5 --> Step6["Step 6: Documents upload (POST /storage/upload)"]
    Step6 --> Step7["Step 7: System Access -> full Zod validation"]
    Step7 -->|"POST /employees/hr-onboarding"| Creds["EmployeeCredentialsDialog (copy or POST /employees/:id/email-credentials)"]
    Dir -->|"Key icon (employees:reset-password)"| Reset["POST /employees/:id/reset-password"]
    Reset --> Creds
```

## `SET-01` — Organization Holiday Calendar Excel Import & Publishing

- **Screens involved**: Organization Holiday Calendar (`/settings/organization/calendar`), ESS Holiday Calendar (`/leave/holidays`)
- **API calls**: `GET /settings/organization/calendar?year=...` (`x-org-id`), `POST /settings/organization/calendar/holidays/bulk` (`x-org-id`), `POST /settings/organization/calendar/publish` (`x-org-id`), `GET /ess/holidays?year=...`
- **Steps**:
  1. HR admin opens `/settings/organization/calendar`, which loads the year's draft/published holidays (`GET /settings/organization/calendar?year=...`).
  2. In `HolidayImportDialog`, admin downloads an `.xlsx` template (`holidayExcelTemplate.js`) or selects a filled spreadsheet, parsed client-side via `xlsx` (`parseHolidayExcel.js`), and commits rows via `POST /settings/organization/calendar/holidays/bulk`.
  3. Clicking **Publish** calls `POST /settings/organization/calendar/publish` (`{ year }`), making the year's general and restricted holidays visible to employees on `/leave/holidays` and `/home`.

```mermaid
flowchart LR
    Cal["HR Admin (/settings/organization/calendar)"] -->|"Upload .xlsx file"| Parse["parseHolidayExcel (xlsx)"]
    Parse -->|"POST .../calendar/holidays/bulk"| Draft["Draft Holidays Saved"]
    Draft -->|"POST .../calendar/publish"| Pub["Published Year Calendar"]
    Pub -->|"GET /ess/holidays?year=..."| ESS["Employee Holiday Calendar (/leave/holidays & /home)"]
```

## `RBAC-01` — Role Matrix Editing, Employee Role Assignment & Session Enforcement

- **Screens involved**: Roles & Permissions (`/settings/rbac/roles`, `/settings/rbac/employees`, `/settings/rbac/audit`), All Tenant Screens
- **API calls**: `GET /rbac/roles`, `GET /rbac/permissions`, `GET /rbac/roles/:roleId`, `POST /rbac/roles`, `POST /rbac/roles/:roleId/clone`, `PATCH /rbac/roles/:roleId/permissions`, `GET /employees`, `GET /rbac/employees/:employeeId/roles`, `PATCH /rbac/employees/:employeeId/roles`, `GET /rbac/audit-logs`, `GET /auth/session`
- **Steps**:
  1. Admin with `rbac:manage` opens `/settings/rbac/roles`, creates or clones a role (`POST /rbac/roles` or `POST /rbac/roles/:roleId/clone`), edits permission checkboxes and access scopes across modules in `RolesPanel`, and clicks **Publish** in `DraftStatusBar` (`PATCH /rbac/roles/:roleId/permissions`).
  2. On `/settings/rbac/employees`, admin assigns one or more roles and a primary role to an employee (`PATCH /rbac/employees/:employeeId/roles`), while changes are recorded in `/settings/rbac/audit` (`GET /rbac/audit-logs`).
  3. When that employee loads or refreshes `GET /auth/session`, `AuthProvider` receives the updated `permissions` and `entitledModules` arrays, dynamically updating `TenantLayout` sidebar visibility (`filterTenantNavConfig`) and route guards (`RequireAccess`, `DashboardRouteGuard`, `SettingsRouteGuard`, `Can`).

```mermaid
sequenceDiagram
    participant Adm as "Admin (/settings/rbac/*)"
    participant API as "Backend API"
    participant Emp as "Tenant Employee Browser"

    Adm->>API: GET /rbac/roles & /rbac/permissions
    Adm->>API: PATCH /rbac/roles/:roleId/permissions { permissions }
    Adm->>API: PATCH /rbac/employees/:employeeId/roles { roleIds, primaryRoleId }
    Adm->>API: GET /rbac/audit-logs
    Emp->>API: GET /auth/session
    API-->>Emp: { user, entitledModules, permissions, roles }
    Emp->>Emp: filterTenantNavConfig + RequireAccess / Can update UI
```
