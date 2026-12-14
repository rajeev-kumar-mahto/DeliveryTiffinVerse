import { afterEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import type { ReactNode } from 'react'
import { appConfig } from '@/config/app'
import { GOV_FONT_SIZE_KEY } from '@/lib/govFontSize'
import { AuthGovPage } from '@/features/auth/AuthGovPage'
import { AuthLayout } from '@/components/layout/AuthLayout'

function renderPage(ui: ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>,
  )
}

afterEach(() => {
  document.documentElement.style.fontSize = ''
  try {
    localStorage.removeItem(GOV_FONT_SIZE_KEY)
  } catch {
    // storage unavailable in this environment
  }
  appConfig.authLayout = 'card'
})

describe('gov config defaults', () => {
  it('resolves org, department, footer, brand and hero pills from config', () => {
    expect(appConfig.gov.orgName).toBe('Government of India')
    expect(appConfig.gov.department).toBe(
      'Department of Food and Public Distribution',
    )
    expect(appConfig.gov.footerLine).toContain(
      'Department of Food and Public Distribution',
    )
    expect(appConfig.gov.footerLine).toContain('Government of India')
    expect(appConfig.gov.brandName).toBe('Admin Starter')
    expect(appConfig.gov.brandTagline).toBe('A reusable admin starter')
    expect(appConfig.gov.heroPills).toEqual([
      'Role-based access',
      'Season & release data',
      'Unified reporting',
    ])
  })
})

describe('AuthGovPage', () => {
  it('renders the gov header, hero panel, LoginForm and gov footer from config', () => {
    renderPage(<AuthGovPage />)
    // Header + hero pill both show the org name; header + hero both show
    // the department line — all from config.
    expect(screen.getAllByText('Government of India')).toHaveLength(2)
    expect(
      screen.getAllByText('Department of Food and Public Distribution'),
    ).toHaveLength(2)
    expect(screen.getByLabelText('Flag of India')).toBeInTheDocument()
    expect(screen.getAllByAltText('Emblem of India').length).toBeGreaterThan(0)
    // Hero pills + brand from config (nothing hardcoded in the component).
    for (const pill of appConfig.gov.heroPills) {
      expect(screen.getByText(pill)).toBeInTheDocument()
    }
    expect(screen.getAllByText('Admin Starter').length).toBeGreaterThan(0)
    // Right panel: brand eyebrow, Sign In heading, shared LoginForm.
    expect(
      screen.getByText('Access your Admin Starter account'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Sign In' }),
    ).toBeInTheDocument()
    // Field labels are not htmlFor-associated, so assert on the inputs.
    expect(document.querySelector('input[type="email"]')).toBeInTheDocument()
    expect(
      document.querySelector('input[type="password"]'),
    ).toBeInTheDocument()
    expect(screen.getByTestId('captcha-question')).toBeInTheDocument()
    expect(screen.getByText(/Mock login — admin:/)).toBeInTheDocument()
    // Footer line from config.
    expect(screen.getByText(appConfig.gov.footerLine)).toBeInTheDocument()
  })

  it('shows the plain 4-digit image captcha on gov login — never a maths question', () => {
    renderPage(<AuthGovPage />)
    const question = screen.getByTestId('captcha-question').textContent ?? ''
    // Plain 4-digit code ("Captcha code: 4165"), not a maths challenge.
    expect(question).toMatch(/^Captcha code: \d{4}$/)
    expect(question).not.toMatch(/[+-] \d+ = \?/)
  })

  it('renders the accessibility controls and theme toggle in the header', () => {
    renderPage(<AuthGovPage />)
    expect(screen.getByText('Accessibility')).toBeInTheDocument()
    for (const label of ['A−', 'A', 'A+']) {
      expect(
        screen.getByRole('button', { name: `Text size ${label}` }),
      ).toBeInTheDocument()
    }
    expect(
      screen.getByRole('button', { name: 'Toggle theme' }),
    ).toBeInTheDocument()
  })

  it('A+ / A- actually resize the page text and persist the choice', () => {
    renderPage(<AuthGovPage />)
    fireEvent.click(screen.getByRole('button', { name: 'Text size A+' }))
    expect(document.documentElement.style.fontSize).toBe('112.5%')
    expect(localStorage.getItem(GOV_FONT_SIZE_KEY)).toBe('2')
    fireEvent.click(screen.getByRole('button', { name: 'Text size A−' }))
    expect(document.documentElement.style.fontSize).toBe('87.5%')
    expect(localStorage.getItem(GOV_FONT_SIZE_KEY)).toBe('0')
  })
})

describe('AuthLayout in gov mode', () => {
  it('renders the gov header + footer around other auth pages', () => {
    appConfig.authLayout = 'gov'
    renderPage(
      <AuthLayout>
        <div>Register form goes here</div>
      </AuthLayout>,
    )
    expect(screen.getByText('Register form goes here')).toBeInTheDocument()
    expect(screen.getByText('Government of India')).toBeInTheDocument()
    expect(screen.getByText(appConfig.gov.footerLine)).toBeInTheDocument()
    expect(screen.getByText('Accessibility')).toBeInTheDocument()
  })
})
