import { describe, expect, it, beforeEach, afterEach } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { render, screen } from '@testing-library/react'
import { AppShell } from '@/components/layout/AppShell'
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

function renderShell(path: string) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="*" element={<AppShell />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

function navLink(title: string): HTMLAnchorElement {
  const link = screen.getByRole('link', { name: new RegExp(title) })
  return link as HTMLAnchorElement
}

describe('Sidebar active state', () => {
  beforeEach(() => {
    localStorage.clear()
    useAuthStore.getState().setSession(adminUser, 'test-token')
  })

  afterEach(() => {
    useAuthStore.getState().logout()
  })

  it('highlights Email on /email and nothing else', () => {
    renderShell('/email')
    expect(navLink('Email')).toHaveClass('active')
    expect(navLink('Dashboard')).not.toHaveClass('active')
    expect(navLink('Messages')).not.toHaveClass('active')
    expect(navLink('Users')).not.toHaveClass('active')
  })

  it('highlights Dashboard on /dashboard', () => {
    renderShell('/dashboard')
    expect(navLink('Dashboard')).toHaveClass('active')
    expect(navLink('Email')).not.toHaveClass('active')
  })

  it('highlights Messages on /messages', () => {
    renderShell('/messages')
    expect(navLink('Messages')).toHaveClass('active')
    expect(navLink('Email')).not.toHaveClass('active')
    expect(navLink('Broadcast')).not.toHaveClass('active')
  })

  it('shows the signed-in user with a logout action in the sidebar', () => {
    renderShell('/dashboard')
    expect(screen.getByText('Ava Admin')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Logout' })).toBeInTheDocument()
  })
})

describe('Sidebar permission filtering', () => {
  const viewerUser = {
    id: 'u-viewer',
    name: 'Ben Viewer',
    email: 'viewer@example.com',
    roles: ['Viewer'],
    activeRole: 'Viewer',
    permissions: VIEW_ONLY_PERMISSIONS,
  }

  const fullAdminUser = {
    id: 'u-admin',
    name: 'Ava Admin',
    email: 'admin@example.com',
    roles: ['Admin'],
    activeRole: 'Admin',
    permissions: ALL_PERMISSIONS,
  }

  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    useAuthStore.getState().logout()
  })

  it('hides Settings from a viewer, keeps the view-only sections', () => {
    useAuthStore.getState().setSession(viewerUser, 'test-token')
    renderShell('/dashboard')
    // The viewer role holds every .view permission except settings.view.
    for (const title of ['Dashboard', 'Users', 'Email', 'Roles', 'Broadcast', 'API Keys']) {
      expect(screen.getByRole('link', { name: new RegExp(title) })).toBeInTheDocument()
    }
    expect(screen.queryByRole('link', { name: /Settings/ })).not.toBeInTheDocument()
  })

  it('shows every section for an admin with all permissions', () => {
    useAuthStore.getState().setSession(fullAdminUser, 'test-token')
    renderShell('/dashboard')
    for (const title of ['Dashboard', 'Users', 'Settings', 'Roles', 'Broadcast', 'API Keys', 'Webhooks']) {
      expect(screen.getByRole('link', { name: new RegExp(title) })).toBeInTheDocument()
    }
  })
})
