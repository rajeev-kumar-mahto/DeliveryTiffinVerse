import { create } from 'zustand'
import { permissionsForRoles } from '@/mocks/rolesApi'

export interface AuthUser {
  id: string
  name: string
  email: string
  /** Every role the backend granted this user. Never narrowed by the UI. */
  roles: string[]
  /**
   * The role the session is currently acting as. Its permissions (and only
   * those) are what the sidebar, routes and buttons see. Null while a
   * multi-role user has not picked one yet — see /select-role.
   */
  activeRole: string | null
  permissions: string[]
}

interface AuthState {
  user: AuthUser | null
  token: string | null
  setSession: (user: AuthUser, token: string) => void
  setUser: (user: AuthUser) => void
  /** Pick the active role (must be one of the user's roles) and resolve its permissions. */
  selectRole: (roleName: string) => boolean
  logout: () => void
  hasPermission: (permission: string) => boolean
}

const STORAGE_KEY = 'asb_auth'

/** Sessions saved before activeRole existed get it derived: single-role users act as that role. */
function normalizeUser(user: AuthUser): AuthUser {
  if (user.activeRole !== undefined && user.activeRole !== null) return user
  return {
    ...user,
    activeRole: user.roles.length === 1 ? user.roles[0] : null,
  }
}

function loadSession(): { user: AuthUser | null; token: string | null } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { user: null, token: null }
    const parsed = JSON.parse(raw) as { user: AuthUser; token: string }
    return { user: normalizeUser(parsed.user), token: parsed.token }
  } catch {
    return { user: null, token: null }
  }
}

function saveSession(user: AuthUser | null, token: string | null): void {
  try {
    if (user && token) localStorage.setItem(STORAGE_KEY, JSON.stringify({ user, token }))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // storage unavailable; session still applies for this tab
  }
}

const initial = loadSession()

export const useAuthStore = create<AuthState>()((set, get) => ({
  user: initial.user,
  token: initial.token,
  setSession: (user, token) => {
    const normalized = normalizeUser(user)
    saveSession(normalized, token)
    set({ user: normalized, token })
  },
  setUser: (user) => {
    const normalized = normalizeUser(user)
    saveSession(normalized, get().token)
    set({ user: normalized })
  },
  selectRole: (roleName) => {
    const { user } = get()
    if (!user) return false
    const matched = user.roles.find((r) => r.toLowerCase() === roleName.toLowerCase())
    if (!matched) return false
    if (user.activeRole === matched) return false
    const next = { ...user, activeRole: matched, permissions: permissionsForRoles([matched]) }
    saveSession(next, get().token)
    set({ user: next })
    return true
  },
  logout: () => {
    saveSession(null, null)
    set({ user: null, token: null })
  },
  hasPermission: (permission) => get().user?.permissions.includes(permission) ?? false,
}))
