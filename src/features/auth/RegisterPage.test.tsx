import { afterEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import type { ReactNode } from 'react'
import { RegisterPage } from '@/features/auth/RegisterPage'

function renderPage(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/register']}>
        <Routes>
          <Route path="/register" element={ui} />
          <Route path="/verify-otp" element={<div>OTP page</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

function fillStep1() {
  // Field labels are not associated with their inputs, so select by autocomplete.
  const step = screen.getByTestId('register-step-0')
  fireEvent.change(step.querySelector('input[autocomplete="name"]')!, { target: { value: 'Test User' } })
  fireEvent.change(step.querySelector('input[autocomplete="email"]')!, { target: { value: 'test@example.com' } })
}

function fillPasswords(password: string, confirm: string) {
  const step = screen.getByTestId('register-step-1')
  const inputs = step.querySelectorAll('input[autocomplete="new-password"]')
  fireEvent.change(inputs[0], { target: { value: password } })
  fireEvent.change(inputs[1], { target: { value: confirm } })
}

async function goToStep1() {
  fillStep1()
  fireEvent.click(screen.getByTestId('register-next'))
  await waitFor(() => expect(screen.getByTestId('register-step-1')).toBeInTheDocument())
}

function solveCaptcha() {
  const question = screen.getByTestId('captcha-question').textContent ?? ''
  const m = question.match(/Captcha code: (\d{4})/)
  if (!m) throw new Error(`could not parse captcha question: ${question}`)
  fireEvent.change(screen.getByLabelText('Captcha answer'), { target: { value: m[1] } })
}

afterEach(() => {
  localStorage.clear()
})

describe('RegisterPage multi-step', () => {
  it('blocks advancing from step 1 with empty fields and shows errors', async () => {
    renderPage(<RegisterPage />)
    expect(screen.getByTestId('register-step-0')).toBeInTheDocument()
    fireEvent.click(screen.getByTestId('register-next'))
    await waitFor(() => expect(screen.getByText('Enter your full name.')).toBeInTheDocument())
    expect(screen.getByTestId('register-step-0')).toBeInTheDocument()
    expect(screen.queryByTestId('register-step-1')).not.toBeInTheDocument()
  })

  it('advances to the password step once name and email are valid', async () => {
    renderPage(<RegisterPage />)
    await goToStep1()
    expect(screen.getByTestId('register-step-1').textContent).toContain('Password')
  })

  it('blocks advancing when the passwords do not match', async () => {
    renderPage(<RegisterPage />)
    await goToStep1()
    fillPasswords('password123', 'different123')
    fireEvent.click(screen.getByTestId('register-next'))
    await waitFor(() => expect(screen.getByText('Passwords do not match.')).toBeInTheDocument())
    expect(screen.getByTestId('register-step-1')).toBeInTheDocument()
  })

  it('reaches the verify step with a summary, and Back returns to the password step', async () => {
    renderPage(<RegisterPage />)
    await goToStep1()
    fillPasswords('password123', 'password123')
    fireEvent.click(screen.getByTestId('register-next'))
    await waitFor(() => expect(screen.getByTestId('register-step-2')).toBeInTheDocument())
    expect(screen.getByText('Test User')).toBeInTheDocument()
    expect(screen.getByText('test@example.com')).toBeInTheDocument()
    expect(screen.getByTestId('register-submit')).toBeDisabled()
    fireEvent.click(screen.getByTestId('register-back'))
    expect(screen.getByTestId('register-step-1')).toBeInTheDocument()
  })

  it('submits from the verify step once the captcha is solved', async () => {
    renderPage(<RegisterPage />)
    await goToStep1()
    fillPasswords('password123', 'password123')
    fireEvent.click(screen.getByTestId('register-next'))
    await waitFor(() => expect(screen.getByTestId('register-step-2')).toBeInTheDocument())
    solveCaptcha()
    await waitFor(() => expect(screen.getByTestId('register-submit')).not.toBeDisabled())
    fireEvent.click(screen.getByTestId('register-submit'))
    await waitFor(() => expect(screen.getByText('OTP page')).toBeInTheDocument())
  })
})
