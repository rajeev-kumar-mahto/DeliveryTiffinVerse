import { appConfig } from '@/config/app'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { AuthCardHeader } from '@/components/layout/AuthCardHeader'
import { LoginForm } from '@/features/auth/LoginForm'

const stats = [
  { value: '12,000+', label: 'teams run on it' },
  { value: '99.9%', label: 'uptime' },
  { value: '4.9 / 5', label: 'average rating' },
]

export function AuthSplitPage() {
  return (
    <AuthLayout maxWidth={920}>
      <div className="card shadow-sm overflow-hidden">
        <div className="row g-0">
          <div className="col-md-5 d-flex flex-column justify-content-between p-4 text-white" style={{ backgroundColor: appConfig.primaryColor, minHeight: 320 }}>
            <div>
              <p className="fs-5 fw-semibold mb-2">Everything your team needs, in one place.</p>
              <p className="small mb-0 opacity-75">{appConfig.tagline} — manage users, products and reports without the busywork.</p>
            </div>
            <div>
              <div className="d-flex gap-4 mb-3">
                {stats.map((stat) => (
                  <div key={stat.label}>
                    <div className="fw-bold">{stat.value}</div>
                    <div className="small opacity-75">{stat.label}</div>
                  </div>
                ))}
              </div>
              <figure className="mb-0">
                <blockquote className="blockquote fs-6 mb-1">&ldquo;The cleanest admin starter we&rsquo;ve tried — we shipped in a week.&rdquo;</blockquote>
                <figcaption className="blockquote-footer text-white-50 mb-0">Priya Sharma, Product Lead</figcaption>
              </figure>
            </div>
          </div>
          <div className="col-md-7">
            <div className="card-body p-4">
              <AuthCardHeader />
              <LoginForm />
            </div>
          </div>
        </div>
      </div>
    </AuthLayout>
  )
}
