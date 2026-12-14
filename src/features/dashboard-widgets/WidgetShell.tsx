import type { DragEvent, ReactNode } from "react";
import { ChevronDown, ChevronUp, EyeOff, GripVertical } from "lucide-react";
import type { DashboardWidgetId } from "@/features/dashboard-widgets/layout";

interface WidgetShellProps {
  id: DashboardWidgetId;
  title: string;
  isFirst: boolean;
  isLast: boolean;
  onMove: (id: DashboardWidgetId, direction: "up" | "down") => void;
  onHide: (id: DashboardWidgetId) => void;
  onDropOn: (draggedId: DashboardWidgetId, targetId: DashboardWidgetId) => void;
  children: ReactNode;
}

/**
 * Frame around one dashboard widget: a slim toolbar with a drag handle
 * (HTML5 drag-and-drop), up/down buttons (the reliable path on mobile,
 * where drag is awkward) and a hide button. The toolbar is deliberately
 * small and muted so the dashboard keeps its existing look.
 */
export function WidgetShell({
  id,
  title,
  isFirst,
  isLast,
  onMove,
  onHide,
  onDropOn,
  children,
}: WidgetShellProps) {
  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const draggedId = event.dataTransfer.getData("text/plain") as DashboardWidgetId;
    if (draggedId && draggedId !== id) onDropOn(draggedId, id);
  };

  return (
    <div
      className="asb-widget"
      data-widget-id={id}
      onDragOver={(event) => event.preventDefault()}
      onDrop={handleDrop}
    >
      <div className="d-flex align-items-center gap-1 mb-2">
        <span
          draggable
          role="button"
          tabIndex={0}
          aria-label={`Drag ${title} to reorder`}
          title="Drag to reorder"
          className="text-muted d-inline-flex align-items-center px-1"
          style={{ cursor: "grab", touchAction: "none" }}
          onDragStart={(event) => {
            event.dataTransfer.setData("text/plain", id);
            event.dataTransfer.effectAllowed = "move";
          }}
        >
          <GripVertical size={16} aria-hidden="true" />
        </span>
        <span className="text-muted small fw-semibold flex-grow-1 text-truncate">
          {title}
        </span>
        <span className="btn-group btn-group-sm" role="group" aria-label={`${title} layout controls`}>
          <button
            type="button"
            className="btn btn-outline-secondary"
            aria-label={`Move ${title} up`}
            disabled={isFirst}
            onClick={() => onMove(id, "up")}
          >
            <ChevronUp size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary"
            aria-label={`Move ${title} down`}
            disabled={isLast}
            onClick={() => onMove(id, "down")}
          >
            <ChevronDown size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary"
            aria-label={`Hide ${title}`}
            onClick={() => onHide(id)}
          >
            <EyeOff size={14} aria-hidden="true" />
          </button>
        </span>
      </div>
      {children}
    </div>
  );
}
