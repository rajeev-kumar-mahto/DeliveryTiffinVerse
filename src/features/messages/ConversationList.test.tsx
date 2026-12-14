import { describe, expect, it } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import {
  ConversationList,
  ConversationStatusBadge,
} from '@/features/messages/ConversationList'

describe('ConversationStatusBadge', () => {
  it('shows Accepted for an active conversation and for no status', () => {
    const { rerender } = render(<ConversationStatusBadge status="active" />)
    expect(screen.getByText('Accepted')).toBeInTheDocument()
    rerender(<ConversationStatusBadge />)
    expect(screen.getByText('Accepted')).toBeInTheDocument()
  })

  it('shows Awaiting for a requested introduction', () => {
    render(<ConversationStatusBadge status="requested" />)
    expect(screen.getByText('Awaiting')).toBeInTheDocument()
  })

  it('shows Rejected for a declined introduction', () => {
    render(<ConversationStatusBadge status="rejected" />)
    expect(screen.getByText('Rejected')).toBeInTheDocument()
  })
})

describe('ConversationList', () => {
  it('shows a status badge on every row', async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    render(
      <QueryClientProvider client={client}>
        <ConversationList activeId="c-1" onSelect={() => {}} />
      </QueryClientProvider>,
    )
    expect(
      await screen.findByText('Nora Patel', {}, { timeout: 5000 }),
    ).toBeInTheDocument()
    // c-9 Arjun Desai is a requested introduction → Awaiting.
    expect(await screen.findByText('Arjun Desai')).toBeInTheDocument()
    expect(screen.getByText('Awaiting')).toBeInTheDocument()
    // Every other seeded conversation is accepted.
    expect(screen.getAllByText('Accepted').length).toBeGreaterThan(0)
    // Rows show what the conversation is about.
    expect(
      screen.getByText(/Introduction — farm equipment marketplace/),
    ).toBeInTheDocument()
  })
})
