import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Check, Download, Save } from 'lucide-react'
import { Button, BUTTON_ICON_SIZE } from '@/components/ui/primitives'

describe('Button action variants', () => {
  it.each([
    ['approve', 'btn-success'],
    ['reject', 'btn-danger'],
    ['deny', 'btn-outline-danger'],
    ['warn', 'btn-warning'],
    ['save', 'btn-primary'],
    ['cancel', 'btn-secondary'],
    ['delete', 'btn-danger'],
    ['publish', 'btn-info'],
    ['archive', 'btn-outline-secondary'],
    ['export', 'btn-outline-primary'],
  ] as const)('variant "%s" renders as %s', (variant, cls) => {
    render(<Button variant={variant}>Action</Button>)
    expect(screen.getByRole('button', { name: 'Action' })).toHaveClass(cls)
  })

  it('keeps the base variants working', () => {
    render(<Button variant="primary">Primary</Button>)
    expect(screen.getByRole('button', { name: 'Primary' })).toHaveClass('btn-primary')
  })
})

describe('Button icon prop', () => {
  it('renders the icon at the default size for a default button', () => {
    const { container } = render(
      <Button icon={Save}>Save</Button>,
    )
    const svg = container.querySelector('svg')
    expect(svg).not.toBeNull()
    expect(svg).toHaveAttribute('width', String(BUTTON_ICON_SIZE.md))
    expect(svg).toHaveAttribute('height', String(BUTTON_ICON_SIZE.md))
  })

  it('sizes the icon with the button size', () => {
    const { container, rerender } = render(
      <Button size="sm" icon={Save}>
        Save
      </Button>,
    )
    expect(container.querySelector('svg')).toHaveAttribute(
      'width',
      String(BUTTON_ICON_SIZE.sm),
    )
    rerender(
      <Button size="lg" icon={Save}>
        Save
      </Button>,
    )
    expect(container.querySelector('svg')).toHaveAttribute(
      'width',
      String(BUTTON_ICON_SIZE.lg),
    )
  })

  it('lets iconSize override the button size', () => {
    const { container } = render(
      <Button icon={Save} iconSize="lg">
        Save
      </Button>,
    )
    expect(container.querySelector('svg')).toHaveAttribute(
      'width',
      String(BUTTON_ICON_SIZE.lg),
    )
  })

  it('places the icon after the label when iconPosition is end', () => {
    const { container } = render(
      <Button icon={Download} iconPosition="end">
        Export
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Export' })
    const children = Array.from(button.childNodes)
    expect(children[children.length - 1]?.nodeName).toBe('svg')
    expect(container.querySelector('svg')).not.toBeNull()
  })

  it('renders an icon-only button from icon + no children', () => {
    render(<Button icon={Check} aria-label="Approve" />)
    expect(screen.getByRole('button', { name: 'Approve' })).toBeInTheDocument()
  })
})
