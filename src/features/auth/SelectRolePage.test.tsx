import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuthStore } from '@/lib/store/auth'
import { SelectRolePage } from '@/features/auth/SelectRolePage'

function renderPage(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('SelectRolePage', () => {
  beforeEach(() => {
    localStorage.clear()
    useAuthStore.getState().setSession(
      { id: 'u-31', name: 'Mia Multi', email: 'multi@example.com', roles: ['manager', 'editor'], activeRole: null, permissions: [] },
      'test-token',
    )
  })

  afterEach(() => {
    useAuthStore.getState().logout()
  })

  it('lists the user’s backend roles with descriptions and no permissions', () => {
    renderPage(<SelectRolePage />)
    expect(screen.getByText('Choose your role')).toBeInTheDocument()
    expect(screen.getByText(/Signed in as Mia Multi/)).toBeInTheDocument()
    expect(screen.getByTestId('role-option-manager')).toBeInTheDocument()
    expect(screen.getByTestId('role-option-editor')).toBeInTheDocument()
    expect(screen.getByText('Manages users and products, but cannot change settings or roles.')).toBeInTheDocument()
    expect(screen.getByText('Creates and edits products and content, with read-only access elsewhere.')).toBeInTheDocument()
    // Cards show name + description only — no permission counts or hints.
    expect(screen.queryByText(/permissions/)).not.toBeInTheDocument()
    expect(screen.queryByText(/can edit & manage/)).not.toBeInTheDocument()
    expect(screen.getByTestId('role-continue')).toBeDisabled()
  })

  it('picking Editor activates only the Editor permissions', () => {
    renderPage(<SelectRolePage />)
    fireEvent.click(screen.getByTestId('role-option-editor'))
    fireEvent.click(screen.getByTestId('role-continue'))
    const { user } = useAuthStore.getState()
    expect(user?.roles).toEqual(['manager', 'editor'])
    expect(user?.activeRole).toBe('editor')
    expect(user?.permissions).toContain('products.edit')
    expect(user?.permissions).not.toContain('users.delete')
    expect(user?.permissions).not.toContain('settings.view')
  })

  it('picking Manager activates the Manager permissions', () => {
    renderPage(<SelectRolePage />)
    fireEvent.click(screen.getByTestId('role-option-manager'))
    fireEvent.click(screen.getByTestId('role-continue'))
    const { user } = useAuthStore.getState()
    expect(user?.activeRole).toBe('manager')
    expect(user?.permissions).toContain('users.delete')
    expect(user?.permissions).not.toContain('settings.view')
  })
})
