import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useAuthStore, type AuthUser } from '@/lib/store/auth'
import { mockApi } from '@/mocks/mockApi'

const multiUser: AuthUser = {
  id: 'u-31',
  name: 'Mia Multi',
  email: 'multi@example.com',
  roles: ['manager', 'editor'],
  activeRole: null,
  permissions: [],
}

function seedMulti() {
  localStorage.clear()
  useAuthStore.getState().setSession(multiUser, 'test-token')
}

describe('activeRole / selectRole', () => {
  beforeEach(seedMulti)

  afterEach(() => {
    useAuthStore.getState().logout()
  })

  it('starts with no active role and no permissions for a multi-role user', () => {
    const { user } = useAuthStore.getState()
    expect(user?.roles).toEqual(['manager', 'editor'])
    expect(user?.activeRole).toBeNull()
    expect(user?.permissions).toEqual([])
    expect(useAuthStore.getState().hasPermission('users.view')).toBe(false)
  })

  it('selectRole activates that role and only its permissions', () => {
    expect(useAuthStore.getState().selectRole('Editor')).toBe(true)
    const { user } = useAuthStore.getState()
    expect(user?.roles).toEqual(['manager', 'editor'])
    expect(user?.activeRole).toBe('editor')
    expect(user?.permissions).toContain('products.edit')
    expect(user?.permissions).not.toContain('users.delete')
    expect(user?.permissions).not.toContain('settings.view')
    expect(useAuthStore.getState().hasPermission('products.edit')).toBe(true)
    expect(useAuthStore.getState().hasPermission('settings.view')).toBe(false)
  })

  it('selectRole is case-insensitive and keeps the backend role name', () => {
    expect(useAuthStore.getState().selectRole('manager')).toBe(true)
    const { user } = useAuthStore.getState()
    expect(user?.activeRole).toBe('manager')
    expect(user?.permissions).toContain('users.delete')
  })

  it('selectRole rejects roles the backend did not grant and repeats', () => {
    expect(useAuthStore.getState().selectRole('admin')).toBe(false)
    expect(useAuthStore.getState().user?.activeRole).toBeNull()
    expect(useAuthStore.getState().selectRole('Editor')).toBe(true)
    expect(useAuthStore.getState().selectRole('Editor')).toBe(false)
    expect(useAuthStore.getState().selectRole('Editor')).toBe(false)
  })

  it('derives the active role for single-role sessions saved without one', () => {
    useAuthStore.getState().setSession(
      { id: 'u-2', name: 'Ben Viewer', email: 'viewer@example.com', roles: ['viewer'], activeRole: null, permissions: [] },
      'test-token',
    )
    expect(useAuthStore.getState().user?.activeRole).toBe('viewer')
  })

  it('logout clears the active role', () => {
    useAuthStore.getState().selectRole('Manager')
    useAuthStore.getState().logout()
    expect(useAuthStore.getState().user).toBeNull()
  })
})

describe('mockApi.login role selection', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => useAuthStore.getState().logout())

  it('multi-role login returns no active role and no permissions', async () => {
    const { user } = await mockApi.login('multi@example.com', 'multi123')
    expect(user.roles).toEqual(['manager', 'editor'])
    expect(user.activeRole).toBeNull()
    expect(user.permissions).toEqual([])
  })

  it('single-role login returns that role active with its permissions', async () => {
    const { user } = await mockApi.login('admin@example.com', 'admin123')
    expect(user.activeRole).toBe('admin')
    expect(user.permissions).toContain('settings.view')
    const viewer = await mockApi.login('viewer@example.com', 'viewer123')
    expect(viewer.user.activeRole).toBe('viewer')
    expect(viewer.user.permissions).not.toContain('settings.view')
  })

  it('rejects a wrong password for the multi-role account', async () => {
    await expect(mockApi.login('multi@example.com', 'wrong')).rejects.toThrow('Invalid email or password.')
  })
})
