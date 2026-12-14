import { logAudit } from '@/lib/audit'
import {
  ALL_PERMISSIONS,
  VIEW_ONLY_PERMISSIONS,
  type PermissionDef,
} from '@/lib/permissions'

export const ROLE_PERMISSIONS: readonly string[] = ALL_PERMISSIONS

export type RolePermission = string

export { type PermissionDef }

export interface Role {
  id: string
  name: string
  description: string
  userCount: number
  permissions: RolePermission[]
}

const STORAGE_KEY = 'asb_roles_v1'

const seed: Role[] = [
  {
    id: 'r-admin',
    name: 'Admin',
    description:
      'Full access to every module, including settings and user management.',
    userCount: 2,
    permissions: [...ALL_PERMISSIONS],
  },
  {
    id: 'r-manager',
    name: 'Manager',
    description:
      'Manages users and products, but cannot change settings or roles.',
    userCount: 3,
    permissions: [
      ...VIEW_ONLY_PERMISSIONS,
      'users.create',
      'users.edit',
      'users.delete',
      'products.create',
      'products.edit',
      'products.delete',
      'email.manage',
      'files.manage',
      'broadcast.send',
      'tasks.manage',
      'setup.view',
    ],
  },
  {
    id: 'r-editor',
    name: 'Editor',
    description:
      'Creates and edits products and content, with read-only access elsewhere.',
    userCount: 4,
    permissions: [
      'dashboard.view',
      'users.view',
      'products.view',
      'products.create',
      'products.edit',
      'products.delete',
      'email.view',
      'email.manage',
      'messages.view',
      'files.view',
      'files.manage',
      'reports.view',
      'tasks.view',
      'tasks.manage',
      'exports.view',
      'form-builder.view',
      'components.view',
      'help.view',
      'profile.view',
    ],
  },
  {
    id: 'r-viewer',
    name: 'Viewer',
    description: 'Read-only access to everything except settings.',
    userCount: 6,
    permissions: [...VIEW_ONLY_PERMISSIONS],
  },
]

function load(): Role[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as Role[]
  } catch {
    // fall through to seed
  }
  return seed
}

function save(rows: Role[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rows))
  } catch {
    // ignore
  }
}

/**
 * Resolve the effective permissions for a set of role names (case
 * insensitive, matched against the stored role definitions). The mock
 * login uses this, so editing a role on the Roles page changes what the
 * next login can see and do — no hardcoded permission list.
 */
export function permissionsForRoles(roleNames: string[]): string[] {
  const wanted = new Set(roleNames.map((r) => r.toLowerCase()))
  const found = load().filter((role) => wanted.has(role.name.toLowerCase()))
  const merged = new Set<string>()
  for (const role of found) {
    for (const permission of role.permissions) merged.add(permission)
  }
  return [...merged]
}

export interface RoleInput {
  name: string
  description: string
  permissions: RolePermission[]
}

export const rolesMock = {
  list(): Role[] {
    return load()
  },
  create(input: RoleInput): Role[] {
    const role: Role = {
      id: `r-${Date.now()}`,
      userCount: 0,
      ...input,
    }
    const next = [role, ...load()]
    save(next)
    logAudit('Create', `Role — ${input.name}`)
    return next
  },
  update(id: string, patch: RoleInput): Role[] {
    const next = load().map((role) =>
      role.id === id ? { ...role, ...patch } : role,
    )
    save(next)
    logAudit('Update', `Role — ${patch.name}`)
    return next
  },
}
