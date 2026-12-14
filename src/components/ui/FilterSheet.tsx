import type { ReactNode } from "react";
import { useEffect } from "react";
import { formatCount } from "@/lib/utils/format";

export interface ActiveFilter {
  key: string;
  label: string;
  value: string;
}

export function FilterChips({
  filters,
  onRemove,
  onClearAll,
}: {
  filters: ActiveFilter[];
  onRemove: (key: string) => void;
  onClearAll: () => void;
}) {
  if (filters.length === 0) return null;
  return (
    <div
      className="d-flex flex-wrap align-items-center gap-2 mb-3"
      aria-label="Active filters"
    >
      {filters.map((filter) => (
        <span
          key={filter.key}
          className="badge text-bg-primary d-inline-flex align-items-center gap-1"
        >
          {filter.label}: {filter.value}
          <button
            type="button"
            className="btn-close btn-close-white p-0"
            style={{ fontSize: 9 }}
            aria-label={`Remove ${filter.label} filter`}
            onClick={() => onRemove(filter.key)}
          />
        </span>
      ))}
      <button
        type="button"
        className="btn btn-sm btn-link"
        onClick={onClearAll}
      >
        Clear all
      </button>
    </div>
  );
}

export function FilterSheet({
  open,
  title,
  activeCount,
  onClose,
  onApply,
  onClear,
  children,
}: {
  open: boolean;
  title: string;
  activeCount: number;
  onClose: () => void;
  onApply: () => void;
  onClear: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      className="offcanvas offcanvas-end show"
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      style={{ width: 380, maxWidth: "92vw", visibility: "visible" }}
    >
      <div className="offcanvas-header">
        <h5 className="offcanvas-title d-flex align-items-center gap-2">
          {title}
          {activeCount > 0 && (
            <span className="badge text-bg-primary">{activeCount}</span>
          )}
        </h5>
        <button
          type="button"
          className="btn-close"
          aria-label="Close filters"
          onClick={onClose}
        />
      </div>
      <div className="offcanvas-body">{children}</div>
      <div className="offcanvas-footer border-top p-3 d-flex gap-2">
        <button
          type="button"
          className="btn btn-outline-secondary flex-grow-1"
          onClick={onClear}
        >
          Clear all
        </button>
        <button
          type="button"
          className="btn btn-primary flex-grow-1"
          onClick={onApply}
        >
          Apply filters
        </button>
      </div>
      <div
        className="modal-backdrop fade show"
        onClick={onClose}
        aria-hidden="true"
      />
    </div>
  );
}

export function FilterButton({
  activeCount,
  onClick,
}: {
  activeCount: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="btn btn-outline-secondary position-relative"
      onClick={onClick}
    >
      Filters
      {activeCount > 0 && (
        <span className="asb-count-badge text-bg-primary">
          {formatCount(activeCount)}
        </span>
      )}
    </button>
  );
}
