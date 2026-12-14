import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { ErrorBoundary } from '@/components/layout/ErrorBoundary'
import { ProtectedRoute, RedirectIfAuthed, RequirePermission, RequireRoleSelection } from '@/components/layout/ProtectedRoute'
import { PageSkeleton, RouteProgressBar } from '@/components/ui/ProgressBar'
import { appConfig } from '@/config/app'

const LoginPage = lazy(() => import('@/features/auth/LoginPage').then((m) => ({ default: m.LoginPage })))
const RegisterPage = lazy(() => import('@/features/auth/RegisterPage').then((m) => ({ default: m.RegisterPage })))
const ForgotPasswordPage = lazy(() => import('@/features/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })))
const ResetPasswordPage = lazy(() => import('@/features/auth/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })))
const VerifyOtpPage = lazy(() => import('@/features/auth/VerifyOtpPage').then((m) => ({ default: m.VerifyOtpPage })))
const TwoFactorPage = lazy(() => import('@/features/auth/TwoFactorPage').then((m) => ({ default: m.TwoFactorPage })))
const SelectRolePage = lazy(() => import('@/features/auth/SelectRolePage').then((m) => ({ default: m.SelectRolePage })))
const PrivacyPage = lazy(() => import('@/features/misc/PrivacyPage').then((m) => ({ default: m.PrivacyPage })))
const TermsPage = lazy(() => import('@/features/misc/TermsPage').then((m) => ({ default: m.TermsPage })))
const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })))
const UsersPage = lazy(() => import('@/features/users/UsersPage').then((m) => ({ default: m.UsersPage })))
const ProductsPage = lazy(() => import('@/features/products/ProductsPage').then((m) => ({ default: m.ProductsPage })))
const ProfilePage = lazy(() => import('@/features/auth/ProfilePage').then((m) => ({ default: m.ProfilePage })))
const SettingsPage = lazy(() => import('@/features/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })))
const ComponentsPage = lazy(() => import('@/features/components/ComponentsPage').then((m) => ({ default: m.ComponentsPage })))
const EmailPage = lazy(() => import('@/features/email/EmailPage').then((m) => ({ default: m.EmailPage })))
const FilesPage = lazy(() => import('@/features/files/FilesPage').then((m) => ({ default: m.FilesPage })))
const MessagesPage = lazy(() => import('@/features/messages/MessagesPage').then((m) => ({ default: m.MessagesPage })))
const RolesPage = lazy(() => import('@/features/roles/RolesPage').then((m) => ({ default: m.RolesPage })))
const AuditLogPage = lazy(() => import('@/features/audit/AuditLogPage').then((m) => ({ default: m.AuditLogPage })))
const SessionsPage = lazy(() => import('@/features/sessions/SessionsPage').then((m) => ({ default: m.SessionsPage })))
const NotificationsPage = lazy(() => import('@/features/notifications/NotificationsPage').then((m) => ({ default: m.NotificationsPage })))
const BroadcastPage = lazy(() => import('@/features/broadcast/BroadcastPage').then((m) => ({ default: m.BroadcastPage })))
const ApiKeysPage = lazy(() => import('@/features/api-keys/ApiKeysPage').then((m) => ({ default: m.ApiKeysPage })))
const WebhooksPage = lazy(() => import('@/features/webhooks/WebhooksPage').then((m) => ({ default: m.WebhooksPage })))
const ReportsPage = lazy(() => import('@/features/reports/ReportsPage').then((m) => ({ default: m.ReportsPage })))
const HelpPage = lazy(() => import('@/features/help/HelpPage').then((m) => ({ default: m.HelpPage })))
const TasksPage = lazy(() => import('@/features/tasks/TasksPage').then((m) => ({ default: m.TasksPage })))
const ExportsPage = lazy(() => import('@/features/exports/ExportsPage').then((m) => ({ default: m.ExportsPage })))
const SetupPage = lazy(() => import('@/features/setup/SetupPage').then((m) => ({ default: m.SetupPage })))
const FormBuilderPage = lazy(() => import('@/features/form-builder/FormBuilderPage').then((m) => ({ default: m.FormBuilderPage })))
const AuthSimplePage = lazy(() => import('@/features/auth/AuthSimplePage').then((m) => ({ default: m.AuthSimplePage })))
const AuthSplitPage = lazy(() => import('@/features/auth/AuthSplitPage').then((m) => ({ default: m.AuthSplitPage })))
const AuthCoverPage = lazy(() => import('@/features/auth/AuthCoverPage').then((m) => ({ default: m.AuthCoverPage })))
const AuthSocialPage = lazy(() => import('@/features/auth/AuthSocialPage').then((m) => ({ default: m.AuthSocialPage })))
const AuthImagePage = lazy(() => import('@/features/auth/AuthImagePage').then((m) => ({ default: m.AuthImagePage })))
const AuthIllustrationPage = lazy(() => import('@/features/auth/AuthIllustrationPage').then((m) => ({ default: m.AuthIllustrationPage })))
const AuthAnimatedPage = lazy(() => import('@/features/auth/AuthAnimatedPage').then((m) => ({ default: m.AuthAnimatedPage })))
const AuthGovPage = lazy(() => import('@/features/auth/AuthGovPage').then((m) => ({ default: m.AuthGovPage })))
const StarterPage = lazy(() => import('@/features/misc/StarterPage').then((m) => ({ default: m.StarterPage })))
const Error500Page = lazy(() => import('@/features/misc/Error500Page').then((m) => ({ default: m.Error500Page })))
const ComingSoonPage = lazy(() => import('@/features/misc/ComingSoonPage').then((m) => ({ default: m.ComingSoonPage })))
const NotFoundPage = lazy(() => import('@/features/not-found/NotFoundPage').then((m) => ({ default: m.NotFoundPage })))

export default function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<><RouteProgressBar /><div className="container py-5"><div className="d-flex align-items-center gap-2 mb-3" role="status"><span className="spinner-border spinner-border-sm" aria-hidden="true" /><span>Loading…</span></div><PageSkeleton /></div></>}>
        <Routes>
          <Route path="/login" element={<RedirectIfAuthed><LoginPage /></RedirectIfAuthed>} />
          <Route path="/login-simple" element={<RedirectIfAuthed><AuthSimplePage /></RedirectIfAuthed>} />
          <Route path="/login-split" element={<RedirectIfAuthed><AuthSplitPage /></RedirectIfAuthed>} />
          <Route path="/login-cover" element={<RedirectIfAuthed><AuthCoverPage /></RedirectIfAuthed>} />
          <Route path="/login-social" element={<RedirectIfAuthed><AuthSocialPage /></RedirectIfAuthed>} />
          <Route path="/login-image" element={<RedirectIfAuthed><AuthImagePage /></RedirectIfAuthed>} />
          <Route path="/login-illustration" element={<RedirectIfAuthed><AuthIllustrationPage /></RedirectIfAuthed>} />
          <Route path="/login-animated" element={<RedirectIfAuthed><AuthAnimatedPage /></RedirectIfAuthed>} />
          <Route path="/login-gov" element={<RedirectIfAuthed><AuthGovPage /></RedirectIfAuthed>} />
          <Route path="/register" element={<RedirectIfAuthed><RegisterPage /></RedirectIfAuthed>} />
          <Route path="/forgot-password" element={<RedirectIfAuthed><ForgotPasswordPage /></RedirectIfAuthed>} />
          <Route path="/reset-password" element={<RedirectIfAuthed><ResetPasswordPage /></RedirectIfAuthed>} />
          <Route path="/verify-otp" element={<RedirectIfAuthed><VerifyOtpPage /></RedirectIfAuthed>} />
          <Route path="/2fa" element={<RedirectIfAuthed><TwoFactorPage /></RedirectIfAuthed>} />
          <Route path="/select-role" element={<RequireRoleSelection><SelectRolePage /></RequireRoleSelection>} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/starter" element={<StarterPage />} />
          <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<RequirePermission permission="dashboard.view"><DashboardPage /></RequirePermission>} />
            <Route path="/users" element={<RequirePermission permission="users.view"><UsersPage /></RequirePermission>} />
            {appConfig.features.products && <Route path="/products" element={<RequirePermission permission="products.view"><ProductsPage /></RequirePermission>} />}
            <Route path="/profile" element={<RequirePermission permission="profile.view"><ProfilePage /></RequirePermission>} />
            <Route path="/settings" element={<RequirePermission permission="settings.view"><SettingsPage /></RequirePermission>} />
            {appConfig.features.componentsDemo && <Route path="/components" element={<RequirePermission permission="components.view"><ComponentsPage /></RequirePermission>} />}
            <Route path="/form-builder" element={<RequirePermission permission="form-builder.view"><FormBuilderPage /></RequirePermission>} />
            <Route path="/setup" element={<RequirePermission permission="setup.view"><SetupPage /></RequirePermission>} />
            <Route path="/email" element={<RequirePermission permission="email.view"><EmailPage /></RequirePermission>} />
            <Route path="/files" element={<RequirePermission permission="files.view"><FilesPage /></RequirePermission>} />
            <Route path="/messages" element={<RequirePermission permission="messages.view"><MessagesPage /></RequirePermission>} />
            <Route path="/roles" element={<RequirePermission permission="roles.view"><RolesPage /></RequirePermission>} />
            <Route path="/audit-log" element={<RequirePermission permission="audit-log.view"><AuditLogPage /></RequirePermission>} />
            <Route path="/sessions" element={<RequirePermission permission="sessions.view"><SessionsPage /></RequirePermission>} />
            <Route path="/notifications" element={<RequirePermission permission="notifications.view"><NotificationsPage /></RequirePermission>} />
            {appConfig.features.broadcast && <Route path="/broadcast" element={<RequirePermission permission="broadcast.view"><BroadcastPage /></RequirePermission>} />}
            {appConfig.features.apiKeys && <Route path="/api-keys" element={<RequirePermission permission="api-keys.view"><ApiKeysPage /></RequirePermission>} />}
            {appConfig.features.webhooks && <Route path="/webhooks" element={<RequirePermission permission="webhooks.view"><WebhooksPage /></RequirePermission>} />}
            {appConfig.features.reports && <Route path="/reports" element={<RequirePermission permission="reports.view"><ReportsPage /></RequirePermission>} />}
            <Route path="/tasks" element={<RequirePermission permission="tasks.view"><TasksPage /></RequirePermission>} />
            <Route path="/exports" element={<RequirePermission permission="exports.view"><ExportsPage /></RequirePermission>} />
            {appConfig.features.help && <Route path="/help" element={<RequirePermission permission="help.view"><HelpPage /></RequirePermission>} />}
            <Route path="/500" element={<Error500Page />} />
            <Route path="/coming-soon" element={<ComingSoonPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}
