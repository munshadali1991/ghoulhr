import { Navigate, Route, Routes } from 'react-router-dom';
import { TenantLayout } from '@/features/tenant/layouts/TenantLayout';
import { TenantAdminDashboardPage } from '@/features/tenant/pages/TenantDashboardPage';
import { TenantAttendancePage } from '@/features/tenant/pages/TenantAttendancePage';
import { WhoIsInPage } from '@/features/employee-portal/pages/attendance/WhoIsInPage';
import { EmployeeSwipesPage } from '@/features/employee-portal/pages/attendance/EmployeeSwipesPage';
import { LiveAttendancePage } from '@/features/employee-portal/pages/attendance/LiveAttendancePage';
import { UnmappedPunchesPage } from '@/features/employee-portal/pages/attendance/UnmappedPunchesPage';
import { EmployeeHomePage } from '@/features/employee-portal/pages/home/EmployeeHomePage';
import { getDefaultLandingPath } from '@/features/tenant/config/tenantNav';
import { LeaveApplyPage } from '@/features/employee-portal/pages/leave/LeaveApplyPage';
import { LeaveBalancesPage } from '@/features/employee-portal/pages/leave/LeaveBalancesPage';
import { LeaveBalanceDetailPage } from '@/features/employee-portal/pages/leave/LeaveBalanceDetailPage';
import { LeaveCalendarPage } from '@/features/employee-portal/pages/leave/LeaveCalendarPage';
import { TeamOnLeavePage } from '@/features/employee-portal/pages/leave/TeamOnLeavePage';
import { HolidayCalendarPage } from '@/features/employee-portal/pages/leave/HolidayCalendarPage';
import { LeaveRequestsPage } from '@/features/approvals/pages/leave/LeaveRequestsPage';
import { TeamTimesheetsPage } from '@/features/approvals/pages/timesheet/TeamTimesheetsPage';
import {
  ExpenseApprovalsPage,
  ExpenseClaimEditorPage,
  ExpenseClaimsPage,
  ExpenseFinancePage,
} from '@/features/expense';
import { TimesheetDayPage } from '@/features/employee-portal/pages/timesheet/TimesheetDayPage';
import { ModulePlaceholderPage } from '@/features/org-admin/pages/ModulePlaceholderPage';
import { EmployeesPage } from '@/features/employees';
import { PeoplePage, PeoplePersonRedirect } from '@/features/people';
import { MyAssessmentsPage, PerformanceAssessmentPage, TeamPerformancePage, HrPerformancePage } from '@/features/performance';
import { MySkillsPage } from '@/features/employee-portal/pages/skills/MySkillsPage';
import { SkillSearchPage } from '@/features/skill-search';
import { DocumentCentrePage } from '@/features/document-centre';
import { JdCreatePage, JdDetailPage, JdListPage } from '@/features/jd';
import { RequireAccess } from '@/features/auth/components/RequireAccess';
import { DashboardRouteGuard } from '@/features/auth/components/DashboardRouteGuard';
import { getDefaultDashboardPath } from '@/features/auth/config/dashboardRegistry';
import { settingsFlatRoutes } from '@/features/settings/shell/settingsRouteConfig';
import { useAuth } from '@/app/providers/useAuth';

/**
 * @param {{
 *   user: object,
 *   userName: string,
 *   mobileDrawerOpen: boolean,
 *   onOpenMobileDrawer: () => void,
 *   onCloseMobileDrawer: () => void,
 *   onLogout: () => void,
 * }} props
 */
export function TenantRoutes({
  user,
  userName,
  mobileDrawerOpen,
  onOpenMobileDrawer,
  onCloseMobileDrawer,
  onLogout,
}) {
  const organizationId = user?.organizationId;
  const { session } = useAuth();
  const landingPath = getDefaultLandingPath(session);
  const defaultDashboardPath = getDefaultDashboardPath(session);

  return (
    <Routes>
      <Route
        element={
          <TenantLayout
            user={user}
            userName={userName}
            mobileDrawerOpen={mobileDrawerOpen}
            onOpenMobileDrawer={onOpenMobileDrawer}
            onCloseMobileDrawer={onCloseMobileDrawer}
            onLogout={onLogout}
          />
        }
      >
        <Route
          path="/home"
          element={
            <DashboardRouteGuard dashboardKey="ess">
              <EmployeeHomePage userName={userName} />
            </DashboardRouteGuard>
          }
        />
        <Route
          path="/dashboard"
          element={
            <DashboardRouteGuard dashboardKey="hr">
              <TenantAdminDashboardPage user={user} userName={userName} />
            </DashboardRouteGuard>
          }
        />
        <Route path="/" element={<Navigate to={landingPath} replace />} />

        <Route
          path="/leave/apply"
          element={
            <RequireAccess module="leave" permission="ess.leave:apply">
              <LeaveApplyPage />
            </RequireAccess>
          }
        />
        <Route
          path="/leave/balances"
          element={
            <RequireAccess module="leave" permission="ess.leave:read">
              <LeaveBalancesPage />
            </RequireAccess>
          }
        />
        <Route
          path="/leave/balances/:leaveConfigurationId"
          element={
            <RequireAccess module="leave" permission="ess.leave:read">
              <LeaveBalanceDetailPage />
            </RequireAccess>
          }
        />
        <Route
          path="/leave/calendar"
          element={
            <RequireAccess module="leave" permission="ess.leave:read">
              <LeaveCalendarPage />
            </RequireAccess>
          }
        />
        <Route
          path="/leave/team-on-leave"
          element={
            <RequireAccess module="leave" permission="dashboard.ess.team-on-leave:read">
              <TeamOnLeavePage />
            </RequireAccess>
          }
        />
        <Route
          path="/leave/holidays"
          element={
            <RequireAccess module="leave" permission="ess.leave:read">
              <HolidayCalendarPage />
            </RequireAccess>
          }
        />

        <Route
          path="/attendance"
          element={
            <RequireAccess module="attendance">
              <TenantAttendancePage />
            </RequireAccess>
          }
        />
        <Route
          path="/attendance/who-is-in"
          element={
            <RequireAccess module="attendance" permission="dashboard.ess.who-is-in:read">
              <WhoIsInPage />
            </RequireAccess>
          }
        />
        <Route
          path="/attendance/swipes"
          element={
            <RequireAccess module="attendance" permission="ess.attendance.swipes:read">
              <EmployeeSwipesPage />
            </RequireAccess>
          }
        />
        <Route
          path="/attendance/live"
          element={
            <RequireAccess module="attendance" permission="ess.attendance.live:read">
              <LiveAttendancePage />
            </RequireAccess>
          }
        />
        <Route
          path="/attendance/unmapped"
          element={
            <RequireAccess module="attendance" permission="ess.attendance.unmapped:read">
              <UnmappedPunchesPage />
            </RequireAccess>
          }
        />

        <Route
          path="/leave/requests"
          element={
            <RequireAccess permissions={['approvals.leave:read', 'approvals.attendance:read']}>
              <LeaveRequestsPage />
            </RequireAccess>
          }
        />
        <Route path="/approvals/leave" element={<Navigate to="/leave/requests" replace />} />

        <Route
          path="/expense/claims"
          element={
            <RequireAccess module="expense" permission="ess.expense:read">
              <ExpenseClaimsPage />
            </RequireAccess>
          }
        />
        <Route
          path="/expense/claims/new"
          element={
            <RequireAccess module="expense" permission="ess.expense:apply">
              <ExpenseClaimEditorPage />
            </RequireAccess>
          }
        />
        <Route
          path="/expense/claims/:id"
          element={
            <RequireAccess module="expense" permission="ess.expense:read">
              <ExpenseClaimEditorPage />
            </RequireAccess>
          }
        />
        <Route
          path="/expense/approvals"
          element={
            <RequireAccess permission="approvals.expense:read">
              <ExpenseApprovalsPage />
            </RequireAccess>
          }
        />
        <Route
          path="/expense/finance"
          element={
            <RequireAccess module="expense" permission="expense.finance:read">
              <ExpenseFinancePage />
            </RequireAccess>
          }
        />

        <Route
          path="/timesheet"
          element={
            <RequireAccess module="timesheet" permission="ess.timesheet:read">
              <TimesheetDayPage />
            </RequireAccess>
          }
        />
        <Route path="/timesheet/add" element={<Navigate to="/timesheet" replace />} />
        <Route path="/timesheet/edit" element={<Navigate to="/timesheet" replace />} />
        <Route path="/timesheet/reports" element={<Navigate to="/timesheet" replace />} />
        <Route
          path="/timesheet/team"
          element={
            <RequireAccess module="timesheet" permission="approvals.timesheet:read">
              <TeamTimesheetsPage />
            </RequireAccess>
          }
        />
        <Route
          path="/timesheet/requests"
          element={<Navigate to="/timesheet/team?status=SUBMITTED" replace />}
        />
        <Route
          path="/approvals/timesheet"
          element={<Navigate to="/timesheet/team?status=SUBMITTED" replace />}
        />

        <Route
          path="/performance"
          element={
            <RequireAccess module="performance" permission="ess.performance:read">
              <MyAssessmentsPage />
            </RequireAccess>
          }
        />
        <Route
          path="/performance/team"
          element={
            <RequireAccess module="performance" permission="performance.review:read">
              <TeamPerformancePage />
            </RequireAccess>
          }
        />
        <Route
          path="/performance/manage"
          element={
            <RequireAccess module="performance" permission="performance.hr:read">
              <HrPerformancePage />
            </RequireAccess>
          }
        />
        <Route
          path="/performance/:assessmentId"
          element={
            <RequireAccess
              module="performance"
              permissions={['ess.performance:read', 'performance.review:read', 'performance.hr:read']}
              permissionsMode="any"
            >
              <PerformanceAssessmentPage />
            </RequireAccess>
          }
        />

        <Route
          path="/skills/search"
          element={
            <RequireAccess module="employees" permission="employees.skills:read">
              <SkillSearchPage />
            </RequireAccess>
          }
        />
        <Route
          path="/skills"
          element={
            <RequireAccess module="employees" permission="ess.skills:read">
              <MySkillsPage />
            </RequireAccess>
          }
        />

        <Route
          path="/people"
          element={
            <RequireAccess module="employees" permission="employees:read">
              <PeoplePage />
            </RequireAccess>
          }
        />
        <Route
          path="/people/:employeeId"
          element={
            <RequireAccess module="employees" permission="employees:read">
              <PeoplePersonRedirect />
            </RequireAccess>
          }
        />
        <Route
          path="/employees"
          element={
            <RequireAccess module="employees" permission="employees:read">
              <EmployeesPage organizationId={organizationId} />
            </RequireAccess>
          }
        />
        <Route
          path="/jd"
          element={
            <RequireAccess
              module="jd"
              permissions={['jd.requests:read', 'jd.requests:apply']}
              permissionsMode="any"
            >
              <JdListPage />
            </RequireAccess>
          }
        />
        <Route
          path="/jd/new"
          element={
            <RequireAccess module="jd" permission="jd.requests:apply">
              <JdCreatePage />
            </RequireAccess>
          }
        />
        <Route
          path="/jd/:id"
          element={
            <RequireAccess module="jd" permission="jd.requests:read">
              <JdDetailPage />
            </RequireAccess>
          }
        />
        <Route
          path="/document-centre"
          element={
            <RequireAccess
              module="documents"
              permissions={['ess.documents:read', 'documents:read']}
              permissionsMode="any"
            >
              <DocumentCentrePage />
            </RequireAccess>
          }
        />
        {settingsFlatRoutes(organizationId)}
        <Route
          path="/payroll"
          element={
            <RequireAccess module="payroll" permission="payroll:read">
              <ModulePlaceholderPage title="Payroll" />
            </RequireAccess>
          }
        />
        <Route path="*" element={<Navigate to={defaultDashboardPath} replace />} />
      </Route>
    </Routes>
  );
}
