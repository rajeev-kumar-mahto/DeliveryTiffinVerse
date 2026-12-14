import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import clsx from "clsx";

type Variant =
  | "primary"
  | "secondary"
  | "success"
  | "danger"
  | "warning"
  | "info"
  | "outline-primary"
  | "outline-secondary"
  | "outline-success"
  | "outline-danger"
  | "outline-warning"
  | "outline-info"
  | "dark"
  | "link"
  // Semantic action variants — ready-made styles for the cases admin apps
  // actually build. Each is one prop to use (variant="approve") and maps
  // onto the flat palette; aliases share a tone by design.
  | "approve"
  | "reject"
  | "deny"
  | "warn"
  | "save"
  | "cancel"
  | "delete"
  | "publish"
  | "archive"
  | "export";

const VARIANT_CLASS: Record<Variant, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  success: "btn-success",
  danger: "btn-danger",
  warning: "btn-warning",
  info: "btn-info",
  "outline-primary": "btn-outline-primary",
  "outline-secondary": "btn-outline-secondary",
  "outline-success": "btn-outline-success",
  "outline-danger": "btn-outline-danger",
  "outline-warning": "btn-outline-warning",
  "outline-info": "btn-outline-info",
  dark: "btn-dark",
  link: "btn-link",
  approve: "btn-success",
  reject: "btn-danger",
  deny: "btn-outline-danger",
  warn: "btn-warning",
  save: "btn-primary",
  cancel: "btn-secondary",
  delete: "btn-danger",
  publish: "btn-info",
  archive: "btn-outline-secondary",
  export: "btn-outline-primary",
};

/* Icon sizes for buttons — icons were rendering too small at 14–16px.
   Defaults are tied to the button size so a plain <Button icon={Save}>
   already reads well; iconSize overrides when a demo needs it. */
export const BUTTON_ICON_SIZE = { sm: 16, md: 18, lg: 20 } as const;
export type ButtonIconSize = keyof typeof BUTTON_ICON_SIZE;

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: "sm" | "lg";
  loading?: boolean;
  /** Leading (or trailing) icon — pass the Lucide component, not an element. */
  icon?: LucideIcon;
  iconPosition?: "start" | "end";
  iconSize?: ButtonIconSize;
}

export function Button({
  variant = "primary",
  size,
  loading,
  icon: Icon,
  iconPosition = "start",
  iconSize,
  className,
  children,
  disabled,
  ...rest
}: ButtonProps) {
  const iconPx =
    BUTTON_ICON_SIZE[iconSize ?? (size === "sm" ? "sm" : size === "lg" ? "lg" : "md")];
  const iconNode = Icon ? (
    <Icon size={iconPx} className="flex-shrink-0" aria-hidden="true" />
  ) : null;
  return (
    <button
      type="button"
      className={clsx(
        "btn",
        VARIANT_CLASS[variant],
        size && `btn-${size}`,
        Icon && "d-inline-flex align-items-center gap-2",
        className,
      )}
      disabled={disabled || loading}
      {...rest}
    >
      {loading && (
        <span
          className="spinner-border spinner-border-sm me-2"
          role="status"
          aria-hidden="true"
        />
      )}
      {iconPosition === "start" && iconNode}
      {children}
      {iconPosition === "end" && iconNode}
    </button>
  );
}

export function Card({
  title,
  subtitle,
  actions,
  children,
  className,
  flat,
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  flat?: boolean;
}) {
  return (
    <div className={clsx("card", !flat && "shadow-sm", className)}>
      {(title || actions) && (
        <div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div style={{ minWidth: 0 }}>
            {title && <h5 className="card-title mb-0">{title}</h5>}
            {subtitle && <div className="text-muted small">{subtitle}</div>}
          </div>
          {actions}
        </div>
      )}
      <div className="card-body">{children}</div>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-3">
      <div>
        <h1 className="h3 mb-0 fw-bold">{title}</h1>
        {subtitle && <p className="text-muted mb-0">{subtitle}</p>}
      </div>
      {actions && <div className="d-flex gap-2">{actions}</div>}
    </div>
  );
}

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <div
      className="d-flex align-items-center gap-2 py-5 justify-content-center text-muted"
      role="status"
    >
      <span className="spinner-border" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({
  title,
  message,
  action,
  icon: Icon,
}: {
  title: string;
  message?: string;
  action?: ReactNode;
  icon?: LucideIcon;
}) {
  return (
    <div className="text-center py-5">
      {Icon && (
        <span className="asb-stat-icon mb-3">
          <Icon size={22} />
        </span>
      )}
      <h5>{title}</h5>
      {message && <p className="text-muted">{message}</p>}
      {action}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      className="alert alert-danger d-flex align-items-center justify-content-between gap-3"
      role="alert"
    >
      <span>{message}</span>
      {onRetry && (
        <button
          type="button"
          className="btn btn-sm btn-outline-danger"
          onClick={onRetry}
        >
          Retry
        </button>
      )}
    </div>
  );
}

/** Scrollable region with the thin theme-aware scrollbar. */
export function ScrollArea({
  children,
  className,
  height,
}: {
  children: ReactNode;
  className?: string;
  height?: number | string;
}) {
  return (
    <div
      className={clsx("asb-scroll-area", className)}
      style={height !== undefined ? { height } : undefined}
    >
      {children}
    </div>
  );
}
