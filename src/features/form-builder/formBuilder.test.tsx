import { afterEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { FormBuilder } from '@/components/ui/FormBuilder'
import { FormBuilderPage } from '@/features/form-builder/FormBuilderPage'
import { ALL_TYPES_SCHEMA, EMPLOYEE_SCHEMA } from '@/features/form-builder/examples'
import { useUiStore } from '@/lib/store/ui'

afterEach(() => {
  for (const t of useUiStore.getState().toasts) useUiStore.getState().dismissToast(t.id)
})

describe('FormBuilder rendering', () => {
  it('renders every field type', () => {
    render(<FormBuilder schema={ALL_TYPES_SCHEMA} />)
    expect(screen.getByLabelText('Full name')).toHaveAttribute('type', 'text')
    expect(screen.getByLabelText('Email address')).toHaveAttribute('type', 'email')
    expect(screen.getByLabelText('Age')).toHaveAttribute('type', 'number')
    expect(screen.getByLabelText('Role')).toHaveValue('')
    expect(screen.getByLabelText('Product')).toHaveAttribute('type', 'checkbox')
    expect(screen.getByLabelText('1')).toHaveAttribute('type', 'radio')
    expect(screen.getByLabelText('5')).toHaveAttribute('type', 'radio')
    expect(screen.getByLabelText('Subscribe to updates')).toHaveAttribute('type', 'checkbox')
    expect(screen.getByLabelText('Start date')).toHaveAttribute('type', 'date')
    expect(screen.getByLabelText('Notes')).toHaveProperty('tagName', 'TEXTAREA')
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password')
    expect(screen.getByRole('button', { name: 'Submit' })).toBeInTheDocument()
  })

  it('shows required-field errors and blocks submit until they are fixed', async () => {
    render(<FormBuilder schema={EMPLOYEE_SCHEMA} />)
    fireEvent.click(screen.getByRole('button', { name: 'Add employee' }))
    expect(await screen.findByText('Full name is required.')).toBeInTheDocument()
    expect(await screen.findByText('Work email is required.')).toBeInTheDocument()
    expect(screen.queryByText('Submitted values')).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Ava Admin' } })
    fireEvent.change(screen.getByLabelText('Work email'), { target: { value: 'not-an-email' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add employee' }))
    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument()
    expect(screen.queryByText('Submitted values')).not.toBeInTheDocument()
  })

  it('submits valid values, toasts success and shows the summary', async () => {
    render(<FormBuilder schema={EMPLOYEE_SCHEMA} />)
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Ava Admin' } })
    fireEvent.change(screen.getByLabelText('Work email'), { target: { value: 'ava@example.com' } })
    fireEvent.change(screen.getByLabelText('Role'), { target: { value: 'manager' } })
    fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2026-12-01' } })
    fireEvent.change(screen.getByLabelText('Monthly salary'), { target: { value: '75000' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add employee' }))

    expect(await screen.findByText('Submitted values')).toBeInTheDocument()
    expect(screen.getByText('Ava Admin')).toBeInTheDocument()
    expect(screen.getByText('75000')).toBeInTheDocument()
    const toast = useUiStore.getState().toasts.find((t) => t.variant === 'success')
    expect(toast?.title).toBe('Add employee submitted')
  })

  it('enforces number bounds', async () => {
    render(<FormBuilder schema={ALL_TYPES_SCHEMA} />)
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Ava Admin' } })
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'ava@example.com' } })
    fireEvent.change(screen.getByLabelText('Age'), { target: { value: '12' } })
    fireEvent.change(screen.getByLabelText('Role'), { target: { value: 'admin' } })
    fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2026-12-01' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Str0ng!pass' } })
    fireEvent.click(screen.getByLabelText('3'))
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
    expect(await screen.findByText('Age must be at least 18.')).toBeInTheDocument()
  })
})

describe('FormBuilderPage live JSON editor', () => {
  it('invalid JSON shows a friendly error and keeps the last good form', () => {
    render(<FormBuilderPage />)
    expect(screen.getByLabelText('Full name')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Form schema JSON'), { target: { value: '{ not valid json' } })
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid JSON')
    // Last good form (Add employee) is still rendered, not crashed away.
    expect(screen.getByLabelText('Full name')).toBeInTheDocument()
    expect(screen.getByLabelText('Monthly salary')).toBeInTheDocument()
  })

  it('invalid schema JSON (valid JSON, wrong shape) also keeps the last good form', () => {
    render(<FormBuilderPage />)
    fireEvent.change(screen.getByLabelText('Form schema JSON'), {
      target: { value: JSON.stringify({ title: 'Broken', fields: [] }) },
    })
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid schema')
    expect(screen.getByLabelText('Full name')).toBeInTheDocument()
  })

  it('valid JSON re-renders the form, and the example switcher restores an example', () => {
    render(<FormBuilderPage />)
    fireEvent.change(screen.getByLabelText('Form schema JSON'), {
      target: {
        value: JSON.stringify({
          title: 'Custom',
          fields: [{ name: 'nickname', type: 'text', label: 'Nickname', required: true }],
        }),
      },
    })
    expect(screen.getByLabelText('Nickname')).toBeInTheDocument()
    expect(screen.queryByLabelText('Full name')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Feedback' }))
    expect(screen.getByLabelText('Message')).toBeInTheDocument()
    expect(screen.queryByLabelText('Nickname')).not.toBeInTheDocument()
  })
})
