import { describe, expect, it, beforeEach, afterEach } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { render, screen } from '@testing-library/react'
import { UsersPage } from '@/features/users/UsersPage'
import { useAuthStore } from '@/lib/store/auth'
import { ALL_PERMISSIONS, VIEW_ONLY_PERMISSIONS } from '@/lib/permissions'

const adminUser = {
  id: 'u-admin',
  name: 'Ava Admin',
  email: 'admin@example.com',
  roles: ['Admin'],
  activeRole: 'Admin',
  permissions: ALL_PERMISSIONS,
}

const viewerUser = {
  id: 'u-viewer',
  name: 'Ben Viewer',
  email: 'viewer@example.com',
  roles: ['Viewer'],
  activeRole: 'Viewer',
  permissions: VIEW_ONLY_PERMISSIONS,
}

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/users']}>
        <UsersPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

async function waitForRows() {
  // The table sorts newest-first, so no single name is guaranteed on
  // page 1 — wait for the pagination line instead.
  expect(
    await screen.findByText(/Showing 1–10 of \d+/, {}, { timeout: 10000 }),
  ).toBeInTheDocument()
}

describe('UsersPage button gating by permission', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    useAuthStore.getState().logout()
  })

  it('shows New user and row edit/delete buttons for admin', async () => {
    useAuthStore.getState().setSession(adminUser, 'test-token')
    renderPage()
    expect(
      screen.getByRole('button', { name: /New user/ }),
    ).toBeInTheDocument()
    await waitForRows()
    expect(screen.getAllByRole('button', { name: /^Edit / }).length).toBe(10)
    expect(screen.getAllByRole('button', { name: /^Delete / }).length).toBe(10)
  }, 30000)

  it('hides New user and row edit/delete buttons for viewer', async () => {
    useAuthStore.getState().setSession(viewerUser, 'test-token')
    renderPage()
    expect(
      screen.queryByRole('button', { name: /New user/ }),
    ).not.toBeInTheDocument()
    await waitForRows()
    expect(screen.queryByRole('button', { name: /^Edit / })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Delete / })).not.toBeInTheDocument()
  }, 30000)
})
