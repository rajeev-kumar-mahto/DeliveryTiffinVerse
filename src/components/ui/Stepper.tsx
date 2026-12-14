import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import clsx from 'clsx'

/**
 * Stepper — three styles, one component:
 * - "bar": thin progress bars under each label (default).
 * - "numbered": numbered circles joined by a progress line; completed steps
 *   show a check, the current step is filled, later steps are clickable
 *   only via onStep (and only up to the current step).
 * - "vertical": the same numbered circles stacked vertically.
 */
export function Stepper({
  steps,
  current,
  onStep,
  variant = "bar",
}: {
  steps: { id: string; label: string; description?: string }[];
  current: number;
  onStep?: (index: number) => void;
  variant?: "bar" | "numbered" | "vertical";
}) {
  if (variant === "numbered" || variant === "vertical") {
    const progressPct = steps.length > 1 ? (current / (steps.length - 1)) * 100 : 100;
    return (
      <div className="position-relative mb-4">
        {variant === "numbered" && (
          <span className="position-absolute bg-secondary-subtle rounded" style={{ top: 15, left: 16, right: 16, height: 2 }} aria-hidden="true">
            <span
              className="d-block bg-success rounded h-100"
              style={{ width: `${progressPct}%`, transition: "width 0.3s ease" }}
            />
          </span>
        )}
        <ol
          className={clsx(
            "list-unstyled mb-0 position-relative",
            variant === "vertical" ? "d-flex flex-column gap-0" : "d-flex gap-2",
          )}
          aria-label="Progress"
        >
          {steps.map((step, index) => {
            const done = index < current;
            const active = index === current;
            const clickable = Boolean(onStep) && index <= current;
            return (
              <li
                key={step.id}
                className={clsx(variant === "vertical" ? "d-flex gap-3 pb-3 position-relative" : "text-center")}
                style={variant === "vertical" ? undefined : { flex: "1 1 0", minWidth: 0 }}
              >
                {variant === "vertical" && index < steps.length - 1 && (
                  <span
                    className={clsx("position-absolute", done ? "bg-success" : "bg-secondary-subtle")}
                    style={{ left: 15, top: 34, bottom: 0, width: 2 }}
                    aria-hidden="true"
                  />
                )}
                <button
                  type="button"
                  className={clsx(
                    "btn p-0 border-0 bg-transparent d-flex align-items-center gap-2 min-w-0",
                    variant === "vertical" ? "text-start" : "w-100 flex-column mx-auto",
                  )}
                  style={{ minWidth: 0 }}
                  disabled={!clickable}
                  onClick={() => onStep?.(index)}
                  aria-current={active ? "step" : undefined}
                >
                  <span
                    className={clsx(
                      "rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0 fw-semibold border border-2 border-white",
                      done ? "bg-success text-white" : active ? "bg-primary text-white" : "bg-secondary-subtle text-muted",
                    )}
                    style={{ width: 32, height: 32, fontSize: 14 }}
                  >
                    {done ? <Check size={16} /> : index + 1}
                  </span>
                  <span className="text-start text-wrap min-w-0 w-100">
                    <span className={clsx("d-block small text-break text-wrap", active ? "fw-semibold text-primary" : done ? "text-body" : "text-muted")}>
                      {step.label}
                    </span>
                    {step.description && (
                      <span className="d-block small text-muted text-break text-wrap">{step.description}</span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }
  return (
    <ol className="d-flex list-unstyled gap-2 mb-4" aria-label="Progress">
      {steps.map((step, index) => (
        <li key={step.id} style={{ flex: "1 1 0", minWidth: 0 }}>
          <button type="button" className="btn w-100 p-0 border-0 bg-transparent text-start min-w-0" style={{ minWidth: 0 }} disabled={!onStep || index > current} onClick={() => onStep?.(index)}>
            <span className={clsx('d-block rounded mb-1', index < current ? 'bg-success' : index === current ? 'bg-primary' : 'bg-secondary-subtle')} style={{ height: 4 }} />
            <span className={clsx('small d-flex align-items-center gap-1 text-break text-wrap', index === current ? 'fw-semibold text-primary' : 'text-muted')}>
              {index < current && <Check size={13} />}
              {index + 1}. {step.label}
            </span>
          </button>
        </li>
      ))}
    </ol>
  )
}

export function WizardShell({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div>
      <h5 className="mb-1">{title}</h5>
      {subtitle && <p className="text-muted small">{subtitle}</p>}
      <div className="py-2">{children}</div>
      <div className="d-flex justify-content-between gap-2 pt-3 border-top">{footer}</div>
    </div>
  )
}
