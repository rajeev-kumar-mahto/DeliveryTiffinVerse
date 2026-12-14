import { useEffect, useRef, useState } from "react";
import { Bell, Check, Volume2, VolumeX, X } from "lucide-react";
import clsx from "clsx";
import { useNotificationsStore } from "@/lib/store/notifications";
import { useUiStore } from "@/lib/store/ui";
import { ConfirmModal } from "@/components/ui/Modal";
import { formatCount, formatDateTime } from "@/lib/utils/format";

export function NotificationCentre() {
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const items = useNotificationsStore((state) => state.items);
  const unreadCount = useNotificationsStore((state) => state.unreadCount);
  const markAllRead = useNotificationsStore((state) => state.markAllRead);
  const notificationSound = useUiStore((state) => state.notificationSound);
  const setNotificationSound = useUiStore(
    (state) => state.setNotificationSound,
  );
  const markRead = useNotificationsStore((state) => state.markRead);
  const dismiss = useNotificationsStore((state) => state.dismiss);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node))
        setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <div className="position-relative" ref={ref}>
      <button
        type="button"
        className="btn asb-icon-btn position-relative"
        aria-label={`Notifications, ${unreadCount} unread`}
        onClick={() => setOpen((value) => !value)}
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="asb-count-badge text-bg-danger">
            {formatCount(unreadCount)}
          </span>
        )}
      </button>
      {open && (
        <div
          className="card shadow position-absolute end-0 mt-2"
          style={{ width: 360, maxWidth: "90vw", zIndex: 1080 }}
        >
          <div className="card-header d-flex align-items-center justify-content-between">
            <strong>Notifications</strong>
            <div className="d-flex align-items-center gap-1">
              <button
                type="button"
                className="btn btn-sm btn-link text-decoration-none"
                aria-label={
                  notificationSound
                    ? "Notification sound on — turn off"
                    : "Notification sound off — turn on"
                }
                title={
                  notificationSound
                    ? "Notification sound: on"
                    : "Notification sound: off"
                }
                onClick={() => setNotificationSound(!notificationSound)}
              >
                {notificationSound ? (
                  <Volume2 size={16} />
                ) : (
                  <VolumeX size={16} />
                )}
              </button>
              <button
                type="button"
                className="btn btn-sm btn-link"
                onClick={markAllRead}
              >
                Mark all read
              </button>
            </div>
          </div>
          <div
            className="list-group list-group-flush"
            style={{ maxHeight: 380, overflowY: "auto" }}
          >
            {items.length === 0 && (
              <div className="p-3 text-muted small">No notifications.</div>
            )}
            {items.map((item) => (
              <div
                key={item.id}
                className={clsx(
                  "list-group-item d-flex gap-2",
                  !item.read && "bg-primary-subtle",
                )}
              >
                <span
                  className={`rounded-circle bg-${item.tone} flex-shrink-0 mt-1`}
                  style={{ width: 10, height: 10 }}
                />
                <div className="flex-grow-1 min-w-0">
                  <strong className="d-block small">{item.title}</strong>
                  <span className="text-muted small d-block">
                    {item.message}
                  </span>
                  <span className="text-muted small">
                    {formatDateTime(item.at)}
                  </span>
                </div>
                <div className="d-flex flex-column gap-1">
                  {!item.read && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      aria-label={`Mark ${item.title} as read`}
                      onClick={() => markRead(item.id)}
                    >
                      <Check size={16} />
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    aria-label={`Dismiss ${item.title}`}
                    onClick={() =>
                      setDeleting({ id: item.id, title: item.title })
                    }
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <ConfirmModal
        open={deleting !== null}
        title="Delete notification?"
        message={
          deleting ? `Delete “${deleting.title}”? This cannot be undone.` : ""
        }
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          dismiss(deleting.id);
          setDeleting(null);
          setOpen(false);
        }}
      />
    </div>
  );
}
