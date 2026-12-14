import { appConfig } from '@/config/app'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { AuthCardHeader } from '@/components/layout/AuthCardHeader'
import { LoginForm } from '@/features/auth/LoginForm'

const dotPattern =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Ccircle cx='2' cy='2' r='1.5' fill='%23ffffff' fill-opacity='0.18'/%3E%3C/svg%3E\")"

export function AuthCoverPage() {
  return (
    <AuthLayout maxWidth={920}>
      <div className="position-relative">
        <div
          className="rounded overflow-hidden text-white p-4 p-md-5 d-flex flex-column justify-content-center"
          style={{ backgroundColor: appConfig.primaryColor, backgroundImage: dotPattern, minHeight: 460 }}
        >
          <div className="mx-auto text-center" style={{ maxWidth: 560 }}>
            <p className="fs-4 fw-semibold mb-2">Run your whole operation from one dashboard.</p>
            <p className="small mb-4 opacity-75">Users, products, email, files and reports — set up in minutes, not days.</p>
            <div className="d-flex justify-content-center gap-4 small mb-4">
              <span>
                <strong>12,000+</strong> teams
              </span>
              <span>
                <strong>99.9%</strong> uptime
              </span>
              <span>
                <strong>4.9 / 5</strong> rating
              </span>
            </div>
            <figure className="mb-0">
              <blockquote className="blockquote fs-6 mb-1">&ldquo;We replaced three tools with this one dashboard.&rdquo;</blockquote>
              <figcaption className="blockquote-footer text-white-50 mb-0">Arjun Mehta, Operations Manager</figcaption>
            </figure>
          </div>
        </div>
        <div className="card shadow mx-3 mx-md-5" style={{ marginTop: -100 }}>
          <div className="card-body p-4">
            <AuthCardHeader />
            <LoginForm />
          </div>
        </div>
      </div>
    </AuthLayout>
  )
}
