import { describe, expect, it, beforeEach, afterEach } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { BroadcastPage } from '@/features/broadcast/BroadcastPage'
import { BroadcastAlertHost } from '@/features/broadcast/BroadcastAlertHost'
import { broadcastMock } from '@/mocks/broadcastApi'
import { useAuthStore } from '@/lib/store/auth'
import { useBroadcastAlertStore } from '@/lib/store/broadcastAlert'
import { ALL_PERMISSIONS } from '@/lib/permissions'

const adminUser = {
  id: 'u-1',
  name: 'Ava Admin',
  email: 'admin@example.com',
  roles: ['Admin'],
  activeRole: 'Admin',
  permissions: ALL_PERMISSIONS,
}

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/broadcast']}>
        <BroadcastPage />
        <BroadcastAlertHost />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('BroadcastPage full-screen display option', () => {
  beforeEach(() => {
    localStorage.clear()
    useAuthStore.getState().setSession(adminUser, 'test-token')
  })

  afterEach(() => {
    useAuthStore.getState().logout()
    useBroadcastAlertStore.getState().clearManual()
  })

  it('saves the chosen Display as option on the broadcast record', async () => {
    renderPage()
    await screen.findByText('June maintenance window', {}, { timeout: 10000 })
    fireEvent.change(
      screen.getByPlaceholderText('e.g. Scheduled maintenance on Friday'),
      { target: { value: 'Unit test alert' } },
    )
    fireEvent.click(
      screen.getByRole('button', { name: /^Full-screen alert$/ }),
    )
    fireEvent.click(screen.getByRole('button', { name: /Send broadcast/ }))
    await waitFor(
      async () => {
        const rows = await broadcastMock.list()
        expect(
          rows.some(
            (b) => b.title === 'Unit test alert' && b.display === 'fullscreen',
          ),
        ).toBe(true)
      },
      { timeout: 10000 },
    )
  }, 30000)

  it('preview opens the full-screen alert exactly as recipients see it', async () => {
    renderPage()
    await screen.findByText('June maintenance window', {}, { timeout: 10000 })
    fireEvent.change(
      screen.getByPlaceholderText('e.g. Scheduled maintenance on Friday'),
      { target: { value: 'Preview me' } },
    )
    fireEvent.click(
      screen.getByRole('button', { name: /^Full-screen alert$/ }),
    )
    fireEvent.click(
      screen.getByRole('button', { name: 'Preview full-screen alert' }),
    )
    expect(await screen.findByRole('alertdialog')).toHaveTextContent(
      'Preview me',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Got it' }))
    await waitFor(() =>
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
    )
  }, 30000)

  it('"Show now" appears only on full-screen rows and re-opens the alert', async () => {
    renderPage()
    await screen.findByText('June maintenance window', {}, { timeout: 10000 })
    expect(
      screen.getByRole('button', { name: 'Show New pricing is live now' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', {
        name: 'Show June maintenance window now',
      }),
    ).not.toBeInTheDocument()
    fireEvent.click(
      screen.getByRole('button', { name: 'Show New pricing is live now' }),
    )
    expect(await screen.findByRole('alertdialog')).toHaveTextContent(
      'New pricing is live',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Got it' }))
    await waitFor(() =>
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
    )
  }, 30000)
})
