import { AuthLayout } from '@/components/layout/AuthLayout'
import { AuthCardHeader } from '@/components/layout/AuthCardHeader'
import { LoginForm } from '@/features/auth/LoginForm'

/**
 * SPLIT WITH IMAGE + TESTIMONIAL — /login-image.
 * Form on the left, a full-height local image panel on the right with a
 * customer testimonial at the bottom. The image is public/auth-panel.svg,
 * drawn locally — never a hotlinked photo. Below 768px the panel hides and
 * only the form shows.
 */
export function AuthImagePage() {
  return (
    <AuthLayout maxWidth={1020}>
      <div className="card shadow-sm overflow-hidden">
        <div className="row g-0">
          <div className="col-md-6">
            <div className="card-body p-4 p-lg-5">
              <AuthCardHeader />
              <LoginForm />
            </div>
          </div>
          <div
            className="col-md-6 d-none d-md-flex flex-column justify-content-end position-relative"
            style={{
              backgroundImage: 'url(/auth-panel.svg)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              minHeight: 560,
            }}
          >
            <div
              className="position-absolute top-0 start-0 w-100 h-100"
              style={{
                background:
                  'linear-gradient(to top, rgba(17, 24, 39, 0.82) 0%, rgba(17, 24, 39, 0.55) 32%, rgba(17, 24, 39, 0.18) 58%, rgba(17, 24, 39, 0.10) 100%)',
              }}
              aria-hidden="true"
            />
            <figure className="position-relative text-white p-4 p-lg-5 mb-0">
              <blockquote className="blockquote fs-5 mb-3">
                &ldquo;The cleanest admin starter we&rsquo;ve tried — we
                shipped our internal tools in a week.&rdquo;
              </blockquote>
              <figcaption className="d-flex align-items-center gap-3">
                <span
                  className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold"
                  style={{ width: 44, height: 44, background: '#1f2937', fontSize: 15 }}
                >
                  PS
                </span>
                <span>
                  <span className="d-block fw-semibold">Priya Sharma</span>
                  <span className="small opacity-75">Product Lead, Northwind Traders</span>
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </AuthLayout>
  )
}
