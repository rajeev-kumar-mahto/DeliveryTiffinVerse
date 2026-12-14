import { useEffect, useRef, useState } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import clsx from "clsx";

export type AlertTone = "info" | "success" | "warning" | "error";

const TONE: Record<
  AlertTone,
  { Icon: typeof Info; color: string; label: string }
> = {
  info: { Icon: Info, color: "#2563EB", label: "Info" },
  success: { Icon: CheckCircle2, color: "#16A34A", label: "Success" },
  warning: { Icon: AlertTriangle, color: "#D97706", label: "Warning" },
  error: { Icon: AlertCircle, color: "#DC2626", label: "Error" },
};

/**
 * SweetAlert-style full-screen alert: a centred card on a dimmed overlay
 * with a big type icon, title, message and a primary button. Same icon
 * language as the toasts (blue info / green success / amber warning /
 * red error), flat colours only — no gradients or glow.
 *
 * Focus is moved into the card on open, Tab cycles inside it, and focus
 * returns to the trigger on close (same pattern as Modal). Every dismiss
 * path reports the "Don't show this again" checkbox state to onClose.
 */
export function FullScreenAlert({
  open,
  title,
  message,
  tone = "info",
  primaryLabel = "Got it",
  secondaryLabel,
  onPrimary,
  onSecondary,
  onClose,
  dismissOnOverlayClick = true,
  dismissOnEscape = true,
  showDontShowAgain = false,
  onDontShowAgainChange,
}: {
  open: boolean;
  title: string;
  /** Rich HTML message (same content as the broadcast preview). */
  message: string;
  tone?: AlertTone;
  primaryLabel?: string;
  secondaryLabel?: string;
  onPrimary?: () => void;
  onSecondary?: () => void;
  onClose: (dontShowAgain: boolean) => void;
  dismissOnOverlayClick?: boolean;
  dismissOnEscape?: boolean;
  showDontShowAgain?: boolean;
  onDontShowAgainChange?: (checked: boolean) => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const dontShowAgainRef = useRef(dontShowAgain);
  dontShowAgainRef.current = dontShowAgain;

  useEffect(() => {
    if (!open) return;
    setDontShowAgain(false);
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    // Focus the primary action (SweetAlert-style), not the card itself.
    cardRef.current
      ?.querySelector<HTMLElement>(".btn-primary")
      ?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (dismissOnEscape) onCloseRef.current(dontShowAgainRef.current);
        return;
      }
      if (event.key !== "Tab" || !cardRef.current) return;
      const focusable = cardRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus();
    };
  }, [open, dismissOnEscape]);

  if (!open) return null;
  const { Icon, color, label } = TONE[tone];
  const close = () => onClose(dontShowAgain);
  return (
    <div
      className="asb-fullscreen-alert-overlay"
      onClick={() => {
        if (dismissOnOverlayClick) close();
      }}
    >
      <div
        ref={cardRef}
        className="asb-fullscreen-alert"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="asb-fullscreen-alert-title"
        aria-describedby="asb-fullscreen-alert-message"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="btn-close"
          aria-label="Close alert"
          onClick={close}
        />
        <span
          className={clsx("asb-fullscreen-alert-icon", `asb-alert-icon-${tone}`)}
          aria-hidden="true"
        >
          <Icon size={36} color={color} />
          <span className="visually-hidden">{label}</span>
        </span>
        <h2 id="asb-fullscreen-alert-title" className="h5 mb-2">
          {title}
        </h2>
        <div
          id="asb-fullscreen-alert-message"
          className="asb-fullscreen-alert-message text-muted mb-3"
          dangerouslySetInnerHTML={{ __html: message }}
        />
        <div className="d-flex flex-column flex-sm-row gap-2 justify-content-center">
          {secondaryLabel && (
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => {
                onSecondary?.();
                close();
              }}
            >
              {secondaryLabel}
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onPrimary?.();
              close();
            }}
          >
            {primaryLabel}
          </button>
        </div>
        {showDontShowAgain && (
          <div className="form-check d-inline-flex mt-3">
            <input
              type="checkbox"
              className="form-check-input"
              id="asb-fullscreen-alert-mute"
              checked={dontShowAgain}
              onChange={(event) => {
                setDontShowAgain(event.target.checked);
                onDontShowAgainChange?.(event.target.checked);
              }}
            />
            <label
              className="form-check-label small text-muted"
              htmlFor="asb-fullscreen-alert-mute"
            >
              Don&rsquo;t show this again
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
