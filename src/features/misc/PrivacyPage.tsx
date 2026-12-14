import { Link } from 'react-router-dom'
import { AuthLayout } from '@/components/layout/AuthLayout'

export function PrivacyPage() {
  return (
    <AuthLayout>
      <div className="card shadow-sm">
        <div className="card-body">
          <h1 className="h4 mb-3">Privacy Policy</h1>
          <p className="text-muted">
            This is the starter template&rsquo;s sample privacy policy. Replace it with your product&rsquo;s real policy before shipping.
          </p>
          <p>
            We collect only the account details you provide (name, email) and the data you enter while using the product. We never sell
            personal data, and mock data in this starter never leaves your browser.
          </p>
          <p>
            You can request export or deletion of your data from the Settings page. Questions about privacy go to the address listed in
            your product&rsquo;s contact page.
          </p>
          <Link to="/login" className="btn btn-primary">
            Back to login
          </Link>
        </div>
      </div>
    </AuthLayout>
  )
}
