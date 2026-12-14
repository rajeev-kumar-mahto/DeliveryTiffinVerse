import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  RotateCcw,
  Settings2,
} from "lucide-react";
import {
  DASHBOARD_WIDGET_LABELS,
  type DashboardLayout,
  type DashboardWidgetId,
} from "@/features/dashboard-widgets/layout";

interface CustomizeMenuProps {
  layout: DashboardLayout;
  onToggle: (id: DashboardWidgetId) => void;
  onMove: (id: DashboardWidgetId, direction: "up" | "down") => void;
  onReset: () => void;
}

/**
 * "Customise" menu for the dashboard: show/hide each widget, reorder with
 * up/down buttons, and reset the layout. The same actions also live on each
 * widget's own toolbar; this menu is the one place that lists hidden
 * widgets so they can be brought back.
 */
export function CustomizeMenu({
  layout,
  onToggle,
  onMove,
  onReset,
}: CustomizeMenuProps) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointerDown = (event: MouseEvent) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open ]);

  return (
    <div className="position-relative" ref={panelRef}>
      <button
        type="button"
        className="btn btn-outline-secondary"
        aria-label="Customise dashboard"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((current) => !current)}
      >
        <Settings2 size={16} className="me-1" aria-hidden="true" />
        Customise
      </button>
      {open && (
        <div
          className="card shadow position-absolute end-0 mt-2 p-2"
          role="menu"
          aria-label="Customise dashboard"
          style={{
            zIndex: 1050,
            minWidth: 260,
            maxWidth: "calc(100vw - 2rem)",
          }}
        >
          <div className="px-2 pt-1 pb-2">
            <div className="fw-semibold small">Dashboard widgets</div>
            <div className="text-muted small">
              Show, hide and reorder the blocks below.
            </div>
          </div>
          <ul className="list-unstyled mb-2">
            {layout.order.map((id, index) => {
              const visible = !layout.hidden.includes(id);
              return (
                <li
                  key={id}
                  className="d-flex align-items-center gap-1 py-1 px-2"
                >
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost-secondary"
                    aria-label={`${visible ? "Hide" : "Show"} ${DASHBOARD_WIDGET_LABELS[id]}`}
                    aria-pressed={visible}
                    onClick={() => onToggle(id)}
                  >
                    {visible ? (
                      <Eye size={16} aria-hidden="true" />
                    ) : (
                      <EyeOff size={16} aria-hidden="true" />
                    )}
                  </button>
                  <span
                    className={`flex-grow-1 small text-truncate ${visible ? "" : "text-muted text-decoration-line-through"}`}
                  >
                    {DASHBOARD_WIDGET_LABELS[id]}
                  </span>
                  <span className="btn-group btn-group-sm" role="group">
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      aria-label={`Move ${DASHBOARD_WIDGET_LABELS[id]} up`}
                      disabled={index === 0}
                      onClick={() => onMove(id, "up")}
                    >
                      <ChevronUp size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      aria-label={`Move ${DASHBOARD_WIDGET_LABELS[id]} down`}
                      disabled={index === layout.order.length - 1}
                      onClick={() => onMove(id, "down")}
                    >
                      <ChevronDown size={14} aria-hidden="true" />
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="d-flex justify-content-between gap-2 border-top pt-2 px-2 pb-1">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={() => {
                onReset();
                setOpen(false);
              }}
            >
              <RotateCcw size={14} className="me-1" aria-hidden="true" />
              Reset layout
            </button>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => setOpen(false)}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
