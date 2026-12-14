import { ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { AuthCardHeader } from '@/components/layout/AuthCardHeader'
import { Button } from '@/components/ui/primitives'
import { useAuthStore } from '@/lib/store/auth'
import { logAudit } from '@/lib/audit'
import { permissionsForRoles, rolesMock, type Role } from '@/mocks/rolesApi'

export function SelectRolePage() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const selectRole = useAuthStore((state) => state.selectRole)
  const logout = useAuthStore((state) => state.logout)
  const [chosen, setChosen] = useState<string | null>(null)

  // Role details come from the backend's role definitions, in the order
  // the backend granted them. A role missing from the definitions still
  // shows, with its resolved permissions.
  const roles: Role[] = (user?.roles ?? []).map((name) => {
    const found = rolesMock.list().find((r) => r.name.toLowerCase() === name.toLowerCase())
    if (found) return found
    return { id: `r-${name}`, name, description: 'Role from your account.', userCount: 0, permissions: permissionsForRoles([name]) }
  })

  function confirm() {
    if (!chosen || !user) return
    if (!selectRole(chosen)) return
    logAudit('Login', `Role — ${chosen}`, user.name)
    navigate('/dashboard', { replace: true })
  }

  return (
    <AuthLayout>
      <div className="card shadow-sm">
        <div className="card-body p-4">
          <AuthCardHeader title="Choose your role" subtitle={`Signed in as ${user?.name ?? ''} — pick the role to continue with.`} />
          <div className="d-grid gap-2 mt-3" role="radiogroup" aria-label="Choose your role">
            {roles.map((role) => {
              const active = chosen === role.name
              return (
                <button
                  key={role.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  data-testid={`role-option-${role.name.toLowerCase()}`}
                  // .btn forces white-space: nowrap — the description
                  // must wrap instead of spilling out of the card.
                  className={`btn text-start text-wrap p-3 border ${active ? 'border-primary bg-primary-subtle' : ''}`}
                  onClick={() => setChosen(role.name)}
                >
                  <span className="d-flex align-items-start gap-2">
                    <ShieldCheck size={20} className={`flex-shrink-0 mt-1 ${active ? 'text-primary' : 'text-muted'}`} aria-hidden="true" />
                    <span className="flex-grow-1" style={{ minWidth: 0 }}>
                      <span className="d-block fw-semibold">{role.name}</span>
                      <span className="d-block small text-muted">{role.description}</span>
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
          <Button type="button" className="w-100 mt-3" disabled={!chosen} onClick={confirm} data-testid="role-continue">
            Continue as {chosen ?? '…'}
          </Button>
          <p className="text-center text-muted small mt-3 mb-0">
            Wrong account?{' '}
            <button
              type="button"
              className="btn btn-link btn-sm p-0 align-baseline"
              onClick={() => {
                logout()
                navigate('/login', { replace: true })
              }}
            >
              Sign out
            </button>
          </p>
        </div>
      </div>
    </AuthLayout>
  )
}
