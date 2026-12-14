import clsx from "clsx";

/**
 * ONE shared progress + loading kit — every progress bar, skeleton and
 * route-loading indicator in the starter renders through here, so the
 * animation, colour and accessibility are the same everywhere.
 *
 * - ProgressBar: determinate 0–100% (smooth width transition) or
 *   indeterminate (sliding segment, transform only).
 * - RouteProgressBar: thin fixed top bar shown while a lazy page loads
 *   or the route changes.
 * - TableSkeleton / CardSkeleton / ChartSkeleton / PageSkeleton: skeleton
 *   screens (opacity shimmer via .asb-skeleton) for tables, cards, charts
 *   and whole pages — never a blank table or a bare spinner on a page.
 *
 * Animations are transform/opacity only, 200–300ms, and disabled under
 * prefers-reduced-motion (see styles/app.scss).
 */

export type ProgressTone =
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "secondary";

export function ProgressBar({
  value,
  indeterminate = false,
  tone = "primary",
  size = "md",
  label,
  showPercent = false,
  className,
}: {
  /** 0–100. Ignored when indeterminate. */
  value?: number;
  /** Sliding segment for work with no known total (sending, parsing). */
  indeterminate?: boolean;
  tone?: ProgressTone;
  size?: "sm" | "md";
  label?: string;
  showPercent?: boolean;
  className?: string;
}) {
  const clamped = Math.min(100, Math.max(0, value ?? 0));
  return (
    <div className={className}>
      {(label || (showPercent && !indeterminate)) && (
        <div className="d-flex justify-content-between small text-muted mb-1">
          <span>{label}</span>
          {showPercent && !indeterminate && <span>{clamped}%</span>}
        </div>
      )}
      <div
        className={clsx("progress", size === "sm" && "asb-progress-sm")}
        role="progressbar"
        aria-valuenow={indeterminate ? undefined : clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Loading"}
      >
        {indeterminate ? (
          <div className="asb-progress-indeterminate asb-progress-bar" />
        ) : (
          <div
            className={clsx(
              "asb-progress-bar",
              tone !== "primary" && `bg-${tone}`,
            )}
            style={{ width: `${clamped}%` }}
          />
        )}
      </div>
    </div>
  );
}

/** Thin fixed bar pinned to the top of the viewport while a route loads. */
export function RouteProgressBar() {
  return (
    <div
      className="asb-route-progress"
      role="progressbar"
      aria-label="Loading page"
    >
      <div className="asb-progress-indeterminate asb-progress-bar" />
    </div>
  );
}

function ShimmerBar({ width = "100%", height = 14 }: { width?: string; height?: number }) {
  return (
    <div
      className="asb-skeleton rounded placeholder"
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}

/** Skeleton rows in place of a table body while its data loads. */
export function TableSkeleton({
  rows = 8,
  columns = 5,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <div role="status" aria-label="Loading table">
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="d-flex gap-3 py-2 border-bottom">
          {Array.from({ length: columns }, (_, col) => (
            <ShimmerBar
              key={col}
              width={col === 0 ? "28%" : `${Math.max(8, 72 / (columns - 1))}%`}
              height={14}
            />
          ))}
        </div>
      ))}
      <span className="visually-hidden">Loading…</span>
    </div>
  );
}

/** Skeleton for one KPI/stat card. */
export function CardSkeleton() {
  return (
    <div className="card shadow-sm h-100" role="status" aria-label="Loading card">
      <div className="card-body">
        <ShimmerBar width="40%" height={12} />
        <div className="my-2">
          <ShimmerBar width="60%" height={22} />
        </div>
        <ShimmerBar width="70%" height={12} />
      </div>
    </div>
  );
}

/** Skeleton for a chart card. */
export function ChartSkeleton({ height = 300 }: { height?: number }) {
  return (
    <div className="card shadow-sm" role="status" aria-label="Loading chart">
      <div className="card-body">
        <ShimmerBar width="30%" height={16} />
        <div className="mt-3 d-flex align-items-end gap-2" style={{ height }}>
          {[55, 80, 45, 90, 65, 100, 70, 85].map((h, i) => (
            <div
              key={i}
              className="asb-skeleton rounded flex-grow-1"
              style={{ height: `${h}%` }}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Whole-page skeleton: title + KPI row + chart, used while a lazy page loads. */
export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading page">
      <ShimmerBar width="220px" height={24} />
      <div className="mt-2 mb-3">
        <ShimmerBar width="320px" height={14} />
      </div>
      <div className="row g-3 mb-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="col-12 col-sm-6 col-xl-3">
            <CardSkeleton />
          </div>
        ))}
      </div>
      <ChartSkeleton height={220} />
      <span className="visually-hidden">Loading…</span>
    </div>
  );
}
