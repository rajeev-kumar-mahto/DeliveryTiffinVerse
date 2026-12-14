import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { StarterPage } from '@/features/misc/StarterPage'
import { appConfig } from '@/config/app'

function renderPage() {
  return render(
    <MemoryRouter>
      <StarterPage />
    </MemoryRouter>,
  )
}

describe('StarterPage', () => {
  it('renders the configured brand name and tagline', () => {
    renderPage()
    expect(screen.getByRole('heading', { name: appConfig.name })).toBeInTheDocument()
    expect(screen.getByText(appConfig.tagline)).toBeInTheDocument()
  })

  it('links the hero actions to the demo login and the components page', () => {
    renderPage()
    const demoLinks = screen.getAllByRole('link', { name: /Open the demo/i })
    expect(demoLinks.length).toBeGreaterThanOrEqual(1)
    for (const link of demoLinks) expect(link).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: /Browse components/i })).toHaveAttribute('href', '/components')
  })

  it('lists the real features with links to their pages', () => {
    renderPage()
    expect(screen.getByRole('heading', { name: "What's inside" })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /RBAC \+ role selection/i })).toHaveAttribute('href', '/roles')
    expect(screen.getByRole('link', { name: /Components library/i })).toHaveAttribute('href', '/components')
    expect(screen.getByRole('link', { name: /Form builder/i })).toHaveAttribute('href', '/form-builder')
    expect(screen.getByRole('link', { name: /Broadcast/i })).toHaveAttribute('href', '/broadcast')
  })

  it('shows the exact quick-start commands from package.json', () => {
    renderPage()
    for (const command of ['npm install', 'npm run dev', 'npm run build', 'npm test']) {
      expect(screen.getByText(command)).toBeInTheDocument()
    }
  })

  it('shows the demo logins with one-click fill buttons', () => {
    renderPage()
    for (const email of ['admin@example.com', 'viewer@example.com', 'multi@example.com']) {
      expect(screen.getByText(new RegExp(email.replace('.', '\\.')))).toBeInTheDocument()
    }
    expect(screen.getAllByRole('button', { name: 'Use this login' })).toHaveLength(3)
  })

  it('explains the one-place customisation and links the setup checklist', () => {
    renderPage()
    expect(screen.getByRole('heading', { name: 'Customise in one place' })).toBeInTheDocument()
    expect(screen.getAllByText(/src\/config\/app\.ts/).length).toBeGreaterThanOrEqual(1)
    expect(screen.getByRole('link', { name: /setup checklist/i })).toHaveAttribute('href', '/setup')
  })
})
