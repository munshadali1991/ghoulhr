/**
 * Central access registry — maps modules, settings sections, inner tabs, and actions
 * to permission codes. Frontend source of truth for nav, routes, and UI gating.
 *
 * @typedef {Object} TabAccessDef
 * @property {string} key
 * @property {string} [label]
 * @property {string} read - permission code required to view tab
 * @property {string} [write] - permission code required to mutate
 * @property {Record<string, string>} [actions] - named action → permission code
 *
 * @typedef {Object} SettingsSectionDef
 * @property {string} slug
 * @property {string} label
 * @property {string} module - platform module entitlement code
 * @property {string} [read] - single read permission
 * @property {string[]} [readAny] - any of these read permissions grants section access
 * @property {string} [write]
 * @property {TabAccessDef[]} [tabs]
 * @property {string} [apiRead] - backend route hint
 * @property {string} [apiWrite]
 */

import { DASHBOARDS } from '@/features/auth/config/dashboardRegistry';

/** @type {Record<string, SettingsSectionDef>} */
export const SETTINGS_ACCESS = {
  organization: {
    slug: 'organization',
    label: 'Organization',
    module: 'settings',
    read: 'settings.organization:read',
    write: 'settings.organization:write',
    apiRead: 'GET /settings/organization',
    apiWrite: 'POST /settings/organization',
    tabs: [
      {
        key: 'profile',
        label: 'Profile',
        read: 'settings.organization:read',
        write: 'settings.organization:write',
      },
      {
        key: 'calendar',
        label: 'Calendar',
        read: 'settings.organization:read',
        write: 'settings.organization:write',
      },
    ],
  },
  employees: {
    slug: 'employees',
    label: 'Employees',
    module: 'settings',
    read: 'settings.employees:read',
    write: 'settings.employees:write',
    apiRead: 'GET /settings/employee',
    apiWrite: 'POST /settings/employee',
  },
  departments: {
    slug: 'departments',
    label: 'Departments & Designations',
    module: 'settings',
    readAny: ['settings.departments:read', 'settings.designations:read'],
    write: 'settings.employees:write',
    tabs: [
      {
        key: 'departments',
        label: 'Departments',
        read: 'settings.departments:read',
        write: 'settings.departments:write',
      },
      {
        key: 'designations',
        label: 'Designations',
        read: 'settings.designations:read',
        write: 'settings.designations:write',
      },
    ],
    apiRead: 'GET /settings/departments, GET /settings/designations',
    apiWrite: 'POST /settings/departments, POST /settings/designations',
  },
  locations: {
    slug: 'locations',
    label: 'Locations',
    module: 'settings',
    read: 'settings.locations:read',
    write: 'settings.locations:write',
    apiRead: 'GET /settings/locations',
    apiWrite: 'POST /settings/locations',
  },
  leave: {
    slug: 'leave',
    label: 'Leave config',
    module: 'settings',
    read: 'settings.leave:read',
    write: 'settings.leave:write',
    apiRead: 'GET /settings/leave-config',
    apiWrite: 'POST /settings/leave-config',
  },
  expense: {
    slug: 'expense',
    label: 'Expense',
    module: 'expense',
    read: 'settings.expense:read',
    write: 'settings.expense:write',
    apiRead: 'GET /settings/expense/categories',
    apiWrite: 'POST /settings/expense/categories',
  },
  attendance: {
    slug: 'attendance',
    label: 'Attendance',
    module: 'settings',
    read: 'settings.attendance:read',
    write: 'settings.attendance:write',
    apiRead: 'GET /settings/attendance',
    apiWrite: 'POST /settings/attendance',
    tabs: [
      { key: 'shifts', label: 'Shifts', read: 'settings.attendance:read', write: 'settings.attendance:write' },
      { key: 'schedule', label: 'Schedule & rules', read: 'settings.attendance:read', write: 'settings.attendance:write' },
      { key: 'checkin', label: 'Check-in', read: 'settings.attendance:read', write: 'settings.attendance:write' },
    ],
  },
  biometric: {
    slug: 'biometric',
    label: 'Biometric',
    module: 'attendance',
    readAny: [
      'settings.biometric.devices:read',
      'settings.biometric.mapping:read',
    ],
    write: 'settings.biometric.devices:write',
    apiRead: 'GET /settings/biometric/devices',
    apiWrite: 'POST /settings/biometric/devices',
    tabs: [
      {
        key: 'devices',
        label: 'Devices',
        read: 'settings.biometric.devices:read',
        write: 'settings.biometric.devices:write',
      },
      {
        key: 'mapping',
        label: 'ID mapping',
        read: 'settings.biometric.mapping:read',
        write: 'settings.biometric.mapping:write',
      },
    ],
  },
  timesheet: {
    slug: 'timesheet',
    label: 'Timesheet',
    module: 'timesheet',
    read: 'settings.timesheet:read',
    write: 'settings.timesheet:write',
    apiRead: 'GET /settings/timesheet',
    apiWrite: 'POST /settings/timesheet',
    tabs: [
      { key: 'general', label: 'General', read: 'settings.timesheet:read', write: 'settings.timesheet:write' },
      { key: 'category', label: 'Category', read: 'settings.timesheet:read', write: 'settings.timesheet:write' },
    ],
  },
  performance: {
    slug: 'performance',
    label: 'Performance',
    module: 'settings',
    read: 'settings.performance:read',
    write: 'settings.performance:write',
    apiRead: 'GET /settings/performance/master',
    apiWrite: 'PUT /settings/performance/master',
  },
  skills: {
    slug: 'skills',
    label: 'Skills',
    module: 'settings',
    read: 'settings.skills:read',
    write: 'settings.skills:write',
    apiRead: 'GET /settings/skills/items',
    apiWrite: 'POST /settings/skills/items',
    tabs: [
      { key: 'categories', label: 'Categories', read: 'settings.skills:read', write: 'settings.skills:write' },
      { key: 'subcategories', label: 'Subcategories', read: 'settings.skills:read', write: 'settings.skills:write' },
      { key: 'skills', label: 'Skills', read: 'settings.skills:read', write: 'settings.skills:write' },
    ],
  },
  rbac: {
    slug: 'rbac',
    label: 'Roles & Permissions',
    module: 'rbac',
    read: 'rbac:read',
    write: 'rbac:manage',
    apiRead: 'GET /rbac/*',
    apiWrite: 'PATCH /rbac/*',
    tabs: [
      { key: 'roles', label: 'Role catalog', read: 'rbac:read', write: 'rbac:manage' },
      { key: 'employees', label: 'Employee access', read: 'rbac:read', write: 'rbac:manage' },
      { key: 'audit', label: 'Audit trail', read: 'rbac:read' },
    ],
  },
};

/** Ordered settings slugs for nav and redirects. */
export const SETTINGS_SLUG_ORDER = [
  'organization',
  'employees',
  'departments',
  'locations',
  'leave',
  'expense',
  'attendance',
  'biometric',
  'timesheet',
  'performance',
  'skills',
  'rbac',
];

/** @type {{ module: string, tabs: TabAccessDef[] }} */
export const EMPLOYEES_MODULE_ACCESS = {
  module: 'employees',
  tabs: [
    {
      key: 'directory',
      label: 'Employee directory',
      read: 'employees:read',
      actions: {
        create: 'employees:create',
        update: 'employees:update',
        onboard: 'employees:onboard',
        resetPassword: 'employees:reset-password',
      },
    },
    {
      key: 'reporting-managers',
      label: 'Reporting managers',
      read: 'employees:reporting-manager:read',
      write: 'employees:reporting-manager:assign',
    },
  ],
};

/** Read-only people directory (Everyone / My Team). */
/** @type {{ module: string, tabs: TabAccessDef[] }} */
export const PEOPLE_MODULE_ACCESS = {
  module: 'employees',
  tabs: [
    {
      key: 'everyone',
      label: 'Everyone',
      read: 'employees:read',
    },
    {
      key: 'my-team',
      label: 'My Team',
      read: 'employees:read',
    },
  ],
};

/** @type {{ module: string, permission: string, apiRead: string }} */
export const SKILL_SEARCH_ACCESS = {
  module: 'employees',
  permission: 'employees.skills:read',
  apiRead: 'GET /hr/skills/employees',
};

/** @type {Record<string, { module: string, permission?: string, permissions?: string[], permissionsMode?: string }>} */
export const ESS_ACCESS = {
  home: {
    module: 'leave',
    permissions: ['ess.leave:read', 'ess.attendance:read', 'ess.timesheet:read'],
    permissionsMode: 'any',
  },
  leaveApply: { module: 'leave', permission: 'ess.leave:apply' },
  leaveRead: { module: 'leave', permission: 'ess.leave:read' },
  expenseRead: { module: 'expense', permission: 'ess.expense:read' },
  expenseApply: { module: 'expense', permission: 'ess.expense:apply' },
  attendanceRead: { module: 'attendance', permission: 'ess.attendance:read' },
  attendancePunch: { module: 'attendance', permission: 'ess.attendance:punch' },
  timesheetRead: { module: 'timesheet', permission: 'ess.timesheet:read' },
  timesheetWrite: { module: 'timesheet', permission: 'ess.timesheet:write' },
  documentsRead: { module: 'documents', permission: 'ess.documents:read' },
  skillsRead: { module: 'employees', permission: 'ess.skills:read' },
  skillsWrite: { module: 'employees', permission: 'ess.skills:write' },
};

/** @type {Record<string, { permission: string }>} */
export const APPROVALS_ACCESS = {
  leaveRead: { permission: 'approvals.leave:read' },
  leaveAct: { permission: 'approvals.leave:act' },
  timesheetRead: { permission: 'approvals.timesheet:read' },
  timesheetAct: { permission: 'approvals.timesheet:act' },
  expenseRead: { permission: 'approvals.expense:read' },
  expenseAct: { permission: 'approvals.expense:act' },
};

/** @type {Record<string, { permission: string }>} */
export const EXPENSE_FINANCE_ACCESS = {
  read: { module: 'expense', permission: 'expense.finance:read' },
  act: { module: 'expense', permission: 'expense.finance:act' },
};

/** @type {{ module: string, read: string, write: string, run: string }} */
export const PAYROLL_ACCESS = {
  module: 'payroll',
  read: 'payroll:read',
  write: 'payroll:write',
  run: 'payroll:run',
};

/** @type {{ module: string, read: string, apply: string, upload: string, act: string }} */
export const JD_ACCESS = {
  module: 'jd',
  read: 'jd.requests:read',
  apply: 'jd.requests:apply',
  upload: 'jd.candidates:write',
  act: 'jd.candidates:act',
};

/** @type {{ module: string, essRead: string, read: string, write: string }} */
export const DOCUMENTS_ACCESS = {
  module: 'documents',
  essRead: 'ess.documents:read',
  read: 'documents:read',
  write: 'documents:write',
};

export {
  DASHBOARDS,
  getAllowedDashboards,
  getDefaultDashboardPath,
  getDashboardByKey,
  getDashboardByPath,
  canAccessDashboard,
  canAccessDashboardWidget,
  canAccessDashboardWidgetByKey,
} from '@/features/auth/config/dashboardRegistry';

export const ACCESS_REGISTRY = {
  settings: SETTINGS_ACCESS,
  employees: EMPLOYEES_MODULE_ACCESS,
  people: PEOPLE_MODULE_ACCESS,
  skillSearch: SKILL_SEARCH_ACCESS,
  ess: ESS_ACCESS,
  approvals: APPROVALS_ACCESS,
  expenseFinance: EXPENSE_FINANCE_ACCESS,
  jd: JD_ACCESS,
  payroll: PAYROLL_ACCESS,
  documents: DOCUMENTS_ACCESS,
  dashboards: DASHBOARDS,
};

/**
 * Build SETTINGS_SECTIONS array for nav from registry.
 * @returns {Array<{ slug: string, label: string, module: string, permission?: string, readAny?: string[], write: string }>}
 */
export function buildSettingsSections() {
  return SETTINGS_SLUG_ORDER.map((slug) => {
    const section = SETTINGS_ACCESS[slug];
    return {
      slug: section.slug,
      label: section.label,
      module: section.module,
      permission: section.read,
      readAny: section.readAny,
      write: section.write,
    };
  });
}

/**
 * @param {import('@/app/providers/authContext').AuthSession | null | undefined} session
 * @param {SettingsSectionDef} section
 */
export function canAccessSettingsSection(session, section) {
  if (section.module && session && !session.entitledModules?.includes(section.module)) {
    return false;
  }
  if (section.readAny?.length) {
    const perms = session?.permissions ?? [];
    return section.readAny.some((c) => perms.includes(c));
  }
  if (section.read && session && !session.permissions?.includes(section.read)) {
    return false;
  }
  return true;
}

/**
 * @param {import('@/app/providers/authContext').AuthSession | null | undefined} session
 * @param {string} slug
 */
export function getSettingsSectionBySlug(slug) {
  return SETTINGS_ACCESS[slug] ?? null;
}
