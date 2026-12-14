import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, ChevronDown, ChevronUp, Mail, Megaphone, Package, UserPlus, X } from "lucide-react";
import { broadcastMock } from "@/mocks/broadcastApi";
import { chatMock } from "@/mocks/chatApi";
import { usersApi } from "@/features/users/api";
import { productsApi } from "@/features/products/api";
import { useNotificationsStore } from "@/lib/store/notifications";
import { readLastSeen, recordVisit } from "@/lib/away";

interface AttentionRow {
  id: string;
  label: string;
  count: number;
  to: string;
  Icon: typeof Bell;
  /** Time-scoped arrivals hide with "Mark all as seen"; standing items hide only when dismissed. */
  origin: "away" | "reminder";
}

const DISMISSED_KEY = "asb_reminders_dismissed";
const COLLAPSED_KEY = "asb_wywa_collapsed";

function loadCollapsed(): boolean {
  try {
    return localStorage.getItem(COLLAPSED_KEY) === "1";
  } catch {
    return false;
  }
}

function loadDismissed(): string[] {
  try {
    const raw = localStorage.getItem(DISMISSED_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

/** "While you were away" — one card for everything needing attention. The old
    separate Reminders card listed the same unread messages and failed
    deliveries a second time, so the two are merged here into one deduped
    list: time-scoped arrivals first, standing action items after, each with
    its count and a link to act on it. */
export function WhileYouWereAway() {
  const notifications = useNotificationsStore((state) => state.items);
  const markAllRead = useNotificationsStore((state) => state.markAllRead);
  const [rows, setRows] = useState<AttentionRow[] | null>(null);
  const [seen, setSeen] = useState(false);
  const [dismissed, setDismissed] = useState<string[]>(() => loadDismissed());
  const [collapsed, setCollapsed] = useState<boolean>(loadCollapsed);

  const toggleCollapsed = () => {
    setCollapsed((current) => {
      const next = !current;
      try {
        localStorage.setItem(COLLAPSED_KEY, next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  };

  useEffect(() => {
    const lastSeen = readLastSeen();
    void Promise.all([
      broadcastMock.list(),
      chatMock.conversations(""),
      usersApi.listAll({}),
      productsApi.listAll({}),
    ]).then(([broadcasts, conversations, users, products]) => {
      const unreadNotifications = notifications.filter(
        (n) => !n.read && (!lastSeen || n.at > lastSeen),
      ).length;
      const unreadMessages = conversations.reduce(
        (sum, c) => sum + c.unread,
        0,
      );
      const newBroadcasts = broadcasts.filter(
        (b) => b.status === "SENT" && (!lastSeen || b.sentAt > lastSeen),
      ).length;
      const failed = broadcasts
        .flatMap((b) => broadcastMock.deliveries(b))
        .filter((d) => d.status === "Failed").length;
      const invited = users.filter((u) => u.status === "invited").length;
      const lowStock = products.filter(
        (p) => p.stock > 0 && p.stock < 10,
      ).length;
      const next: AttentionRow[] = [];
      if (unreadNotifications > 0)
        next.push({
          id: "notifications",
          label: "Unread notifications",
          count: unreadNotifications,
          to: "/notifications",
          Icon: Bell,
          origin: "away",
        });
      if (unreadMessages > 0)
        next.push({
          id: "messages",
          label: "Unread messages",
          count: unreadMessages,
          to: "/messages",
          Icon: Mail,
          origin: "away",
        });
      if (newBroadcasts > 0)
        next.push({
          id: "broadcasts",
          label: "New broadcasts",
          count: newBroadcasts,
          to: "/broadcast",
          Icon: Megaphone,
          origin: "away",
        });
      if (failed > 0)
        next.push({
          id: "failed",
          label: "Failed broadcast deliveries",
          count: failed,
          to: "/broadcast",
          Icon: Megaphone,
          origin: "away",
        });
      if (invited > 0)
        next.push({
          id: "pending-invites",
          label: "Pending invites",
          count: invited,
          to: "/users?status=invited",
          Icon: UserPlus,
          origin: "reminder",
        });
      if (lowStock > 0)
        next.push({
          id: "low-stock",
          label: "Products low on stock",
          count: lowStock,
          to: "/products",
          Icon: Package,
          origin: "reminder",
        });
      setRows(next);
      recordVisit();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visible = useMemo(() => {
    if (!rows) return null;
    return rows.filter((row) => {
      if (dismissed.includes(row.id)) return false;
      if (row.origin === "away" && seen) return false;
      return true;
    });
  }, [rows, seen, dismissed]);

  const dismiss = (id: string) => {
    const next = [...dismissed, id];
    setDismissed(next);
    try {
      localStorage.setItem(DISMISSED_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  if (rows === null) return null;
  if (visible !== null && visible.length === 0 && !seen) return null;
  return (
    <div className="card h-100">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h3 className="card-title">While you were away</h3>
        <span className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={() => {
              markAllRead();
              setSeen(true);
            }}
          >
            Mark all as seen
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            aria-label={collapsed ? "Expand while you were away" : "Collapse while you were away"}
            aria-expanded={!collapsed}
            onClick={toggleCollapsed}
          >
            {collapsed ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
          </button>
        </span>
      </div>
      {!collapsed && (
      <div className="card-body">
        {visible !== null && visible.length === 0 ? (
          <p className="text-muted mb-0">
            All caught up — nothing needs your attention.
          </p>
        ) : (
          <ul className="list-group list-group-flush">
            {visible?.map((row) => (
              <li
                key={row.id}
                className="list-group-item px-0 d-flex align-items-center gap-3 asb-activity-item"
              >
                <Link
                  to={row.to}
                  className="flex-grow-1 d-flex align-items-center gap-3 text-reset text-decoration-none min-w-0"
                >
                  <span className="asb-stat-icon asb-stat-icon-sm flex-shrink-0">
                    <row.Icon size={16} />
                  </span>
                  <span className="flex-grow-1 text-truncate">
                    {row.label}
                  </span>
                  <span className="badge text-bg-primary flex-shrink-0">{row.count}</span>
                </Link>
                <button
                  type="button"
                  className="btn btn-sm btn-link text-muted p-0 flex-shrink-0"
                  aria-label={`Dismiss ${row.label}`}
                  onClick={() => dismiss(row.id)}
                >
                  <X size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      )}
    </div>
  );
}
