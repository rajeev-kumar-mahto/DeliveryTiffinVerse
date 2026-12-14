import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuthStore } from '@/lib/store/auth'

/** A user with several roles and no active role yet has not finished signing in. */
export function needsRoleSelection(user: { roles: string[]; activeRole: string | null } | null): boolean {
  return Boolean(user && user.roles.length > 1 && !user.activeRole)
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const user = useAuthStore((state) => state.user)
  const location = useLocation()
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  if (needsRoleSelection(user)) return <Navigate to="/select-role" replace />
  return <>{children}</>
}

/**
 * Guard for /select-role: only reachable right after login, while the
 * session has no active role. Anyone else goes to the dashboard.
 */
export function RequireRoleSelection({ children }: { children: ReactNode }) {
  const user = useAuthStore((state) => state.user)
  if (!user) return <Navigate to="/login" replace />
  if (!needsRoleSelection(user)) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

export function RequirePermission({ permission, children }: { permission: string; children: ReactNode }) {
  const hasPermission = useAuthStore((state) => state.hasPermission)
  if (!hasPermission(permission)) {
    return (
      <div className="alert alert-warning" role="alert">
        <h4 className="alert-heading">Not allowed</h4>
        <p className="mb-0">Your account does not have the “{permission}” permission.</p>
      </div>
    )
  }
  return <>{children}</>
}

export function RedirectIfAuthed({ children }: { children: ReactNode }) {
  const user = useAuthStore((state) => state.user)
  if (user && needsRoleSelection(user)) return <Navigate to="/select-role" replace />
  if (user) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}
