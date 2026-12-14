import { Link } from "react-router-dom";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button, Card, PageHeader } from "@/components/ui/primitives";

export function Error500Page() {
  return (
    <>
      <PageHeader
        title="Something went wrong"
        subtitle="The server ran into a problem — it is not your fault."
      />
      <Card className="text-center">
        <div className="py-4">
          <span className="text-warning d-inline-block mb-3">
            <AlertTriangle size={48} />
          </span>
          <div className="display-1 fw-bold text-primary mb-2">500</div>
          <h2 className="h4 mb-2">Internal server error</h2>
          <p className="text-muted mx-auto mb-4" style={{ maxWidth: 480 }}>
            Something went wrong on our side. The error has been logged — try
            again in a moment, or head back to the dashboard and carry on from
            there.
          </p>
          <div className="d-flex justify-content-center gap-2 flex-wrap">
            <Link className="btn btn-primary" to="/dashboard">
              Go to dashboard
            </Link>
            <Button
              variant="outline-secondary"
              onClick={() => window.history.back()}
            >
              Go back
            </Button>
            <Button
              variant="outline-secondary"
              onClick={() => window.location.reload()}
            >
              <RotateCcw size={16} className="me-1" /> Try again
            </Button>
          </div>
        </div>
      </Card>
    </>
  );
}
