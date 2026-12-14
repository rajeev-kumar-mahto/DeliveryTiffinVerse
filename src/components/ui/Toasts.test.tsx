import { afterEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Toasts } from '@/components/ui/Toasts'
import { useUiStore } from '@/lib/store/ui'

function seedToasts() {
  const push = useUiStore.getState().pushToast
  push({ title: 'First', variant: 'info', message: 'Oldest toast' })
  push({ title: 'Second', variant: 'success', message: 'Middle toast' })
  push({ title: 'Third', variant: 'warning', message: 'Newer toast' })
  push({ title: 'Fourth', variant: 'danger', message: 'Newest toast' })
}

afterEach(() => {
  for (const t of useUiStore.getState().toasts) {
    useUiStore.getState().dismissToast(t.id)
  }
})

describe('Toasts deck', () => {
  it('renders newest first, on top of the deck', () => {
    seedToasts()
    render(<Toasts />)
    const cards = screen.getAllByRole('alert')
    expect(cards).toHaveLength(4)
    expect(cards[0]).toHaveTextContent('Fourth')
    expect(cards[3]).toHaveTextContent('First')
    // z-index descends down the deck so the newest paints over the rest.
    const z = cards.map((c) => Number(c.style.zIndex))
    expect(z[0]).toBeGreaterThan(z[1])
    expect(z[1]).toBeGreaterThan(z[2])
    expect(z[2]).toBeGreaterThan(z[3])
  })

  it('announces the notification count on the stack', () => {
    seedToasts()
    render(<Toasts />)
    expect(screen.getByRole('group')).toHaveAttribute(
      'aria-label',
      expect.stringContaining('4 notifications'),
    )
  })

  it('toggles the expanded deck on tap, but not on close-button clicks', () => {
    seedToasts()
    render(<Toasts />)
    const stack = screen.getByRole('group')
    expect(stack.className).not.toContain('asb-toast-stack-pinned')
    fireEvent.click(screen.getByText('Fourth'))
    expect(stack.className).toContain('asb-toast-stack-pinned')
    fireEvent.click(screen.getByText('Fourth'))
    expect(stack.className).not.toContain('asb-toast-stack-pinned')
    // A close click dismisses that toast and leaves the deck unpinned.
    fireEvent.click(screen.getAllByLabelText('Close notification')[0]!)
    expect(stack.className).not.toContain('asb-toast-stack-pinned')
    expect(useUiStore.getState().toasts).toHaveLength(3)
  })

  it('renders a single toast with no deck behaviour', () => {
    useUiStore.getState().pushToast({ title: 'Only', variant: 'success' })
    render(<Toasts />)
    expect(screen.getAllByRole('alert')).toHaveLength(1)
    expect(screen.getByRole('group')).toHaveAttribute('aria-label', 'Notifications')
  })
})
