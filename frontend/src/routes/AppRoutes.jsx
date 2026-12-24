import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicLayout } from '../components/layout/PublicLayout.jsx';
import { DashboardLayout } from '../components/layout/DashboardLayout.jsx';
import { AIChatWidget } from '../components/ai/AIChatWidget.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { ProtectedRoute } from './ProtectedRoute.jsx';
import { RoleBasedRoute } from './RoleBasedRoute.jsx';
import { ROLES } from '../constants/roles.js';
import { ROUTE_PATHS } from './routePaths.js';

const LandingPage = lazy(() => import('../pages/public/LandingPage.jsx'));
const NotFoundPage = lazy(() => import('../pages/public/NotFoundPage.jsx'));
const UnauthorizedPage = lazy(() => import('../pages/public/UnauthorizedPage.jsx'));

const LoginPage = lazy(() => import('../pages/auth/LoginPage.jsx'));
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage.jsx'));
const ForgotPasswordPage = lazy(() => import('../pages/auth/ForgotPasswordPage.jsx'));
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage.jsx'));

const CitizenOverviewPage = lazy(() => import('../pages/citizen/CitizenOverviewPage.jsx'));
const ReportIssuePage = lazy(() => import('../pages/citizen/ReportIssuePage.jsx'));
const MyReportsPage = lazy(() => import('../pages/citizen/MyReportsPage.jsx'));
const ReportDetailPage = lazy(() => import('../pages/citizen/ReportDetailPage.jsx'));
const NearbyIssuesPage = lazy(() => import('../pages/citizen/NearbyIssuesPage.jsx'));
const CitizenAssistantPage = lazy(() => import('../pages/citizen/CitizenAssistantPage.jsx'));
const CitizenNotificationsPage = lazy(() => import('../pages/citizen/CitizenNotificationsPage.jsx'));
const CitizenProfilePage = lazy(() => import('../pages/citizen/CitizenProfilePage.jsx'));
const CitizenSettingsPage = lazy(() => import('../pages/citizen/CitizenSettingsPage.jsx'));

const AuthorityOverviewPage = lazy(() => import('../pages/authority/AuthorityOverviewPage.jsx'));
const IncidentManagementPage = lazy(() => import('../pages/authority/IncidentManagementPage.jsx'));
const IncidentDetailPage = lazy(() => import('../pages/authority/IncidentDetailPage.jsx'));
const MapIntelligencePage = lazy(() => import('../pages/authority/MapIntelligencePage.jsx'));
const PriorityQueuePage = lazy(() => import('../pages/authority/PriorityQueuePage.jsx'));
const AnalyticsPage = lazy(() => import('../pages/authority/AnalyticsPage.jsx'));
const AIDetectionPage = lazy(() => import('../pages/authority/AIDetectionPage.jsx'));
const DepartmentManagementPage = lazy(() => import('../pages/authority/DepartmentManagementPage.jsx'));
const AuthorityAssistantPage = lazy(() => import('../pages/authority/AuthorityAssistantPage.jsx'));
const AuthorityNotificationsPage = lazy(() => import('../pages/authority/AuthorityNotificationsPage.jsx'));
const AuthorityProfilePage = lazy(() => import('../pages/authority/AuthorityProfilePage.jsx'));
const AuthoritySettingsPage = lazy(() => import('../pages/authority/AuthoritySettingsPage.jsx'));

function CitizenShell() {
  return (
    <ProtectedRoute>
      <RoleBasedRoute allowedRoles={[ROLES.CITIZEN]}>
        <DashboardLayout role={ROLES.CITIZEN} />
        <AIChatWidget role={ROLES.CITIZEN} />
      </RoleBasedRoute>
    </ProtectedRoute>
  );
}

function AuthorityShell() {
  return (
    <ProtectedRoute>
      <RoleBasedRoute allowedRoles={[ROLES.AUTHORITY]}>
        <DashboardLayout role={ROLES.AUTHORITY} />
        <AIChatWidget role={ROLES.AUTHORITY} />
      </RoleBasedRoute>
    </ProtectedRoute>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<LoadingSpinner fullScreen label="Loading CivicLens..." />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path={ROUTE_PATHS.HOME} element={<LandingPage />} />
          <Route path={ROUTE_PATHS.UNAUTHORIZED} element={<UnauthorizedPage />} />
        </Route>

        <Route path={ROUTE_PATHS.LOGIN} element={<LoginPage />} />
        <Route path={ROUTE_PATHS.REGISTER} element={<RegisterPage />} />
        <Route path={ROUTE_PATHS.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
        <Route path={ROUTE_PATHS.RESET_PASSWORD} element={<ResetPasswordPage />} />

        <Route element={<CitizenShell />}>
          <Route path="/citizen" element={<Navigate to={ROUTE_PATHS.CITIZEN.OVERVIEW} replace />} />
          <Route path={ROUTE_PATHS.CITIZEN.OVERVIEW} element={<CitizenOverviewPage />} />
          <Route path={ROUTE_PATHS.CITIZEN.REPORT} element={<ReportIssuePage />} />
          <Route path={ROUTE_PATHS.CITIZEN.REPORTS} element={<MyReportsPage />} />
          <Route path={ROUTE_PATHS.CITIZEN.REPORT_DETAIL} element={<ReportDetailPage />} />
          <Route path={ROUTE_PATHS.CITIZEN.NEARBY} element={<NearbyIssuesPage />} />
          <Route path={ROUTE_PATHS.CITIZEN.ASSISTANT} element={<CitizenAssistantPage />} />
          <Route path={ROUTE_PATHS.CITIZEN.NOTIFICATIONS} element={<CitizenNotificationsPage />} />
          <Route path={ROUTE_PATHS.CITIZEN.PROFILE} element={<CitizenProfilePage />} />
          <Route path={ROUTE_PATHS.CITIZEN.SETTINGS} element={<CitizenSettingsPage />} />
        </Route>

        <Route element={<AuthorityShell />}>
          <Route path="/authority" element={<Navigate to={ROUTE_PATHS.AUTHORITY.OVERVIEW} replace />} />
          <Route path={ROUTE_PATHS.AUTHORITY.OVERVIEW} element={<AuthorityOverviewPage />} />
          <Route path={ROUTE_PATHS.AUTHORITY.INCIDENTS} element={<IncidentManagementPage />} />
          <Route path={ROUTE_PATHS.AUTHORITY.INCIDENT_DETAIL} element={<IncidentDetailPage />} />
          <Route path={ROUTE_PATHS.AUTHORITY.MAP} element={<MapIntelligencePage />} />
          <Route path={ROUTE_PATHS.AUTHORITY.AI_DETECTION} element={<AIDetectionPage />} />
          <Route path={ROUTE_PATHS.AUTHORITY.PRIORITY_QUEUE} element={<PriorityQueuePage />} />
          <Route path={ROUTE_PATHS.AUTHORITY.ANALYTICS} element={<AnalyticsPage />} />
          <Route path={ROUTE_PATHS.AUTHORITY.DEPARTMENTS} element={<DepartmentManagementPage />} />
          <Route path={ROUTE_PATHS.AUTHORITY.ASSISTANT} element={<AuthorityAssistantPage />} />
          <Route path={ROUTE_PATHS.AUTHORITY.NOTIFICATIONS} element={<AuthorityNotificationsPage />} />
          <Route path={ROUTE_PATHS.AUTHORITY.PROFILE} element={<AuthorityProfilePage />} />
          <Route path={ROUTE_PATHS.AUTHORITY.SETTINGS} element={<AuthoritySettingsPage />} />
        </Route>

        <Route element={<PublicLayout />}>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;