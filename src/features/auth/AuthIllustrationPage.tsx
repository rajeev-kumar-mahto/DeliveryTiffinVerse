import { AuthLayout } from "@/components/layout/AuthLayout";
import { AuthCardHeader } from "@/components/layout/AuthCardHeader";
import { LoginForm } from "@/features/auth/LoginForm";

/**
 * SPLIT WITH ILLUSTRATION — /login-illustration.
 * Form on the left, a flat inline-SVG illustration panel on the right:
 * a little dashboard (sidebar, KPI cards, bar chart, donut) drawn in
 * charcoal, no photo. The panel stays light in both modes so the
 * charcoal shapes always read. Below 768px the panel hides.
 */
function DashboardIllustration() {
  return (
    <svg
      viewBox="0 0 520 420"
      className="w-100"
      role="img"
      aria-label="Illustration of the admin dashboard"
    >
      <rect
        x="20"
        y="20"
        width="480"
        height="340"
        rx="14"
        fill="#ffffff"
        stroke="#e5e7eb"
      />
      <rect x="20" y="20" width="480" height="40" rx="14" fill="#f4f5f6" />
      <circle cx="48" cy="40" r="6" fill="#ef4444" />
      <circle cx="70" cy="40" r="6" fill="#f59e0b" />
      <circle cx="92" cy="40" r="6" fill="#22c55e" />
      <rect x="20" y="60" width="110" height="300" rx="0" fill="#1f2937" />
      <rect x="40" y="84" width="70" height="10" rx="5" fill="#1f2937" />
      <rect x="40" y="116" width="70" height="10" rx="5" fill="#4b5563" />
      <rect x="40" y="140" width="70" height="10" rx="5" fill="#4b5563" />
      <rect x="40" y="164" width="70" height="10" rx="5" fill="#4b5563" />
      <rect x="40" y="188" width="70" height="10" rx="5" fill="#4b5563" />
      <rect
        x="150"
        y="84"
        width="100"
        height="56"
        rx="10"
        fill="#f4f5f6"
        stroke="#e5e7eb"
      />
      <rect x="266" y="84" width="100" height="56" rx="10" fill="#1f2937" />
      <rect
        x="382"
        y="84"
        width="100"
        height="56"
        rx="10"
        fill="#f4f5f6"
        stroke="#e5e7eb"
      />
      <rect x="162" y="98" width="48" height="8" rx="4" fill="#9ca3af" />
      <rect x="162" y="112" width="68" height="12" rx="6" fill="#111827" />
      <rect
        x="278"
        y="98"
        width="48"
        height="8"
        rx="4"
        fill="#ffffff"
        opacity="0.75"
      />
      <rect x="278" y="112" width="68" height="12" rx="6" fill="#ffffff" />
      <rect x="394" y="98" width="48" height="8" rx="4" fill="#9ca3af" />
      <rect x="394" y="112" width="68" height="12" rx="6" fill="#111827" />
      <rect
        x="150"
        y="160"
        width="210"
        height="180"
        rx="10"
        fill="#ffffff"
        stroke="#e5e7eb"
      />
      <rect x="166" y="176" width="80" height="10" rx="5" fill="#111827" />
      <rect x="176" y="290" width="26" height="36" rx="4" fill="#d1d5db" />
      <rect x="212" y="270" width="26" height="56" rx="4" fill="#1f2937" />
      <rect x="248" y="300" width="26" height="26" rx="4" fill="#d1d5db" />
      <rect x="284" y="252" width="26" height="74" rx="4" fill="#1f2937" />
      <rect x="320" y="278" width="26" height="48" rx="4" fill="#1f2937" />
      <rect
        x="376"
        y="160"
        width="106"
        height="180"
        rx="10"
        fill="#ffffff"
        stroke="#e5e7eb"
      />
      <circle
        cx="429"
        cy="238"
        r="36"
        fill="none"
        stroke="#1f2937"
        strokeWidth="12"
      />
      <circle
        cx="429"
        cy="238"
        r="36"
        fill="none"
        stroke="#f59e0b"
        strokeWidth="12"
        strokeDasharray="56 170"
        transform="rotate(-90 429 238)"
      />
      <rect x="404" y="292" width="50" height="10" rx="5" fill="#111827" />
      <rect x="410" y="308" width="38" height="8" rx="4" fill="#9ca3af" />
      <rect x="330" y="330" width="150" height="56" rx="10" fill="#1f2937" />
      <circle cx="356" cy="358" r="12" fill="#1f2937" />
      <rect x="378" y="350" width="84" height="8" rx="4" fill="#ffffff" />
      <rect x="378" y="364" width="60" height="8" rx="4" fill="#9ca3af" />
      <circle cx="480" cy="120" r="22" fill="#f59e0b" opacity="0.25" />
      <circle cx="60" cy="380" r="16" fill="#1f2937" opacity="0.25" />
    </svg>
  );
}

export function AuthIllustrationPage() {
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
            className="col-md-6 d-none d-md-flex flex-column justify-content-center p-4 p-lg-5"
            style={{ backgroundColor: "#f4f5f6" }}
          >
            <DashboardIllustration />
            <p
              className="text-center fw-semibold mt-3 mb-1"
              style={{ color: "#1f2937" }}
            >
              Your whole operation, one dashboard.
            </p>
            <p className="text-center text-muted small mb-0">
              Users, products, email, files and reports — set up in minutes.
            </p>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}
