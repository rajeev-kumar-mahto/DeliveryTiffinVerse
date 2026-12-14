import { describe, expect, it, beforeEach } from 'vitest'
import {
  ALL_PERMISSIONS,
  VIEW_ONLY_PERMISSIONS,
  PERMISSION_CATALOG,
} from '@/lib/permissions'
import { rolesMock, permissionsForRoles } from '@/mocks/rolesApi'

describe('permission catalog', () => {
  it('has no duplicate permission ids', () => {
    const ids = PERMISSION_CATALOG.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('lists every permission in ALL_PERMISSIONS exactly once', () => {
    expect([...ALL_PERMISSIONS].sort()).toEqual(
      PERMISSION_CATALOG.map((p) => p.id).sort(),
    )
  })

  it('keeps every view permission in the View group', () => {
    for (const id of VIEW_ONLY_PERMISSIONS) {
      expect(PERMISSION_CATALOG.find((p) => p.id === id)?.group).toBe('View')
    }
  })
})

describe('permissionsForRoles', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('resolves Admin to every permission', () => {
    expect(new Set(permissionsForRoles(['Admin']))).toEqual(
      new Set(ALL_PERMISSIONS),
    )
  })

  it('resolves Viewer to view-only permissions (no settings, no writes)', () => {
    const perms = permissionsForRoles(['Viewer'])
    expect(new Set(perms)).toEqual(new Set(VIEW_ONLY_PERMISSIONS))
    expect(perms).not.toContain('settings.view')
    expect(perms).not.toContain('users.create')
    expect(perms).not.toContain('users.edit')
    expect(perms).not.toContain('users.delete')
    expect(perms).not.toContain('email.manage')
    expect(perms).not.toContain('roles.manage')
  })

  it('resolves Manager to views plus user/product writes and broadcast, but no settings or roles', () => {
    const perms = permissionsForRoles(['Manager'])
    expect(perms).toContain('users.create')
    expect(perms).toContain('products.delete')
    expect(perms).toContain('broadcast.send')
    expect(perms).not.toContain('settings.view')
    expect(perms).not.toContain('roles.manage')
    expect(perms).not.toContain('api-keys.manage')
  })

  it('unions permissions across several roles', () => {
    const perms = permissionsForRoles(['Viewer', 'Editor'])
    expect(perms).toContain('products.create')
    expect(perms).toContain('dashboard.view')
    expect(perms).not.toContain('settings.view')
  })

  it('returns nothing for unknown roles or an empty list', () => {
    expect(permissionsForRoles([])).toEqual([])
    expect(permissionsForRoles(['Nobody'])).toEqual([])
  })

  it('picks up an edited role on the next resolve (the RBAC demo flow)', () => {
    const viewer = rolesMock.list().find((r) => r.name === 'Viewer')!
    rolesMock.update(viewer.id, {
      name: viewer.name,
      description: viewer.description,
      permissions: [...viewer.permissions, 'users.create'],
    })
    expect(permissionsForRoles(['Viewer'])).toContain('users.create')
  })
})
