import { describe, expect, it, beforeEach, afterEach } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { EmailPage } from '@/features/email/EmailPage'
import { useAuthStore } from '@/lib/store/auth'
import { ALL_PERMISSIONS } from '@/lib/permissions'

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <EmailPage />
    </QueryClientProvider>,
  )
}

async function openReplyComposer() {
  renderPage()
  expect(
    await screen.findByText('Welcome to the starter', {}, { timeout: 5000 }),
  ).toBeInTheDocument()
  fireEvent.click(
    screen.getByRole('button', { name: /Welcome to the starter/ }),
  )
  const replies = await screen.findAllByRole('button', { name: 'Reply' })
  fireEvent.click(replies[replies.length - 1]!)
  // The reply prefills "To" with the sender's display name, which is not
  // a valid address — replace it so the send passes validation.
  const to = screen.getByPlaceholderText(
    'name@example.com, other@example.com',
  )
  fireEvent.change(to, { target: { value: 'ava@example.com' } })
  fireEvent.click(screen.getByRole('button', { name: 'Send' }))
  expect(
    await screen.findByText(/you can undo for 5s\./, {}, { timeout: 5000 }),
  ).toBeInTheDocument()
}

describe('EmailPage undo-send', () => {
  beforeEach(() => {
    localStorage.clear()
    // The page gates Compose/Reply/Send behind email.manage, so the
    // undo-send flow needs a signed-in admin session.
    useAuthStore.getState().setSession(
      {
        id: 'u-admin',
        name: 'Ava Admin',
        email: 'admin@example.com',
        roles: ['Admin'],
        activeRole: 'Admin',
        permissions: ALL_PERMISSIONS,
      },
      'test-token',
    )
  })

  afterEach(() => {
    useAuthStore.getState().logout()
  })

  it('shows an undo banner after sending and restores the draft on Undo', async () => {
    await openReplyComposer()
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    // The banner goes away immediately; the sent mail is removed and a
    // draft with the same subject appears.
    await waitFor(() =>
      expect(screen.queryByText(/you can undo for/)).not.toBeInTheDocument(),
    )
    const rail = screen.getByLabelText('Mail folders')
    fireEvent.click(within(rail).getByRole('button', { name: /Drafts/ }))
    expect(
      await screen.findByText('Re: Welcome to the starter', {}, { timeout: 5000 }),
    ).toBeInTheDocument()
    fireEvent.click(within(rail).getByRole('button', { name: /Sent/ }))
    await waitFor(() =>
      expect(
        screen.queryByText('Re: Welcome to the starter'),
      ).not.toBeInTheDocument(),
    )
  }, 30000)

  it('counts the undo window down and lets the send stand when it expires', async () => {
    await openReplyComposer()
    expect(
      await screen.findByText(/you can undo for 4s\./, {}, { timeout: 5000 }),
    ).toBeInTheDocument()
    await waitFor(
      () =>
        expect(screen.queryByText(/you can undo for/)).not.toBeInTheDocument(),
      { timeout: 8000 },
    )
    // The send stood: the mail is in Sent.
    const rail = screen.getByLabelText('Mail folders')
    fireEvent.click(within(rail).getByRole('button', { name: /Sent/ }))
    expect(
      await screen.findByText('Re: Welcome to the starter', {}, { timeout: 5000 }),
    ).toBeInTheDocument()
  }, 30000)
})
