import { describe, expect, it } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { ChatThread } from '@/features/messages/ChatThread'

function renderThread(conversationId: string) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <ChatThread conversationId={conversationId} />
    </QueryClientProvider>,
  )
}

describe('ChatThread context header', () => {
  it('shows the topic, the other party and the quoted opening message', async () => {
    renderThread('c-1')
    expect(
      await screen.findByText('Release v1.1 notes', {}, { timeout: 10000 }),
    ).toBeInTheDocument()
    expect(screen.getByText('Nora Patel')).toBeInTheDocument()
    // The quote comes from the messages query, which resolves independently
    // of the conversations query the topic waits on — wait for it.
    expect(
      await screen.findByText(
        'Nora Patel wrote: “Hi! The users export is ready — CSV, XLSX and PDF all work.”',
        {},
        { timeout: 10000 },
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('Accepted')).toBeInTheDocument()
  }, 15000)

  it('shows Awaiting and the accept/reject prompt for a requested introduction', async () => {
    renderThread('c-9')
    expect(
      await screen.findByText('Arjun Desai', {}, { timeout: 5000 }),
    ).toBeInTheDocument()
    expect(screen.getByText('Awaiting')).toBeInTheDocument()
    expect(
      screen.getByText('Respond to this introduction request'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Accept/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Reject/ })).toBeInTheDocument()
    expect(
      screen.getByText('Introduction — farm equipment marketplace'),
    ).toBeInTheDocument()
  })

  it('shows the closed notice once an introduction is rejected', async () => {
    const { chatMock } = await import('@/mocks/chatApi')
    await chatMock.respondIntroduction('c-9', false)
    renderThread('c-9')
    expect(
      await screen.findByText('Arjun Desai', {}, { timeout: 5000 }),
    ).toBeInTheDocument()
    expect(screen.getByText('Rejected')).toBeInTheDocument()
    expect(
      screen.getByText('You rejected this introduction — messaging is closed.'),
    ).toBeInTheDocument()
    expect(
      screen.queryByText('Respond to this introduction request'),
    ).not.toBeInTheDocument()
  })
})
