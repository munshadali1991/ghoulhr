import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import PeopleRoundedIcon from '@mui/icons-material/PeopleRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import EventNoteRoundedIcon from '@mui/icons-material/EventNoteRounded';
import AttachMoneyRoundedIcon from '@mui/icons-material/AttachMoneyRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import BeachAccessRoundedIcon from '@mui/icons-material/BeachAccessRounded';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import AssignmentTurnedInRoundedIcon from '@mui/icons-material/AssignmentTurnedInRounded';
import FolderSharedRoundedIcon from '@mui/icons-material/FolderSharedRounded';
import PsychologyRoundedIcon from '@mui/icons-material/PsychologyRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import WorkOutlineRoundedIcon from '@mui/icons-material/WorkOutlineRounded';
import {
  DEFAULT_SETTINGS_PATH,
  settingsNavChildren,
} from '@/features/settings/shell/settingsNav';
import { can, hasModule } from '@/features/auth/utils/authorization';
import {
  DASHBOARDS,
  getAllowedDashboards,
  getDefaultDashboardPath,
  getDashboardByPath,
} from '@/features/auth/config/dashboardRegistry';

const ICONS = {
  home: HomeRoundedIcon,
  dashboard: DashboardRoundedIcon,
  people: GroupsRoundedIcon,
  employees: PeopleRoundedIcon,
  leave: BeachAccessRoundedIcon,
  attendance: EventNoteRoundedIcon,
  timesheet: ScheduleRoundedIcon,
  performance: AssignmentTurnedInRoundedIcon,
  skills: PsychologyRoundedIcon,
  expense: ReceiptLongRoundedIcon,
  jd: WorkOutlineRoundedIcon,
  'document-centre': FolderSharedRoundedIcon,
  payroll: AttachMoneyRoundedIcon,
  settings: SettingsRoundedIcon,
};

/** Module nav items (excluding dashboards — those come from dashboardRegistry). */
export const TENANT_NAV_CONFIG = [
  {
    key: 'leave',
    label: 'Leave',
    expandPathPrefix: '/leave',
    module: 'leave',
    permissions: [
      'ess.leave:read',
      'dashboard.ess.team-on-leave:read',
      'approvals.leave:read',
      'approvals.attendance:read',
    ],
    children: [
      { key: 'leave-apply', label: 'Leave Apply', path: '/leave/apply', permission: 'ess.leave:apply' },
      {
        key: 'leave-requests',
        label: 'Leave Requests',
        path: '/leave/requests',
        permissions: ['approvals.leave:read', 'approvals.attendance:read'],
      },
      { key: 'leave-balances', label: 'Leave Balances', path: '/leave/balances', permission: 'ess.leave:read' },
      { key: 'leave-calendar', label: 'Leave Calendar', path: '/leave/calendar', permission: 'ess.leave:read' },
      { key: 'leave-holidays', label: 'Holiday Calendar', path: '/leave/holidays', permission: 'ess.leave:read' },
      {
        key: 'team-on-leave',
        label: 'Team On Leave',
        path: '/leave/team-on-leave',
        permission: 'dashboard.ess.team-on-leave:read',
      },
    ],
  },
  {
    key: 'attendance',
    label: 'Attendance',
    expandPathPrefix: '/attendance',
    module: 'attendance',
    permissions: [
      'ess.attendance:read',
      'dashboard.ess.who-is-in:read',
      'ess.attendance.swipes:read',
      'ess.attendance.live:read',
      'ess.attendance.unmapped:read',
    ],
    children: [
      { key: 'attendance-info', label: 'Attendance Info', path: '/attendance', permission: 'ess.attendance:read', exact: true },
      { key: 'who-is-in', label: 'Who is in', path: '/attendance/who-is-in', permission: 'dashboard.ess.who-is-in:read' },
      { key: 'employee-swipes', label: 'Employee Swipes', path: '/attendance/swipes', permission: 'ess.attendance.swipes:read' },
      { key: 'attendance-live', label: 'Live attendance', path: '/attendance/live', permission: 'ess.attendance.live:read' },
      { key: 'attendance-unmapped', label: 'Unmapped punches', path: '/attendance/unmapped', permission: 'ess.attendance.unmapped:read' },
    ],
  },
  {
    key: 'timesheet',
    label: 'Timesheet',
    expandPathPrefix: '/timesheet',
    module: 'timesheet',
    permission: 'ess.timesheet:read',
    children: [
      { key: 'timesheet-my', label: 'My Timesheet', path: '/timesheet', permission: 'ess.timesheet:read', exact: true },
      {
        key: 'timesheet-team',
        label: 'Team Timesheets',
        path: '/timesheet/team',
        permission: 'approvals.timesheet:read',
      },
    ],
  },
  {
    key: 'expense',
    label: 'Expense',
    expandPathPrefix: '/expense',
    module: 'expense',
    permissions: [
      'ess.expense:read',
      'approvals.expense:read',
      'expense.finance:read',
    ],
    children: [
      {
        key: 'expense-claims',
        label: 'My Claims',
        path: '/expense/claims',
        permission: 'ess.expense:read',
      },
      {
        key: 'expense-approvals',
        label: 'Approvals',
        path: '/expense/approvals',
        permission: 'approvals.expense:read',
      },
      {
        key: 'expense-finance',
        label: 'Finance',
        path: '/expense/finance',
        permission: 'expense.finance:read',
      },
    ],
  },
  {
    key: 'performance',
    label: 'Performance',
    expandPathPrefix: '/performance',
    module: 'performance',
    permission: 'ess.performance:read',
    children: [
      {
        key: 'performance-my',
        label: 'My assessments',
        path: '/performance',
        permission: 'ess.performance:read',
        exact: true,
      },
      {
        key: 'performance-team',
        label: 'Team reviews',
        path: '/performance/team',
        permission: 'performance.review:read',
      },
      {
        key: 'performance-manage',
        label: 'Manage & assign',
        path: '/performance/manage',
        permission: 'performance.hr:read',
      },
    ],
  },
  {
    key: 'skills',
    label: 'Skills',
    expandPathPrefix: '/skills',
    module: 'employees',
    permissions: ['ess.skills:read', 'employees.skills:read'],
    children: [
      {
        key: 'skills-my',
        label: 'My Skills',
        path: '/skills',
        permission: 'ess.skills:read',
        exact: true,
      },
      {
        key: 'skills-search',
        label: 'Skill search',
        path: '/skills/search',
        permission: 'employees.skills:read',
      },
    ],
  },
  {
    key: 'jd',
    label: 'Job Demand',
    path: '/jd',
    module: 'jd',
    permissions: ['jd.requests:read', 'jd.requests:apply'],
  },
  { key: 'people', label: 'People', path: '/people', module: 'employees', permission: 'employees:read' },
  { key: 'employees', label: 'Employees', path: '/employees', module: 'employees', permission: 'employees:read' },
  {
    key: 'document-centre',
    label: 'Document Centre',
    path: '/document-centre',
    module: 'documents',
    permissions: ['ess.documents:read', 'documents:read'],
  },
  { key: 'payroll', label: 'Payroll', path: '/payroll', module: 'payroll', permission: 'payroll:read' },
  {
    key: 'settings',
    label: 'Settings',
    path: DEFAULT_SETTINGS_PATH,
    expandPathPrefix: '/settings',
    module: 'settings',
  },
];

/**
 * @param {import('@/app/providers/authContext').AuthSession | null | undefined} session
 */
export function buildDashboardNavItems(session) {
  return getAllowedDashboards(session).map((dashboard) => ({
    key: dashboard.key,
    label: dashboard.label,
    path: dashboard.path,
    iconKey: dashboard.icon,
    isDashboard: true,
  }));
}

/**
 * @param {import('@/app/providers/authContext').AuthSession | null | undefined} session
 */
export function filterTenantNavConfig(session) {
  return TENANT_NAV_CONFIG.map((item) => {
    if (item.module && !hasModule(session, item.module)) return null;
    if (item.permission && !can(session, item.permission)) return null;
    if (item.permissions?.length && !item.permissions.some((p) => can(session, p))) {
      return null;
    }

    if (item.children) {
      const children = item.children.filter((child) => {
        if (child.permission && !can(session, child.permission)) return false;
        if (child.permissions?.length && !child.permissions.some((p) => can(session, p))) {
          return false;
        }
        return true;
      });
      if (children.length === 0) return null;
      return { ...item, children };
    }

    if (item.key === 'settings') {
      const children = settingsNavChildren(session);
      if (children.length === 0) return null;
      return { ...item, children };
    }

    return item;
  }).filter(Boolean);
}

function isDashboardPath(pathname) {
  return DASHBOARDS.some((d) => d.path === pathname || (pathname === '/' && d.sortOrder === 1));
}

function isNavPathActive(pathname, itemPath, expandPathPrefix) {
  if (expandPathPrefix && pathname.startsWith(expandPathPrefix)) {
    return true;
  }
  if (!itemPath) return false;
  if (isDashboardPath(itemPath)) {
    return pathname === itemPath || pathname === '/';
  }
  return pathname === itemPath || pathname.startsWith(`${itemPath}/`);
}

/**
 * @param {string} pathname
 * @param {import('@/app/providers/authContext').AuthSession | null | undefined} [session]
 */
export function buildTenantNavItems(pathname, session) {
  const dashboardChildren = buildDashboardNavItems(session).map((item) => {
    const Icon = ICONS[item.iconKey] ?? DashboardRoundedIcon;
    return {
      ...item,
      icon: <Icon />,
      active: isNavPathActive(pathname, item.path),
    };
  });

  const onDashboard = isDashboardPath(pathname);
  const dashboardSection =
    dashboardChildren.length > 0
      ? [
          {
            key: 'dashboards',
            label: 'Dashboard',
            icon: <DashboardRoundedIcon />,
            active: onDashboard,
            submenuOpen: onDashboard,
            children: dashboardChildren,
          },
        ]
      : [];

  const moduleItems = filterTenantNavConfig(session).map((item) => {
    const Icon = ICONS[item.key];
    const active = isNavPathActive(pathname, item.path, item.expandPathPrefix);
    const submenuOpen =
      Boolean(item.expandPathPrefix) && pathname.startsWith(item.expandPathPrefix);

    return {
      ...item,
      icon: Icon ? <Icon /> : null,
      active,
      submenuOpen,
      children: item.children?.map((child) => ({
        ...child,
        active: child.exact
          ? pathname === child.path
          : Boolean(child.path) &&
            (pathname === child.path || pathname.startsWith(`${child.path}/`)),
      })),
    };
  });

  return [...dashboardSection, ...moduleItems];
}

/**
 * @param {string} pathname
 * @param {import('@/app/providers/authContext').AuthSession | null | undefined} [session]
 * @returns {string}
 */
export function getTenantPageTitle(pathname, session) {
  const dashboard = getDashboardByPath(pathname);
  if (dashboard) return dashboard.label;

  if (pathname.startsWith('/settings')) {
    if (pathname.startsWith('/settings/organization/calendar')) {
      return 'Calendar';
    }
    for (const child of settingsNavChildren(session)) {
      if (pathname === child.path || pathname.startsWith(`${child.path}/`)) {
        return child.label;
      }
    }
    if (pathname.startsWith('/settings/organization')) {
      return 'Organization';
    }
  }

  for (const item of TENANT_NAV_CONFIG) {
    if (item.path && isNavPathActive(pathname, item.path, item.expandPathPrefix) && !item.children) {
      return item.label;
    }
    for (const child of item.children ?? []) {
      if (!child.path) continue;
      const matches = child.exact
        ? pathname === child.path
        : pathname === child.path || pathname.startsWith(`${child.path}/`);
      if (matches) {
        return child.label;
      }
    }
  }
  if (pathname.startsWith('/leave/requests')) return 'Leave Requests';
  if (pathname.startsWith('/timesheet/team') || pathname.startsWith('/timesheet/requests')) {
    return 'Team Timesheets';
  }
  if (pathname.startsWith('/performance/team')) return 'Team reviews';
  if (pathname.startsWith('/performance/manage')) return 'Manage & assign';
  if (pathname.match(/^\/performance\/[^/]+$/)) return 'Performance assessment';
  if (pathname === '/performance') return 'My assessments';
  if (pathname.startsWith('/skills/search')) return 'Skill search';
  if (pathname.startsWith('/skills')) return 'My Skills';
  if (pathname.startsWith('/people')) return 'People';
  if (pathname.startsWith('/employees')) return 'Employees';
  if (pathname.startsWith('/document-centre')) return 'Document Centre';
  if (pathname.startsWith('/payroll')) return 'Payroll';
  return 'Dashboard';
}

/**
 * @param {import('@/app/providers/authContext').AuthSession | null | undefined} session
 * @returns {string}
 */
export function getDefaultLandingPath(session) {
  return getDefaultDashboardPath(session);
}
