import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { SelectionCards } from '@/components/ui/selectionCards'
import { TransferList } from '@/components/ui/transferList'
import { Gauge } from '@/components/ui/gauge'
import { CountUp } from '@/components/ui/countUp'
import { HoverCard } from '@/components/ui/hoverCard'
import { ContextMenu } from '@/components/ui/contextMenu'
import { Lightbox } from '@/components/ui/lightbox'
import { NumberInput, PasswordInput } from '@/components/ui/inputs'
import { Callout, Kbd } from '@/components/ui/feedback'
import { ScrollArea } from '@/components/ui/primitives'

const planOptions = [
  { value: 'basic', label: 'Basic', description: 'For individuals' },
  { value: 'pro', label: 'Pro', description: 'For teams' },
]

function RadioHarness() {
  const [value, setValue] = useState('basic')
  return (
    <SelectionCards
      options={planOptions}
      mode="radio"
      value={value}
      onChange={setValue}
    />
  )
}

function CheckboxHarness() {
  const [value, setValue] = useState<string[]>([])
  return (
    <SelectionCards
      options={planOptions}
      mode="checkbox"
      value={value}
      onChange={setValue}
    />
  )
}

function NumberHarness() {
  const [value, setValue] = useState(5)
  return <NumberInput label="Quantity" value={value} onChange={setValue} min={0} max={10} />
}

function PasswordHarness() {
  const [value, setValue] = useState('secret')
  return <PasswordInput label="Password" value={value} onChange={setValue} />
}

describe('SelectionCards', () => {
  it('selects a radio option on click', () => {
    render(<RadioHarness />)
    const pro = screen.getByLabelText('Pro') as HTMLInputElement
    expect(pro.checked).toBe(false)
    fireEvent.click(screen.getByText('Pro'))
    expect(pro.checked).toBe(true)
    expect(screen.getByLabelText('Basic') as HTMLInputElement).not.toBeChecked()
  })

  it('toggles checkbox options on and off', () => {
    render(<CheckboxHarness />)
    const pro = screen.getByLabelText('Pro') as HTMLInputElement
    fireEvent.click(screen.getByText('Pro'))
    expect(pro.checked).toBe(true)
    fireEvent.click(screen.getByText('Pro'))
    expect(pro.checked).toBe(false)
  })
})

describe('TransferList', () => {
  it('moves a selected item from available to chosen', () => {
    const onChange = vi.fn()
    render(<TransferList left={['Alpha', 'Beta']} right={[]} onChange={onChange} />)
    fireEvent.click(screen.getByLabelText('Alpha'))
    fireEvent.click(screen.getByLabelText('Move selected to chosen'))
    expect(onChange).toHaveBeenCalledWith(['Alpha'])
  })

  it('filters each side by search', () => {
    render(<TransferList left={['Alpha', 'Beta']} right={[]} onChange={() => {}} />)
    fireEvent.change(screen.getByLabelText('Filter available items'), {
      target: { value: 'bet' },
    })
    expect(screen.queryByLabelText('Alpha')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Beta')).toBeInTheDocument()
  })
})

describe('Gauge', () => {
  it('renders the value text and meter role', () => {
    render(<Gauge value={75} label="Usage" />)
    expect(screen.getByText('75%')).toBeInTheDocument()
    expect(screen.getByText('Usage')).toBeInTheDocument()
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '75')
  })
})

describe('CountUp', () => {
  it('renders the final value formatted en-IN', async () => {
    render(<CountUp value={1234} durationMs={50} />)
    await waitFor(() => expect(screen.getByText('1,234')).toBeInTheDocument())
  })

  it('renders the final value immediately with durationMs 0', () => {
    render(<CountUp value={5000} prefix="₹" durationMs={0} />)
    expect(screen.getByText('₹5,000')).toBeInTheDocument()
  })
})

describe('NumberInput', () => {
  it('increments via the stepper button', () => {
    render(<NumberHarness />)
    fireEvent.click(screen.getByLabelText('Increase Quantity'))
    expect(screen.getByLabelText('Quantity')).toHaveValue(6)
    fireEvent.click(screen.getByLabelText('Decrease Quantity'))
    expect(screen.getByLabelText('Quantity')).toHaveValue(5)
  })
})

describe('PasswordInput', () => {
  it('toggles visibility between password and text', () => {
    render(<PasswordHarness />)
    const input = screen.getByLabelText('Password') as HTMLInputElement
    expect(input.type).toBe('password')
    fireEvent.click(screen.getByLabelText('Show password'))
    expect(input.type).toBe('text')
    fireEvent.click(screen.getByLabelText('Hide password'))
    expect(input.type).toBe('password')
  })
})

describe('Callout', () => {
  it('renders the tone class, title and body', () => {
    render(
      <Callout tone="warning" title="Heads up">
        Check this before continuing.
      </Callout>,
    )
    expect(screen.getByRole('status')).toHaveClass('border-warning')
    expect(screen.getByText('Heads up')).toBeInTheDocument()
    expect(screen.getByText('Check this before continuing.')).toBeInTheDocument()
  })
})

describe('Kbd', () => {
  it('renders a kbd chip', () => {
    render(<Kbd>Ctrl</Kbd>)
    const chip = screen.getByText('Ctrl')
    expect(chip.tagName).toBe('KBD')
  })
})

describe('HoverCard', () => {
  it('toggles data-open on tap', () => {
    render(
      <HoverCard trigger={<button type="button">Info</button>}>
        <span>Details here</span>
      </HoverCard>,
    )
    const card = document.querySelector('.asb-hover-card')
    expect(card).toHaveAttribute('data-open', 'false')
    fireEvent.click(screen.getByText('Info'))
    expect(card).toHaveAttribute('data-open', 'true')
    expect(screen.getByText('Details here')).toBeInTheDocument()
  })
})

describe('ContextMenu', () => {
  it('opens on right-click and runs the item action', () => {
    const onEdit = vi.fn()
    render(
      <ContextMenu items={[{ label: 'Edit', onClick: onEdit }]}>
        <div>Right-click me</div>
      </ContextMenu>,
    )
    fireEvent.contextMenu(screen.getByText('Right-click me'))
    expect(screen.getByRole('menu')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('menuitem', { name: 'Edit' }))
    expect(onEdit).toHaveBeenCalled()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })
})

describe('Lightbox', () => {
  it('shows the caption with position and moves to the next image', () => {
    const onIndex = vi.fn()
    const images = [
      { src: '/a.png', alt: 'First' },
      { src: '/b.png', alt: 'Second' },
      { src: '/c.png', alt: 'Third' },
    ]
    render(
      <Lightbox images={images} index={1} onClose={() => {}} onIndex={onIndex} />,
    )
    expect(screen.getByText(/2 of 3/)).toBeInTheDocument()
    fireEvent.click(screen.getByLabelText('Next image'))
    expect(onIndex).toHaveBeenCalledWith(2)
  })
})

describe('ScrollArea', () => {
  it('renders children with the scroll-area class and height', () => {
    render(<ScrollArea height={200}>Tall content</ScrollArea>)
    const area = screen.getByText('Tall content')
    expect(area).toHaveClass('asb-scroll-area')
    expect(area).toHaveStyle({ height: '200px' })
  })
})
