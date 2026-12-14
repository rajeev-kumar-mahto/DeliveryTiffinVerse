import { useMemo, useState } from "react";
import {
  Bell,
  BellRing,
  CalendarDays,
  Check,
  CheckCheck,
  X,
} from "lucide-react";
import clsx from "clsx";
import { useNotificationsStore } from "@/lib/store/notifications";
import { BulkBar, useSelectedIds } from "@/components/ui/tableTools";
import { ConfirmModal } from "@/components/ui/Modal";
import {
  Button,
  Card,
  EmptyState,
  PageHeader,
} from "@/components/ui/primitives";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/display";
import { formatDate, formatDateTime } from "@/lib/utils/format";

const toneMap = {
  primary: "primary",
  success: "success",
  warning: "warning",
  danger: "danger",
} as const;

/** Human labels for the tone pill — the raw tone value ("primary") reads
    like dev data next to a row. */
const toneLabel = {
  primary: "General",
  success: "Success",
  warning: "Warning",
  danger: "Alert",
} as const;

export function NotificationsPage() {
  const items = useNotificationsStore((state) => state.items);
  const unreadCount = useNotificationsStore((state) => state.unreadCount);
  const markAllRead = useNotificationsStore((state) => state.markAllRead);
  const markRead = useNotificationsStore((state) => state.markRead);
  const dismiss = useNotificationsStore((state) => state.dismiss);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [deleting, setDeleting] = useState<
    | { kind: "single"; id: string; title: string }
    | { kind: "bulk"; count: number }
    | null
  >(null);
  const selection = useSelectedIds();

  const confirmDelete = () => {
    if (!deleting) return;
    if (deleting.kind === "single") dismiss(deleting.id);
    else {
      for (const id of selection.selected) dismiss(id);
      selection.clear();
    }
    setDeleting(null);
  };

  const visible = useMemo(
    () => (unreadOnly ? items.filter((item) => !item.read) : items),
    [items, unreadOnly],
  );
  const notificationStats = useMemo(() => {
    const latestDay = items.reduce((latest, item) => {
      const day = item.at.slice(0, 10);
      return day > latest ? day : latest;
    }, "");
    return {
      total: items.length,
      unread: unreadCount,
      read: items.length - unreadCount,
      today: latestDay
        ? items.filter((item) => item.at.slice(0, 10) === latestDay).length
        : 0,
      latestDay,
    };
  }, [items, unreadCount]);

  return (
    <>
      <PageHeader
        title="Notifications"
        subtitle={
          unreadCount > 0
            ? `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`
            : "You are all caught up."
        }
        actions={
          <Button
            variant={unreadCount > 0 ? "primary" : "secondary"}
            disabled={unreadCount === 0}
            onClick={markAllRead}
          >
            <Check size={16} className="me-1" /> Mark all read
          </Button>
        }
      />
      <div className="row g-3 mb-3">
        <div className="col-6 col-md-3">
          <StatCard
            title="Total"
            value={String(notificationStats.total)}
            change="All notifications"
            icon={Bell}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Unread"
            value={String(notificationStats.unread)}
            change="Need attention"
            icon={BellRing}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Read"
            value={String(notificationStats.read)}
            change="Already read"
            icon={CheckCheck}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Today"
            value={String(notificationStats.today)}
            change={
              notificationStats.latestDay
                ? formatDate(notificationStats.latestDay)
                : "No notifications yet"
            }
            icon={CalendarDays}
          />
        </div>
      </div>
      <Card>
        <div className="d-flex align-items-center gap-3 mb-3">
          <div
            className="btn-group"
            role="group"
            aria-label="Notification filter"
          >
            <button
              type="button"
              className={clsx(
                "btn btn-outline-secondary",
                !unreadOnly && "active",
              )}
              onClick={() => setUnreadOnly(false)}
            >
              All ({items.length})
            </button>
            <button
              type="button"
              className={clsx(
                "btn btn-outline-secondary",
                unreadOnly && "active",
              )}
              onClick={() => setUnreadOnly(true)}
            >
              Unread ({unreadCount})
            </button>
          </div>
        </div>
        <BulkBar count={selection.count} onClear={selection.clear}>
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={() => {
              for (const id of selection.selected) markRead(id);
              selection.clear();
            }}
          >
            <Check size={15} className="me-1" /> Mark read
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() =>
              setDeleting({ kind: "bulk", count: selection.count })
            }
          >
            <X size={15} className="me-1" /> Delete
          </Button>
        </BulkBar>
        {visible.length === 0 ? (
          <EmptyState
            icon={Bell}
            title={
              items.length === 0
                ? "No notifications"
                : "No unread notifications"
            }
            message={
              items.length === 0
                ? "Notifications will appear here when something happens."
                : "Everything is read — switch to All to see older notifications."
            }
            action={
              items.length === 0 ? undefined : (
                <Button
                  variant="secondary"
                  onClick={() => setUnreadOnly(false)}
                >
                  Show all
                </Button>
              )
            }
          />
        ) : (
          <div className="list-group list-group-flush">
            {visible.map((item) => (
              <div
                key={item.id}
                className="list-group-item d-flex align-items-start gap-3 px-3 rounded"
                style={
                  !item.read
                    ? { background: "rgba(13, 148, 136, 0.07)" }
                    : undefined
                }
              >
                <input
                  type="checkbox"
                  className="form-check-input mt-1"
                  checked={selection.has(item.id)}
                  onChange={() => selection.toggle(item.id)}
                  aria-label={`Select ${item.title}`}
                />
                <span className={`text-${toneMap[item.tone]} mt-1`}>
                  <Bell size={18} />
                </span>
                <div className="flex-grow-1">
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <strong className={item.read ? "fw-normal" : undefined}>
                      {item.title}
                    </strong>
                    {!item.read && <Badge>Unread</Badge>}
                    <Badge tone={toneMap[item.tone]}>{toneLabel[item.tone]}</Badge>
                  </div>
                  <p className="text-muted small mb-1">{item.message}</p>
                  <span className="text-muted small">
                    {formatDateTime(item.at)}
                  </span>
                </div>
                <div className="d-flex gap-1 flex-shrink-0">
                  {!item.read && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary"
                      aria-label={`Mark "${item.title}" as read`}
                      onClick={() => markRead(item.id)}
                    >
                      <Check size={15} />
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    aria-label={`Dismiss "${item.title}"`}
                    onClick={() =>
                      setDeleting({
                        kind: "single",
                        id: item.id,
                        title: item.title,
                      })
                    }
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
      <ConfirmModal
        open={deleting !== null}
        title={
          deleting?.kind === "bulk"
            ? "Delete selected notifications?"
            : "Delete notification?"
        }
        message={
          deleting?.kind === "single"
            ? `Delete “${deleting.title}”? This cannot be undone.`
            : deleting
              ? `Delete ${deleting.count} selected notifications? This cannot be undone.`
              : ""
        }
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
      />
    </>
  );
}
