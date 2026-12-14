import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { FullScreenAlert } from '@/components/ui/FullScreenAlert'

function renderAlert(props: Partial<Parameters<typeof FullScreenAlert>[0]> = {}) {
  const onClose = vi.fn()
  const onPrimary = vi.fn()
  render(
    <FullScreenAlert
      open
      title="Maintenance tonight"
      message="<p>Hi Ada,</p><p>Maintenance at midnight.</p>"
      tone="warning"
      onClose={onClose}
      onPrimary={onPrimary}
      {...props}
    />,
  )
  return { onClose, onPrimary }
}

describe('FullScreenAlert', () => {
  it('renders the title, message and tone icon', () => {
    renderAlert({ tone: 'success' })
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    expect(screen.getByText('Maintenance tonight')).toBeInTheDocument()
    expect(screen.getByText('Maintenance at midnight.')).toBeInTheDocument()
    expect(screen.getByText('Success')).toBeInTheDocument()
  })

  it('renders nothing when closed', () => {
    renderAlert({ open: false })
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  it('primary button runs its action then closes', () => {
    const { onClose, onPrimary } = renderAlert()
    fireEvent.click(screen.getByRole('button', { name: 'Got it' }))
    expect(onPrimary).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledWith(false)
  })

  it('Escape closes the alert', () => {
    const { onClose } = renderAlert()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledWith(false)
  })

  it('Escape does nothing when dismissOnEscape is false', () => {
    const { onClose } = renderAlert({ dismissOnEscape: false })
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onClose).not.toHaveBeenCalled()
  })

  it('overlay click closes, card click does not', () => {
    const { onClose } = renderAlert()
    fireEvent.click(screen.getByRole('alertdialog'))
    expect(onClose).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('alertdialog').parentElement!)
    expect(onClose).toHaveBeenCalledWith(false)
  })

  it('overlay click does nothing when dismissOnOverlayClick is false', () => {
    const { onClose } = renderAlert({ dismissOnOverlayClick: false })
    fireEvent.click(screen.getByRole('alertdialog').parentElement!)
    expect(onClose).not.toHaveBeenCalled()
  })

  it('reports the do-not-show-again checkbox on close', () => {
    const { onClose } = renderAlert({ showDontShowAgain: true })
    fireEvent.click(screen.getByLabelText(/show this again/i))
    fireEvent.click(screen.getByRole('button', { name: 'Got it' }))
    expect(onClose).toHaveBeenCalledWith(true)
  })

  it('focuses the primary button on open', () => {
    renderAlert()
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Got it' }),
    )
  })

  it('renders the secondary button when provided', () => {
    const onSecondary = vi.fn()
    renderAlert({ secondaryLabel: 'View details', onSecondary })
    fireEvent.click(screen.getByRole('button', { name: 'View details' }))
    expect(onSecondary).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['info', 'Info'],
    ['success', 'Success'],
    ['warning', 'Warning'],
    ['error', 'Error'],
  ] as const)('renders the %s tone icon', (tone, label) => {
    renderAlert({ tone })
    expect(screen.getByText(label)).toBeInTheDocument()
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
  })

  it('Tab on the last focusable element wraps focus to the first', () => {
    renderAlert()
    // The primary button is focused on open and is the last focusable element.
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Got it' }),
    )
    fireEvent.keyDown(window, { key: 'Tab' })
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Close alert' }),
    )
  })

  it('Shift+Tab on the first focusable element wraps focus to the last', () => {
    renderAlert()
    screen.getByRole('button', { name: 'Close alert' }).focus()
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Got it' }),
    )
  })
})
