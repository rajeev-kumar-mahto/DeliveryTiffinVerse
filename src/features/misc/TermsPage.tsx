import { Link } from 'react-router-dom'
import { AuthLayout } from '@/components/layout/AuthLayout'

export function TermsPage() {
  return (
    <AuthLayout>
      <div className="card shadow-sm">
        <div className="card-body">
          <h1 className="h4 mb-3">Terms of Service</h1>
          <p className="text-muted">
            This is the starter template&rsquo;s sample terms of service. Replace it with your product&rsquo;s real terms before shipping.
          </p>
          <p>
            By using this product you agree to use it lawfully, to keep your credentials secret, and to accept that the starter ships
            with mock data and no warranty.
          </p>
          <p>Accounts may be suspended for abuse. The service is provided &ldquo;as is&rdquo; without warranties of any kind.</p>
          <Link to="/login" className="btn btn-primary">
            Back to login
          </Link>
        </div>
      </div>
    </AuthLayout>
  )
}
