import { Link } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import { Button, Card, PageHeader } from '@/components/ui/primitives'

export function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" subtitle="The page you asked for does not exist." />
      <Card className="text-center">
        <div className="py-4">
          <span className="text-warning d-inline-block mb-3">
            <SearchX size={48} />
          </span>
          <div className="display-1 fw-bold text-primary mb-2">404</div>
          <h2 className="h4 mb-2">This page is not here</h2>
          <p className="text-muted mx-auto mb-4" style={{ maxWidth: 480 }}>
            Check the address — the page may have moved, or the link may be
            mistyped. You can go back to where you were, or head to the
            dashboard.
          </p>
          <div className="d-flex justify-content-center gap-2 flex-wrap">
            <Link className="btn btn-primary" to="/dashboard">
              Go to dashboard
            </Link>
            <Button variant="outline-secondary" onClick={() => window.history.back()}>
              Go back
            </Button>
          </div>
        </div>
      </Card>
    </>
  )
}
