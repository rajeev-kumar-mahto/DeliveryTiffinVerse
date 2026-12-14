import { Moon, Sun } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { appConfig } from "@/config/app";
import { GovAuthLayout } from "@/components/layout/GovAuthLayout";
import { useUiStore } from "@/lib/store/ui";
import { useBrandingStore } from "@/lib/store/branding";
import { resolveTheme } from "@/lib/theme";
import { BackgroundAnimation } from "@/components/ui/BackgroundAnimation";
import { LogoMark } from "@/components/ui/LogoMark";

export function AuthLayout({
  children,
  maxWidth = 420,
}: {
  children: ReactNode;
  maxWidth?: number;
}) {
  /* Gov default: every auth page (register, forgot/reset, verify OTP, 2FA)
     gets the same government header + footer as the gov login — form
     centred, no photo panel. */
  if (appConfig.authLayout === "gov") {
    return <GovAuthLayout maxWidth={maxWidth}>{children}</GovAuthLayout>;
  }
  const theme = useUiStore((state) => state.theme);
  const toggleTheme = useUiStore((state) => state.toggleTheme);
  const brandName = useBrandingStore((state) => state.appName);

  return (
    <div className="asb-auth-page min-vh-100 d-flex flex-column position-relative overflow-hidden">
      <BackgroundAnimation variant="auth" />
      <header className="position-relative" style={{ zIndex: 1 }}>
        <div className="container d-flex align-items-center justify-content-between py-3">
          <Link
            to="/login"
            className="d-flex align-items-center gap-2 text-decoration-none text-body"
          >
            <LogoMark size={32} />
            <span className="fw-bold fs-5">{brandName}</span>
          </Link>
          <button
            type="button"
            className="btn btn-light"
            aria-label="Toggle theme"
            onClick={toggleTheme}
          >
            {resolveTheme(theme) === "light" ? (
              <Moon size={18} />
            ) : (
              <Sun size={18} />
            )}
          </button>
        </div>
      </header>
      <main
        className="flex-grow-1 d-flex align-items-center justify-content-center px-3 py-4 position-relative"
        style={{ zIndex: 1 }}
      >
        <div className="w-100" style={{ maxWidth }}>
          {children}
        </div>
      </main>
      <footer
        className="position-relative border-top py-3"
        style={{ zIndex: 1 }}
      >
        <div className="container d-flex flex-wrap align-items-center justify-content-between gap-2 small text-muted">
          <span>
            © {new Date().getFullYear()} {brandName}. All rights reserved.
          </span>
          <span className="d-flex gap-3">
            <Link to="/starter" className="text-muted text-decoration-none">
              Starter
            </Link>
            <Link to="/privacy" className="text-muted text-decoration-none">
              Privacy
            </Link>
            <Link to="/terms" className="text-muted text-decoration-none">
              Terms
            </Link>
          </span>
        </div>
      </footer>
    </div>
  );
}
