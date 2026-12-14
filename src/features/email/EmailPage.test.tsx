import { describe, expect, it, beforeEach } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { EmailPage } from '@/features/email/EmailPage'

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

function folderRail() {
  return screen.getByLabelText('Mail folders')
}

describe('EmailPage folder counts', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('shows the total count on every folder, not just Inbox', async () => {
    renderPage()
    // Wait for the inbox list to load, which means every folder query
    // has resolved too.
    expect(
      await screen.findByText('Welcome to the starter', {}, { timeout: 5000 }),
    ).toBeInTheDocument()
    const rail = folderRail()
    const buttons = within(rail).getAllByRole('button')
    const counts = new Map(
      buttons.map((button) => [
        button.textContent?.replace(/[0-9]+$/, '').trim(),
        button.textContent,
      ]),
    )
    expect(counts.get('Inbox')).toContain('16')
    expect(counts.get('Starred')).toContain('2')
    expect(counts.get('Sent')).toContain('5')
    expect(counts.get('Drafts')).toContain('2')
    expect(counts.get('Snoozed')).toContain('1')
    expect(counts.get('Archive')).toContain('2')
    expect(counts.get('Trash')).toContain('3')
  }, 20000)

  it('shows an unread badge on folders with unread mail', async () => {
    renderPage()
    expect(
      await screen.findByText('Welcome to the starter', {}, { timeout: 5000 }),
    ).toBeInTheDocument()
    const inbox = within(folderRail()).getByRole('button', { name: /Inbox/ })
    // 8 of the 16 inbox messages are unread.
    expect(within(inbox).getByText('8')).toBeInTheDocument()
    const sent = within(folderRail()).getByRole('button', { name: /Sent/ })
    expect(within(sent).queryByText('8')).not.toBeInTheDocument()
  }, 20000)

  it('switches the message list when a folder is clicked', async () => {
    renderPage()
    expect(
      await screen.findByText('Welcome to the starter', {}, { timeout: 5000 }),
    ).toBeInTheDocument()
    fireEvent.click(within(folderRail()).getByRole('button', { name: /Sent/ }))
    expect(
      await screen.findByText(
        'Re: Order #4821 — dispatch delayed by a day',
        {},
        { timeout: 5000 },
      ),
    ).toBeInTheDocument()
    expect(
      screen.queryByText('Welcome to the starter'),
    ).not.toBeInTheDocument()
  }, 20000)
})
