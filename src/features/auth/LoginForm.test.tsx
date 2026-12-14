import { afterEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { LoginForm } from '@/features/auth/LoginForm'
import { useAuthStore } from '@/lib/store/auth'

function solveCaptcha() {
  const question = screen.getByTestId('captcha-question').textContent ?? ''
  const match = /Captcha code: (\d{4})/.exec(question)
  if (!match) throw new Error(`unparseable captcha question: ${question}`)
  fireEvent.change(screen.getByLabelText('Captcha answer'), { target: { value: match[1] } })
}

function renderLogin(state: Record<string, unknown> | null) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[{ pathname: '/login', state }]}>
        <Routes>
          <Route path="/login" element={<LoginForm />} />
          <Route path="/email" element={<div>Email page</div>} />
          <Route path="/dashboard" element={<div>Dashboard page</div>} />
          <Route path="/select-role" element={<div>Select role page</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('LoginForm return-to', () => {
  afterEach(() => {
    localStorage.clear()
    useAuthStore.getState().logout()
  })

  it('lands on the page the user came from (e.g. a /starter feature card)', async () => {
    renderLogin({ from: '/email' })
    solveCaptcha()
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    expect(await screen.findByText('Email page', {}, { timeout: 5000 })).toBeInTheDocument()
  })

  it('falls back to the dashboard with no return-to', async () => {
    renderLogin(null)
    solveCaptcha()
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    expect(await screen.findByText('Dashboard page', {}, { timeout: 5000 })).toBeInTheDocument()
  })

  it('ignores an external return-to and falls back to the dashboard', async () => {
    renderLogin({ from: 'https://evil.example.com/phish' })
    solveCaptcha()
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    expect(await screen.findByText('Dashboard page', {}, { timeout: 5000 })).toBeInTheDocument()
  })
})
