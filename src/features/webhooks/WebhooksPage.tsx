import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  CheckCircle2,
  Eye,
  Link2,
  Plus,
  Send,
  Trash2,
  Webhook as WebhookIcon,
  XCircle,
  Zap,
} from "lucide-react";
import {
  webhooksMock,
  WEBHOOK_EVENTS,
  type Webhook,
  type WebhookEvent,
} from "@/mocks/webhooksApi";
import { DataTable, Pagination } from "@/components/ui/DataTable";
import {
  BulkBar,
  ColumnChooser,
  DensityToggle,
  useColumnPrefs,
  useSelectedIds,
} from "@/components/ui/tableTools";
import { SearchInput } from "@/components/ui/forms";
import { ConfirmModal, Field, Modal } from "@/components/ui/Modal";
import { Drawer } from "@/components/ui/overlays";
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Loading,
  PageHeader,
} from "@/components/ui/primitives";
import { StatCard } from "@/components/ui/StatCard";
import { useUiStore } from "@/lib/store/ui";
import { useAuthStore } from "@/lib/store/auth";
import { formatDateTime } from "@/lib/utils/format";

const columns = createColumnHelper<Webhook>();
const PAGE_SIZE = 10;

type ConfirmTarget =
  { kind: "delete"; hook: Webhook } | { kind: "bulk-delete"; count: number };

function randomSecret(): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  let out = "";
  for (let i = 0; i < 16; i++)
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `whsec_${out}`;
}

export function WebhooksPage() {
  const [hooks, setHooks] = useState<Webhook[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const canManage = useAuthStore((state) => state.hasPermission("webhooks.manage"));
  const [url, setUrl] = useState("");
  const [events, setEvents] = useState<WebhookEvent[]>([]);
  const [secret, setSecret] = useState(randomSecret());
  const [urlError, setUrlError] = useState("");
  const [creating, setCreating] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmTarget | null>(null);
  const [busy, setBusy] = useState(false);
  const [detail, setDetail] = useState<Webhook | null>(null);
  const [pingingId, setPingingId] = useState<string | null>(null);
  const pushToast = useUiStore((state) => state.pushToast);
  const selection = useSelectedIds();
  const prefs = useColumnPrefs("webhooks");

  const reload = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const rows = await webhooksMock.list();
      setHooks(rows);
      setDetail((prev) =>
        prev ? (rows.find((w) => w.id === prev.id) ?? null) : null,
      );
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return hooks;
    return hooks.filter(
      (hook) =>
        hook.url.toLowerCase().includes(needle) ||
        hook.events.some((event) => event.includes(needle)),
    );
  }, [hooks, q]);

  const stats = useMemo(() => {
    const deliveries = hooks.flatMap((hook) => hook.deliveries);
    return {
      total: hooks.length,
      enabled: hooks.filter((hook) => hook.enabled).length,
      deliveries: deliveries.length,
      failed: deliveries.filter((delivery) => delivery.status >= 400).length,
    };
  }, [hooks]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = useMemo(
    () => filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filtered, safePage],
  );

  useEffect(() => {
    setPage(1);
  }, [q]);

  useEffect(() => {
    selection.clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, page]);

  const toggleEvent = (event: WebhookEvent) => {
    setEvents((prev) =>
      prev.includes(event) ? prev.filter((e) => e !== event) : [...prev, event],
    );
  };

  const resetCreateForm = () => {
    setUrl("");
    setEvents([]);
    setSecret(randomSecret());
    setUrlError("");
  };

  const handleCreate = async () => {
    if (!/^https?:\/\/.+\..+/.test(url.trim())) {
      setUrlError("Enter a valid http(s) URL.");
      return;
    }
    if (events.length === 0) {
      pushToast({ title: "Pick at least one event", variant: "danger" });
      return;
    }
    setCreating(true);
    try {
      await webhooksMock.create({
        url: url.trim(),
        events,
        secret: secret.trim() || randomSecret(),
      });
      resetCreateForm();
      setCreateOpen(false);
      await reload();
      pushToast({ title: "Webhook created", variant: "success" });
    } finally {
      setCreating(false);
    }
  };

  const handleToggle = async (hook: Webhook, enabled: boolean) => {
    await webhooksMock.toggle(hook.id, enabled);
    await reload();
    pushToast({
      title: enabled ? `Webhook enabled` : `Webhook disabled`,
      message: hook.url,
      variant: "success",
    });
  };

  const handleTestPing = async (hook: Webhook) => {
    setPingingId(hook.id);
    try {
      const delivery = await webhooksMock.testPing(hook.id);
      await reload();
      pushToast({
        title:
          delivery.status === 200
            ? `Test ping delivered (${delivery.status})`
            : `Test ping failed (${delivery.status})`,
        message: `${hook.url} responded in ${delivery.ms} ms.`,
        variant: delivery.status === 200 ? "success" : "danger",
      });
    } finally {
      setPingingId(null);
    }
  };

  const bulkSetEnabled = async (enabled: boolean) => {
    const ids = [...selection.selected];
    for (const id of ids) await webhooksMock.toggle(id, enabled);
    selection.clear();
    await reload();
    pushToast({
      title: `${ids.length} webhook${ids.length === 1 ? "" : "s"} ${enabled ? "enabled" : "disabled"}`,
      variant: "success",
    });
  };

  const confirmAction = async () => {
    if (!confirm) return;
    setBusy(true);
    try {
      if (confirm.kind === "delete") {
        await webhooksMock.remove(confirm.hook.id);
        pushToast({
          title: "Webhook deleted",
          message: confirm.hook.url,
          variant: "success",
        });
      } else {
        for (const id of [...selection.selected]) await webhooksMock.remove(id);
        pushToast({
          title: `${confirm.count} webhooks deleted`,
          variant: "success",
        });
        selection.clear();
      }
      setConfirm(null);
      await reload();
    } finally {
      setBusy(false);
    }
  };

  const table = useReactTable({
    data: pageItems,
    columns: useMemo(
      () => [
        columns.display({
          id: "select",
          header: () => (
            <input
              type="checkbox"
              className="form-check-input"
              checked={
                pageItems.length > 0 &&
                pageItems.every((hook) => selection.has(hook.id))
              }
              ref={(el) => {
                if (el)
                  el.indeterminate =
                    pageItems.some((hook) => selection.has(hook.id)) &&
                    !pageItems.every((hook) => selection.has(hook.id));
              }}
              onChange={(event) =>
                selection.toggleAll(
                  pageItems.map((hook) => hook.id),
                  event.target.checked,
                )
              }
              aria-label="Select all webhooks on this page"
            />
          ),
          cell: ({ row }) => (
            <input
              type="checkbox"
              className="form-check-input"
              checked={selection.has(row.original.id)}
              onChange={() => selection.toggle(row.original.id)}
              aria-label={`Select ${row.original.url}`}
            />
          ),
        }),
        columns.accessor("url", {
          header: "URL",
          meta: { width: 280 },
          cell: ({ row }) => (
            <button
              type="button"
              className="btn btn-link p-0 text-start text-break"
              onClick={() => setDetail(row.original)}
            >
              {row.original.url}
            </button>
          ),
        }),
        columns.accessor("events", {
          header: "Events",
          cell: ({ getValue }) => (
            <span className="d-flex flex-wrap gap-1">
              {getValue().map((event: WebhookEvent) => (
                <span key={event} className="badge text-bg-light border">
                  {event}
                </span>
              ))}
            </span>
          ),
        }),
        columns.accessor("enabled", {
          header: "Status",
          cell: ({ row }) =>
            canManage ? (
              <span className="form-check form-switch mb-0 d-inline-flex align-items-center">
                <input
                  type="checkbox"
                  className="form-check-input"
                  role="switch"
                  checked={row.original.enabled}
                  onChange={(event) =>
                    void handleToggle(row.original, event.target.checked)
                  }
                  aria-label={`Enable webhook ${row.original.url}`}
                />
              </span>
            ) : (
              <span
                className={`badge ${row.original.enabled ? "text-bg-success" : "text-bg-secondary"}`}
              >
                {row.original.enabled ? "Enabled" : "Disabled"}
              </span>
            ),
        }),
        columns.display({
          id: "lastDelivery",
          header: "Last delivery",
          cell: ({ row }) => {
            const last = row.original.deliveries[0];
            if (!last)
              return <span className="text-muted">No deliveries yet</span>;
            return (
              <span>
                <span
                  className={`badge ${last.status === 200 ? "text-bg-success" : "text-bg-danger"} me-1`}
                >
                  {last.status}
                </span>
                {formatDateTime(last.at)}
              </span>
            );
          },
        }),
        columns.display({
          id: "failures",
          header: "Failures",
          cell: ({ row }) => {
            const failed = row.original.deliveries.filter(
              (delivery) => delivery.status >= 400,
            ).length;
            return failed > 0 ? (
              <span className="badge text-bg-danger">{failed}</span>
            ) : (
              <span className="text-muted">0</span>
            );
          },
        }),
        columns.display({
          id: "actions",
          header: "",
          meta: { width: 200 },
          cell: ({ row }) => (
            <div className="d-flex gap-1 justify-content-end">
              {canManage && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary"
                  aria-label={`Test ping ${row.original.url}`}
                  title="Send test ping"
                  disabled={pingingId === row.original.id}
                  onClick={() => void handleTestPing(row.original)}
                >
                  <Send size={15} /> Test
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                aria-label={`View deliveries for ${row.original.url}`}
                title="View delivery log"
                onClick={() => setDetail(row.original)}
              >
                <Eye size={15} />
              </button>
              {canManage && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  aria-label={`Delete ${row.original.url}`}
                  title="Delete webhook"
                  onClick={() =>
                    setConfirm({ kind: "delete", hook: row.original })
                  }
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          ),
        }),
      ],
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [pageItems, selection.selected, pingingId],
    ),
    state: { columnVisibility: prefs.visibility },
    onColumnVisibilityChange: prefs.onColumnVisibilityChange,
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <>
      <PageHeader
        title="Webhooks"
        subtitle="Push events to your own endpoints — test a ping, then watch every delivery."
        actions={
          canManage ? (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus size={16} className="me-1" /> New webhook
            </Button>
          ) : undefined
        }
      />
      <div className="row g-3 mb-3">
        <div className="col-6 col-md-3">
          <StatCard
            title="Total webhooks"
            value={String(stats.total)}
            change="Endpoints subscribed"
            icon={WebhookIcon}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Enabled"
            value={String(stats.enabled)}
            change="Currently receiving events"
            icon={CheckCircle2}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Deliveries"
            value={String(stats.deliveries)}
            change="Logged attempts"
            icon={Zap}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Failed deliveries"
            value={String(stats.failed)}
            change="Status 400 or above"
            icon={XCircle}
          />
        </div>
      </div>
      <Card>
        <BulkBar count={selection.count} onClear={selection.clear}>
          {canManage && (
            <Button
              variant="success"
              size="sm"
              onClick={() => void bulkSetEnabled(true)}
            >
              <CheckCircle2 size={15} className="me-1" /> Enable selected
            </Button>
          )}
          {canManage && (
            <Button
              variant="outline-secondary"
              size="sm"
              onClick={() => void bulkSetEnabled(false)}
            >
              <XCircle size={15} className="me-1" /> Disable selected
            </Button>
          )}
          {canManage && (
            <Button
              variant="danger"
              size="sm"
              onClick={() =>
                setConfirm({ kind: "bulk-delete", count: selection.count })
              }
          >
            <Trash2 size={15} className="me-1" /> Delete selected
            </Button>
          )}
        </BulkBar>
        {loading ? (
          <Loading label="Loading webhooks…" />
        ) : loadError ? (
          <ErrorState
            message="Could not load webhooks."
            onRetry={() => void reload()}
          />
        ) : hooks.length === 0 ? (
          <EmptyState
            icon={WebhookIcon}
            title="No webhooks yet"
            message="Subscribe an endpoint to start receiving events."
            action={
              canManage ? (
                <Button onClick={() => setCreateOpen(true)}>New webhook</Button>
              ) : undefined
            }
          />
        ) : (
          <DataTable
            table={table}
            emptyTitle="No webhooks match your search"
            isFiltered={q.trim() !== ""}
            onClearFilters={() => setQ("")}
            density={prefs.density}
            stickyOverride={prefs.stickyOverride}
            toolbar={
              <div className="d-flex flex-wrap gap-2">
                <div className="flex-grow-1" style={{ minWidth: 220 }}>
                  <SearchInput
                    value={q}
                    onChange={setQ}
                    placeholder="Search by URL or event…"
                  />
                </div>
                <ColumnChooser table={table} prefs={prefs} />
                <DensityToggle prefs={prefs} />
              </div>
            }
            footer={
              <Pagination
                meta={{
                  total: filtered.length,
                  page: safePage,
                  pageSize: PAGE_SIZE,
                  totalPages,
                }}
                onPage={setPage}
              />
            }
          />
        )}
      </Card>

      <Modal
        open={createOpen}
        title="Create webhook"
        onClose={() => {
          setCreateOpen(false);
          resetCreateForm();
        }}
        footer={
          <>
            <Button
              variant="outline-secondary"
              onClick={() => {
                setCreateOpen(false);
                resetCreateForm();
              }}
            >
              Cancel
            </Button>
            <Button onClick={() => void handleCreate()} loading={creating}>
              Create webhook
            </Button>
          </>
        }
      >
        <Field label="Endpoint URL" error={urlError} required>
          <input
            className="form-control"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://example.com/hooks/admin-starter"
            autoFocus
          />
        </Field>
        <Field
          label="Events"
          hint="The webhook fires for each checked event."
          required
        >
          <div className="d-flex flex-column gap-2">
            {WEBHOOK_EVENTS.map((event) => (
              <label key={event} className="form-check mb-0">
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={events.includes(event)}
                  onChange={() => toggleEvent(event)}
                />
                <span className="form-check-label">
                  <code>{event}</code>
                </span>
              </label>
            ))}
          </div>
        </Field>
        <Field
          label="Signing secret"
          hint="Sent with each delivery so your endpoint can verify the payload."
        >
          <div className="input-group">
            <input
              className="form-control"
              value={secret}
              onChange={(event) => setSecret(event.target.value)}
            />
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setSecret(randomSecret())}
            >
              Regenerate
            </button>
          </div>
        </Field>
      </Modal>

      <Drawer
        open={detail !== null}
        title={detail ? "Webhook deliveries" : ""}
        onClose={() => setDetail(null)}
        width={520}
      >
        {detail && (
          <>
            <p className="mb-1">
              <Link2 size={14} className="me-1" />
              <span className="text-break">{detail.url}</span>
            </p>
            <p className="text-muted small mb-1">
              Created {formatDateTime(detail.createdAt)} ·{" "}
              <span
                className={`badge ${detail.enabled ? "text-bg-success" : "text-bg-secondary"}`}
              >
                {detail.enabled ? "Enabled" : "Disabled"}
              </span>
            </p>
            <p className="mb-3">
              <span className="d-flex flex-wrap gap-1">
                {detail.events.map((event) => (
                  <span key={event} className="badge text-bg-light border">
                    {event}
                  </span>
                ))}
              </span>
            </p>
            <div className="d-flex gap-2 mb-3">
              {canManage && (
                <>
                  <Button
                    size="sm"
                    disabled={pingingId === detail.id}
                    onClick={() => void handleTestPing(detail)}
                  >
                    <Send size={14} className="me-1" /> Send test ping
                  </Button>
                  <Button
                    size="sm"
                    variant={detail.enabled ? "outline-secondary" : "success"}
                    onClick={() => void handleToggle(detail, !detail.enabled)}
                  >
                    {detail.enabled ? "Disable" : "Enable"}
                  </Button>
                </>
              )}
            </div>
            <h6>Delivery log ({detail.deliveries.length})</h6>
            {detail.deliveries.length === 0 ? (
              <p className="text-muted small">
                No deliveries yet — send a test ping to see the first entry
                here.
              </p>
            ) : (
              <table className="table table-sm align-middle">
                <thead>
                  <tr>
                    <th scope="col">Time</th>
                    <th scope="col">Event</th>
                    <th scope="col">Status</th>
                    <th scope="col" className="text-end">
                      Duration
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {detail.deliveries.map((delivery) => (
                    <tr key={delivery.id}>
                      <td>{formatDateTime(delivery.at)}</td>
                      <td>
                        <code>{delivery.event}</code>
                      </td>
                      <td>
                        <span
                          className={`badge ${delivery.status === 200 ? "text-bg-success" : "text-bg-danger"}`}
                        >
                          {delivery.status}
                        </span>
                      </td>
                      <td className="text-end">{delivery.ms} ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
      </Drawer>

      <ConfirmModal
        open={confirm !== null}
        title={
          confirm?.kind === "delete"
            ? "Delete webhook?"
            : "Delete selected webhooks?"
        }
        message={
          confirm?.kind === "delete"
            ? `Delete the webhook for ${confirm.hook.url}? Its delivery log goes with it. This cannot be undone.`
            : confirm
              ? `Delete ${confirm.count} selected webhook${confirm.count === 1 ? "" : "s"}? Their delivery logs go with them. This cannot be undone.`
              : ""
        }
        loading={busy}
        onClose={() => setConfirm(null)}
        onConfirm={() => void confirmAction()}
      />
    </>
  );
}
