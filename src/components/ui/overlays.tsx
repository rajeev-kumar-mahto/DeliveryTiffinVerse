import { useEffect } from "react";
import type { ReactNode } from "react";
import clsx from "clsx";
import { ConfirmModal } from "@/components/ui/Modal";

export function Drawer({
  open,
  title,
  onClose,
  children,
  side = "end",
  width = 420,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  side?: "start" | "end";
  width?: number;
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
    <>
      <div
        className="modal-backdrop fade show"
        onClick={onClose}
        aria-hidden="true"
        style={{ zIndex: 1040 }}
      />
      <div
        className={clsx("offcanvas", `offcanvas-${side}`, "show")}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={{ width, visibility: "visible" }}
      >
        <div className="offcanvas-header">
          <h5 className="offcanvas-title">{title}</h5>
          <button
            type="button"
            className="btn-close"
            aria-label="Close"
            onClick={onClose}
          />
        </div>
        <div className="offcanvas-body">{children}</div>
      </div>
    </>
  );
}

export function DeleteConfirmDialog(props: {
  open: boolean;
  title: string;
  message: string;
  onClose: () => void;
  onConfirm: () => void;
  loading?: boolean;
}) {
  return <ConfirmModal {...props} />;
}
