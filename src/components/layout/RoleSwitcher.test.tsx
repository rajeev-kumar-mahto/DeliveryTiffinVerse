import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import {
  RoleSwitcherMenu,
  switchRole,
} from '@/components/layout/RoleSwitcher'
import { useAuthStore } from '@/lib/store/auth'
import { readAudit } from '@/lib/audit'
import { VIEW_ONLY_PERMISSIONS } from '@/lib/permissions'

const adminUser = {
  id: 'u-admin',
  name: 'Ava Admin',
  email: 'admin@example.com',
  roles: ['Admin'],
  activeRole: 'Admin',
  permissions: ['dashboard.view', 'users.view', 'settings.view'],
}

function seedAdminSession() {
  localStorage.clear()
  useAuthStore.getState().setSession(adminUser, 'test-token')
}

describe('switchRole', () => {
  beforeEach(seedAdminSession)

  afterEach(() => {
    useAuthStore.getState().logout()
  })

  it('swaps the active role + permissions and keeps the token, identity and granted roles', () => {
    expect(switchRole('Viewer')).toBe(true)
    const { user, token } = useAuthStore.getState()
    expect(user?.roles).toEqual(['Admin'])
    expect(user?.activeRole).toBe('Viewer')
    expect([...(user?.permissions ?? [])].sort()).toEqual(
      [...VIEW_ONLY_PERMISSIONS].sort(),
    )
    expect(user?.permissions).not.toContain('settings.view')
    expect(user?.id).toBe('u-admin')
    expect(user?.name).toBe('Ava Admin')
    expect(user?.email).toBe('admin@example.com')
    expect(token).toBe('test-token')
  })

  it('gives Editor its stored permissions, not the admin set', () => {
    expect(switchRole('Editor')).toBe(true)
    const { user } = useAuthStore.getState()
    expect(user?.roles).toEqual(['Admin'])
    expect(user?.activeRole).toBe('Editor')
    expect(user?.permissions).toContain('products.edit')
    expect(user?.permissions).not.toContain('settings.view')
    expect(user?.permissions).not.toContain('users.delete')
  })

  it('logs an audit entry naming the new role and the actor', () => {
    switchRole('Manager')
    const entry = readAudit().find(
      (e) => e.action === 'Update' && e.entity === 'Role switched to Manager',
    )
    expect(entry).toBeDefined()
    expect(entry?.actor).toBe('Ava Admin')
  })

  it('is a no-op for the current role and without a session', () => {
    expect(switchRole('Admin')).toBe(false)
    expect(useAuthStore.getState().user?.roles).toEqual(['Admin'])
    expect(useAuthStore.getState().user?.activeRole).toBe('Admin')
    expect(
      readAudit().some((e) => e.entity.startsWith('Role switched')),
    ).toBe(false)

    useAuthStore.getState().logout()
    expect(switchRole('Viewer')).toBe(false)
    expect(useAuthStore.getState().user).toBeNull()
  })
})

describe('RoleSwitcherMenu', () => {
  beforeEach(seedAdminSession)

  afterEach(() => {
    useAuthStore.getState().logout()
  })

  it('lists all roles with a check on the active one', () => {
    render(
      <ul>
        <RoleSwitcherMenu />
      </ul>,
    )
    for (const name of ['Admin', 'Manager', 'Editor', 'Viewer']) {
      expect(screen.getByRole('button', { name: new RegExp(name) })).toBeInTheDocument()
    }
    expect(screen.getByText('Current')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /Admin/ }),
    ).toBeDisabled()
    expect(
      screen.getByRole('button', { name: /Viewer/ }),
    ).not.toBeDisabled()
  })

  it('clicking Viewer switches the session and notifies the parent', () => {
    const onAfterSwitch = vi.fn()
    render(
      <ul>
        <RoleSwitcherMenu onAfterSwitch={onAfterSwitch} />
      </ul>,
    )
    fireEvent.click(screen.getByRole('button', { name: /Viewer/ }))
    expect(useAuthStore.getState().user?.roles).toEqual(['Admin'])
    expect(useAuthStore.getState().user?.activeRole).toBe('Viewer')
    expect(
      useAuthStore.getState().user?.permissions,
    ).not.toContain('settings.view')
    expect(onAfterSwitch).toHaveBeenCalledTimes(1)
  })
})

