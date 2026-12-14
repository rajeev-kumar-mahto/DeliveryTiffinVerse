import { Moon, Sun } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { appConfig } from "@/config/app";
import { GOV_FONT_SIZE_LABELS, useGovFontSize } from "@/lib/govFontSize";
import { useUiStore } from "@/lib/store/ui";
import { resolveTheme } from "@/lib/theme";

/**
 * Government-style auth shell — the shared header + footer for the `gov`
 * login layout and for every other auth page when `authLayout` is `gov`.
 * Header: Indian flag + Emblem of India + org/department lines, ACCESSIBILITY
 * A−/A/A+ text-size controls (they really resize the page) and the dark-mode
 * toggle. Footer: the `gov.footerLine` from config. Flat colours only; the
 * only image is the emblem (the login hero photo lives in AuthGovPage).
 * Below 768px the hero panel hides and the header condenses (department
 * line + ACCESSIBILITY label hidden, controls stay compact).
 */

/** Small inline Indian flag: saffron / white / green with a navy chakra. */
export function IndianFlag({ width = 30 }: { width?: number }) {
  const spokes = Array.from({ length: 12 }, (_, i) => {
    const angle = (i * 30 * Math.PI) / 180;
    const x2 = 15 + 5.2 * Math.sin(angle);
    const y2 = 10 + 5.2 * Math.cos(angle);
    return (
      <line
        key={i}
        x1="15"
        y1="10"
        x2={x2}
        y2={y2}
        stroke="#06038d"
        strokeWidth="0.5"
      />
    );
  });
  return (
    <svg
      width={width}
      height={(width * 2) / 3}
      viewBox="0 0 30 20"
      role="img"
      aria-label="Flag of India"
      className="flex-shrink-0 rounded-1 border"
    >
      <rect width="30" height="6.67" fill="#ff9933" />
      <rect y="6.67" width="30" height="6.66" fill="#ffffff" />
      <rect y="13.33" width="30" height="6.67" fill="#138808" />
      <circle cx="15" cy="10" r="3.1" fill="none" stroke="#06038d" strokeWidth="0.7" />
      <circle cx="15" cy="10" r="0.7" fill="#06038d" />
      {spokes}
    </svg>
  );
}

export function GovAuthHeader() {
  const gov = appConfig.gov;
  const theme = useUiStore((state) => state.theme);
  const toggleTheme = useUiStore((state) => state.toggleTheme);
  const { fontIdx, setFontIdx } = useGovFontSize();

  return (
    <header className="asb-gov-header border-bottom">
      <div className="asb-gov-header-inner d-flex align-items-center justify-content-between gap-2 px-3 px-md-4 py-2">
        <Link
          to="/login"
          className="d-flex align-items-center gap-2 text-decoration-none text-body min-w-0"
        >
          <IndianFlag />
          <img
            src="/emblem.svg"
            alt="Emblem of India"
            className="asb-gov-emblem flex-shrink-0"
          />
          <span className="d-flex flex-column lh-sm min-w-0">
            <span className="fw-bold small text-truncate">{gov.orgName}</span>
            <span className="text-muted small d-none d-md-block text-truncate">
              {gov.department}
            </span>
          </span>
        </Link>
        <div className="d-flex align-items-center gap-1 gap-md-2 flex-shrink-0">
          <span
            className="text-muted small fw-semibold d-none d-sm-inline text-uppercase"
            style={{ letterSpacing: "0.08em" }}
          >
            Accessibility
          </span>
          <div
            className="d-flex align-items-center"
            role="group"
            aria-label="Text size"
          >
            {GOV_FONT_SIZE_LABELS.map((label, i) => (
              <button
                key={label}
                type="button"
                className={`btn btn-sm asb-gov-font-btn ${fontIdx === i ? "active" : ""}`}
                onClick={() => setFontIdx(i)}
                aria-pressed={fontIdx === i}
                aria-label={`Text size ${label}`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-sm btn-light asb-gov-theme-btn"
            aria-label="Toggle theme"
            onClick={toggleTheme}
          >
            {resolveTheme(theme) === "light" ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>
      </div>
    </header>
  );
}

export function GovAuthFooter() {
  return (
    <footer className="asb-gov-footer border-top py-3">
      <div className="container text-center small text-muted">
        <span>{appConfig.gov.footerLine}</span>
        <span className="d-flex justify-content-center gap-3 mt-1">
          <Link to="/privacy" className="text-muted text-decoration-none">
            Privacy
          </Link>
          <Link to="/terms" className="text-muted text-decoration-none">
            Terms
          </Link>
        </span>
      </div>
    </footer>
  );
}

export function GovAuthLayout({
  children,
  hero,
  maxWidth = 420,
}: {
  children: ReactNode;
  /** Left photo panel (login only). Without it the form is centred. */
  hero?: ReactNode;
  maxWidth?: number;
}) {
  return (
    <div className="asb-gov-auth min-vh-100 d-flex flex-column overflow-hidden">
      <GovAuthHeader />
      <main className="flex-grow-1 d-flex flex-column">
        {hero ? (
          <div className="row g-0 flex-grow-1">
            <div className="col-md-6 d-none d-md-block position-relative overflow-hidden">
              {hero}
            </div>
            <div className="col-12 col-md-6 d-flex align-items-center justify-content-center px-3 py-4">
              <div className="w-100" style={{ maxWidth: 440 }}>
                {children}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-grow-1 d-flex align-items-center justify-content-center px-3 py-4">
            <div className="w-100" style={{ maxWidth }}>
              {children}
            </div>
          </div>
        )}
      </main>
      <GovAuthFooter />
    </div>
  );
}
