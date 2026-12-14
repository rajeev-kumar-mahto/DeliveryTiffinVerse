import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Stepper, WizardShell } from '@/components/ui/Stepper'

const steps = [
  { id: 'one', label: 'Details', description: 'Basic info' },
  { id: 'two', label: 'Review', description: 'Check it over' },
  { id: 'three', label: 'Done', description: 'Finish up' },
]

describe('Stepper (bar variant)', () => {
  it('renders every step label with its number', () => {
    render(<Stepper steps={steps} current={1} />)
    expect(screen.getByText('1. Details')).toBeInTheDocument()
    expect(screen.getByText('2. Review')).toBeInTheDocument()
    expect(screen.getByText('3. Done')).toBeInTheDocument()
  })

  it('marks the current step and completed steps distinctly', () => {
    const { container } = render(<Stepper steps={steps} current={1} />)
    const current = screen.getByText('2. Review')
    expect(current).toHaveClass('fw-semibold')
    expect(current).toHaveClass('text-primary')
    // Completed step 1 carries the success bar; step 3 carries the muted bar.
    expect(container.querySelectorAll('.bg-success')).toHaveLength(1)
    expect(container.querySelectorAll('.bg-secondary-subtle')).toHaveLength(1)
  })

  it('calls onStep only for steps up to the current one', () => {
    const onStep = vi.fn()
    render(<Stepper steps={steps} current={1} onStep={onStep} />)
    fireEvent.click(screen.getByText('1. Details'))
    expect(onStep).toHaveBeenCalledWith(0)
    fireEvent.click(screen.getByText('3. Done'))
    expect(onStep).toHaveBeenCalledTimes(1)
  })

  it('disables all step buttons when no onStep is given', () => {
    render(<Stepper steps={steps} current={1} />)
    for (const button of screen.getAllByRole('button')) {
      expect(button).toBeDisabled()
    }
  })
})

describe('Stepper (numbered variant)', () => {
  it('marks the current step with aria-current and completed steps with a check', () => {
    const { container } = render(
      <Stepper steps={steps} current={1} variant="numbered" />,
    )
    const buttons = screen.getAllByRole('button')
    expect(buttons[1]).toHaveAttribute('aria-current', 'step')
    expect(buttons[0]).not.toHaveAttribute('aria-current')
    // Completed step 1 shows a check icon; the others show their number.
    expect(container.querySelectorAll('svg.lucide-check')).toHaveLength(1)
    expect(buttons[1]).toHaveTextContent('2')
    expect(buttons[2]).toHaveTextContent('3')
  })

  it('fills the progress line proportionally to the current step', () => {
    const { container } = render(
      <Stepper steps={steps} current={1} variant="numbered" />,
    )
    const fill = container.querySelector('.bg-success.rounded.h-100')
    expect(fill).toHaveStyle({ width: '50%' })
  })

  it('renders descriptions under each label', () => {
    render(<Stepper steps={steps} current={0} variant="vertical" />)
    expect(screen.getByText('Basic info')).toBeInTheDocument()
    expect(screen.getByText('Check it over')).toBeInTheDocument()
    expect(screen.getByText('Finish up')).toBeInTheDocument()
  })
})

describe('WizardShell', () => {
  it('renders title, subtitle, children and footer', () => {
    render(
      <WizardShell
        title="Create user"
        subtitle="Step 1 of 3"
        footer={<button type="button">Next</button>}
      >
        <p>Wizard body</p>
      </WizardShell>,
    )
    expect(screen.getByText('Create user')).toBeInTheDocument()
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument()
    expect(screen.getByText('Wizard body')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument()
  })
})
