import { AuthLayout } from "@/components/layout/AuthLayout";
import { AuthCardHeader } from "@/components/layout/AuthCardHeader";
import { LoginForm } from "@/features/auth/LoginForm";

/**
 * ANIMATED ILLUSTRATION PANEL — /login-animated.
 * Form on the left, a small looping animated illustration on the right:
 * floating shapes, a rising dot and growing chart bars, all animated SVG
 * (transform/opacity only, slow, reduced-motion respected — see
 * styles/app.scss). No GIF, no video. Below 768px the panel hides.
 */
function AnimatedIllustration() {
  return (
    <svg
      viewBox="0 0 520 420"
      className="w-100"
      role="img"
      aria-label="Animated illustration of the admin dashboard"
    >
      <g className="asb-auth-float">
        <circle cx="34" cy="34" r="20" fill="#1f2937" opacity="0.9" />
      </g>
      <g className="asb-auth-rise" style={{ animationDelay: "0.6s" }}>
        <circle cx="488" cy="32" r="14" fill="#ffffff" opacity="0.85" />
      </g>
      <g className="asb-auth-float" style={{ animationDelay: "1.2s" }}>
        <rect
          x="470"
          y="372"
          width="30"
          height="30"
          rx="8"
          fill="#1f2937"
          opacity="0.7"
        />
      </g>
      <g className="asb-auth-rise" style={{ animationDelay: "1.8s" }}>
        <circle cx="32" cy="388" r="12" fill="#f59e0b" opacity="0.8" />
      </g>
      <rect x="60" y="60" width="400" height="300" rx="14" fill="#ffffff" />
      <rect x="60" y="60" width="400" height="36" rx="14" fill="#f4f5f6" />
      <circle cx="84" cy="78" r="6" fill="#ef4444" />
      <circle cx="104" cy="78" r="6" fill="#f59e0b" />
      <circle cx="124" cy="78" r="6" fill="#22c55e" />
      <rect x="84" y="116" width="90" height="12" rx="6" fill="#111827" />
      <rect x="84" y="136" width="60" height="8" rx="4" fill="#9ca3af" />
      <g>
        <rect
          x="96"
          y="290"
          width="34"
          height="46"
          rx="4"
          fill="#d1d5db"
          className="asb-auth-bar"
        />
        <rect
          x="142"
          y="270"
          width="34"
          height="66"
          rx="4"
          fill="#1f2937"
          className="asb-auth-bar"
          style={{ animationDelay: "0.3s" }}
        />
        <rect
          x="188"
          y="300"
          width="34"
          height="36"
          rx="4"
          fill="#d1d5db"
          className="asb-auth-bar"
          style={{ animationDelay: "0.6s" }}
        />
        <rect
          x="234"
          y="250"
          width="34"
          height="86"
          rx="4"
          fill="#1f2937"
          className="asb-auth-bar"
          style={{ animationDelay: "0.9s" }}
        />
        <rect
          x="280"
          y="280"
          width="34"
          height="56"
          rx="4"
          fill="#1f2937"
          className="asb-auth-bar"
          style={{ animationDelay: "1.2s" }}
        />
      </g>
      <rect
        x="340"
        y="170"
        width="96"
        height="96"
        rx="10"
        fill="#f4f5f6"
        stroke="#e5e7eb"
      />
      <circle
        cx="388"
        cy="214"
        r="28"
        fill="none"
        stroke="#1f2937"
        strokeWidth="10"
      />
      <circle
        cx="388"
        cy="214"
        r="28"
        fill="none"
        stroke="#f59e0b"
        strokeWidth="10"
        strokeDasharray="44 132"
        transform="rotate(-90 388 214)"
      />
      <rect x="368" y="244" width="40" height="8" rx="4" fill="#111827" />
      <g className="asb-auth-float" style={{ animationDelay: "0.9s" }}>
        <rect x="330" y="290" width="110" height="44" rx="10" fill="#1f2937" />
        <circle cx="352" cy="312" r="10" fill="#1f2937" />
        <rect x="370" y="306" width="56" height="7" rx="3.5" fill="#ffffff" />
        <rect x="370" y="318" width="40" height="7" rx="3.5" fill="#9ca3af" />
      </g>
    </svg>
  );
}

export function AuthAnimatedPage() {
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
            style={{ backgroundColor: "#1f2937" }}
          >
            <AnimatedIllustration />
            <p className="text-center fw-semibold text-white mt-3 mb-1">
              Live numbers, while you work.
            </p>
            <p className="text-center small mb-0" style={{ color: "#9ca3af" }}>
              KPIs, charts and activity update as your team does.
            </p>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}
