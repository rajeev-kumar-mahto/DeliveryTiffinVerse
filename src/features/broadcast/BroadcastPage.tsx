import { useMemo, useState } from "react";
import { appConfig } from "@/config/app";
import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Eye, Megaphone, Play, Send, Trash2 } from "lucide-react";
import {
  BROADCAST_DISPLAY_LABELS,
  BROADCAST_TEMPLATES,
  BROADCAST_TONE_LABELS,
  broadcastMock,
  renderBroadcast,
  type AudienceKind,
  type Broadcast,
  type BroadcastChannel,
  type BroadcastDisplay,
  type BroadcastInput,
  type BroadcastTone,
} from "@/mocks/broadcastApi";
import { broadcastSeenState } from "@/lib/broadcastDisplay";
import { allowBroadcastAgain } from "@/features/broadcast/BroadcastAlertHost";
import { useBroadcastAlertStore } from "@/lib/store/broadcastAlert";
import { useUsersAll } from "@/features/users/hooks";
import { useAuthStore } from "@/lib/store/auth";
import { useUiStore } from "@/lib/store/ui";
import { errorMessage } from "@/lib/api/client";
import { formatDateTime } from "@/lib/utils/format";
import { DataTable } from "@/components/ui/DataTable";
import {
  BulkBar,
  ColumnChooser,
  DensityToggle,
  useColumnPrefs,
  useSelectedIds,
} from "@/components/ui/tableTools";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { MultiSelect, SearchInput } from "@/components/ui/forms";
import { SegmentedControl } from "@/components/ui/inputs";
import { Drawer } from "@/components/ui/overlays";
import { ConfirmModal, Field } from "@/components/ui/Modal";
import {
  Button,
  Card,
  EmptyState,
  Loading,
  PageHeader,
} from "@/components/ui/primitives";
import { StatCard } from "@/components/ui/StatCard";
import { ProgressBar, type ProgressTone } from "@/components/ui/ProgressBar";

const columns = createColumnHelper<Broadcast>();
const ROLE_OPTIONS = ["admin", "manager", "editor", "viewer"];

const statusTone: Record<Broadcast["status"], string> = {
  QUEUED: "text-bg-warning",
  SENDING: "text-bg-info",
  SENT: "text-bg-success",
  FAILED: "text-bg-danger",
};

const displayTone: Record<BroadcastDisplay, string> = {
  toast: "text-bg-secondary",
  banner: "text-bg-info",
  fullscreen: "text-bg-primary",
};

/** Sending progress: QUEUED 15% → SENDING (indeterminate) → SENT 100%. */
const STATUS_PROGRESS: Record<
  Broadcast["status"],
  { value: number; tone: ProgressTone; indeterminate?: boolean }
> = {
  QUEUED: { value: 15, tone: "info" },
  SENDING: { value: 0, tone: "primary", indeterminate: true },
  SENT: { value: 100, tone: "success" },
  FAILED: { value: 100, tone: "danger" },
};

function BroadcastStatusCell({ status }: { status: Broadcast["status"] }) {
  const progress = STATUS_PROGRESS[status];
  return (
    <span className="d-block" style={{ minWidth: 96 }}>
      <span className={`badge ${statusTone[status]}`}>{status}</span>
      <ProgressBar
        value={progress.value}
        tone={progress.tone}
        indeterminate={progress.indeterminate}
        size="sm"
        label={`Broadcast ${status.toLowerCase()}`}
        className="mt-1"
      />
    </span>
  );
}

export function BroadcastPage() {
  const pushToast = useUiStore((state) => state.pushToast);
  const canSend = useAuthStore((state) => state.hasPermission("broadcast.send"));
  const client = useQueryClient();
  const { data: broadcasts, isLoading } = useQuery({
    queryKey: ["broadcasts"],
    queryFn: () => broadcastMock.list(),
  });
  const { data: allUsers } = useUsersAll({});

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState(
    "<p>Hi {{name}},</p><p>Your message here…</p>",
  );
  const [templateId, setTemplateId] = useState<string>("");
  const [audienceKind, setAudienceKind] = useState<AudienceKind>("all");
  const [roles, setRoles] = useState<string[]>([]);
  const [userNames, setUserNames] = useState<string[]>([]);
  const [channels, setChannels] = useState<BroadcastChannel[]>(["database"]);
  const [display, setDisplay] = useState<BroadcastDisplay>("toast");
  const [tone, setTone] = useState<BroadcastTone>("info");
  const showManualAlert = useBroadcastAlertStore((state) => state.showManual);
  const [sending, setSending] = useState(false);
  const [detail, setDetail] = useState<Broadcast | null>(null);
  const [deleting, setDeleting] = useState<Broadcast | null>(null);
  /** Bumped after "Allow again" so the drawer's muted badge refreshes. */
  const [, setMutedTick] = useState(0);
  const [bulkDeletingCount, setBulkDeletingCount] = useState<number | null>(
    null,
  );
  const [search, setSearch] = useState("");
  const selection = useSelectedIds();
  const prefs = useColumnPrefs("broadcast");

  const users = allUsers ?? [];
  const audienceUserIds = useMemo(() => {
    if (audienceKind === "all") return users.map((u) => u.id);
    if (audienceKind === "role")
      return users
        .filter((u) => u.roles.some((r) => roles.includes(r)))
        .map((u) => u.id);
    return users.filter((u) => userNames.includes(u.name)).map((u) => u.id);
  }, [audienceKind, roles, userNames, users]);

  const sampleRecipient = useMemo(() => {
    const first = users.find((u) => audienceUserIds.includes(u.id)) ?? users[0];
    if (!first)
      return { name: "Ada Lovelace", email: "ada@example.com", role: "editor" };
    return {
      name: first.name,
      email: first.email,
      role: first.roles[0] ?? "viewer",
    };
  }, [audienceUserIds, users]);

  const createMutation = useMutation({
    mutationFn: (input: BroadcastInput) => broadcastMock.create(input),
    onSuccess: (created) => {
      void client.invalidateQueries({ queryKey: ["broadcasts"] });
      setSending(true);
      window.setTimeout(
        () => void broadcastMock.setStatus(created.id, "SENDING"),
        500,
      );
      window.setTimeout(() => {
        void broadcastMock.setStatus(created.id, "SENT").then(() => {
          void client.invalidateQueries({ queryKey: ["broadcasts"] });
          setSending(false);
          pushToast({
            title: "Broadcast sent",
            message: `"${created.title}" reached ${audienceUserIds.length} recipients.`,
            variant: "success",
          });
        });
      }, 1200);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => broadcastMock.remove(id),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["broadcasts"] });
      pushToast({ title: "Broadcast deleted", variant: "success" });
    },
  });

  const kpis = useMemo(() => {
    const rows = broadcasts ?? [];
    const deliveries = rows.flatMap((b) => broadcastMock.deliveries(b));
    return {
      total: rows.length,
      sent: rows.filter((b) => b.status === "SENT").length,
      reached: deliveries.filter((d) => d.status === "Delivered").length,
      failed: deliveries.filter((d) => d.status === "Failed").length,
    };
  }, [broadcasts]);

  const filtered = useMemo(() => {
    const rows = broadcasts ?? [];
    const q = search.trim().toLowerCase();
    return q
      ? rows.filter(
          (b) =>
            b.title.toLowerCase().includes(q) ||
            b.audienceLabel.toLowerCase().includes(q),
        )
      : rows;
  }, [broadcasts, search]);

  const applyTemplate = (id: string) => {
    setTemplateId(id);
    const template = BROADCAST_TEMPLATES.find((t) => t.id === id);
    if (template) {
      setTitle(
        template.subject
          .replaceAll(
            "{{date}}",
            new Date().toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            }),
          )
          .replaceAll("{{app}}", appConfig.name),
      );
      setMessage(template.body);
    }
  };

  const resetCompose = () => {
    setTitle("");
    setMessage("<p>Hi {{name}},</p><p>Your message here…</p>");
    setTemplateId("");
    setAudienceKind("all");
    setRoles([]);
    setUserNames([]);
    setChannels(["database"]);
    setDisplay("toast");
    setTone("info");
  };

  const send = () => {
    if (!title.trim()) {
      pushToast({ title: "Title is required", variant: "danger" });
      return;
    }
    if (channels.length === 0) {
      pushToast({
        title: "Pick at least one channel",
        message: "Database or Email.",
        variant: "danger",
      });
      return;
    }
    if (audienceUserIds.length === 0) {
      pushToast({
        title: "Nobody in this audience",
        message: "Pick a role or users that match at least one user.",
        variant: "danger",
      });
      return;
    }
    createMutation.mutate({
      title: title.trim(),
      message,
      audienceKind,
      roles,
      userIds: audienceUserIds,
      channels,
      templateId: templateId || null,
      display,
      tone,
    });
  };

  /** Open the full-screen alert exactly as recipients will see it. */
  const previewAlert = () => {
    showManualAlert({
      id: "preview",
      title: title.trim() || "Untitled broadcast",
      message,
      audienceKind,
      audienceLabel: "Preview",
      roles,
      userIds: audienceUserIds,
      channels,
      templateId: templateId || null,
      status: "SENT",
      sentAt: new Date().toISOString(),
      display: "fullscreen",
      tone,
    });
  };

  const table = useReactTable({
    data: filtered,
    state: { columnVisibility: prefs.visibility },
    onColumnVisibilityChange: prefs.onColumnVisibilityChange,
    columns: useMemo(
      () => [
        columns.display({
          id: "select",
          header: () => (
            <input
              type="checkbox"
              className="form-check-input"
              checked={
                filtered.length > 0 &&
                filtered.every((b) => selection.has(b.id))
              }
              ref={(el) => {
                if (el)
                  el.indeterminate =
                    filtered.some((b) => selection.has(b.id)) &&
                    !filtered.every((b) => selection.has(b.id));
              }}
              onChange={(event) =>
                selection.toggleAll(
                  filtered.map((b) => b.id),
                  event.target.checked,
                )
              }
              aria-label="Select all broadcasts on this page"
            />
          ),
          cell: ({ row }) => (
            <input
              type="checkbox"
              className="form-check-input"
              checked={selection.has(row.original.id)}
              onChange={() => selection.toggle(row.original.id)}
              aria-label={`Select ${row.original.title}`}
            />
          ),
        }),
        columns.accessor("title", { header: "Title", meta: { width: 220 } }),
        columns.accessor("audienceLabel", { header: "Audience" }),
        columns.accessor("channels", {
          header: "Channels",
          cell: ({ getValue }) => getValue().join(" + "),
        }),
        columns.accessor("display", {
          header: "Display",
          cell: ({ getValue }) => {
            const value = getValue() as BroadcastDisplay;
            return (
              <span className={`badge ${displayTone[value]}`}>
                {BROADCAST_DISPLAY_LABELS[value]}
              </span>
            );
          },
        }),
        columns.accessor("sentAt", {
          header: "Sent at",
          cell: ({ getValue }) => formatDateTime(getValue()),
        }),
        columns.accessor("status", {
          header: "Status",
          meta: { sticky: "right", width: 110 },
          cell: ({ getValue }) => (
            <BroadcastStatusCell status={getValue() as Broadcast["status"]} />
          ),
        }),
        columns.display({
          id: "recipients",
          header: "Recipients",
          cell: ({ row }) =>
            String(broadcastMock.deliveries(row.original).length),
        }),
        columns.display({
          id: "actions",
          header: "",
          meta: { width: 148 },
          cell: ({ row }) => (
            <div className="d-flex gap-1 justify-content-end">
              {row.original.display === "fullscreen" && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary"
                  aria-label={`Show ${row.original.title} now`}
                  title="Show the full-screen alert now"
                  onClick={() => showManualAlert(row.original)}
                >
                  <Play size={15} />
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                aria-label={`View ${row.original.title}`}
                onClick={() => setDetail(row.original)}
              >
                <Eye size={15} />
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                aria-label={`Delete ${row.original.title}`}
                onClick={() => setDeleting(row.original)}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ),
        }),
      ],
      [filtered, selection, showManualAlert],
    ),
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <>
      <PageHeader
        title="Broadcast"
        subtitle="Send a message to all users, a role, or specific people — in-app, by email, or both."
      />
      <div className="row g-3 mb-3">
        <div className="col-6 col-md-3">
          <StatCard
            title="Total broadcasts"
            value={String(kpis.total)}
            change="All time"
            icon={Megaphone}
           
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Sent"
            value={String(kpis.sent)}
            change="Status is SENT"
            icon={Send}
           
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Recipients reached"
            value={String(kpis.reached)}
            change="Delivered"
            icon={Eye}
           
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Failed"
            value={String(kpis.failed)}
            change="Delivery failed"
            icon={AlertTriangle}
          />
        </div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-7">
          <Card title="Compose broadcast">
            <Field
              label="Template"
              hint="Pick a template to fill the title and message — variables like {{name}} are filled per recipient."
            >
              <select
                className="form-select"
                value={templateId}
                onChange={(event) => applyTemplate(event.target.value)}
                aria-label="Template"
              >
                <option value="">Blank — write your own</option>
                {BROADCAST_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Title" required>
              <input
                className="form-control"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Scheduled maintenance on Friday"
              />
            </Field>
            <RichTextEditor
              label="Message"
              value={message}
              onChange={setMessage}
            />
            <p className="text-muted small">
              Variables: <code>{"{{name}}"}</code> <code>{"{{email}}"}</code>{" "}
              <code>{"{{role}}"}</code> <code>{"{{date}}"}</code>{" "}
              <code>{"{{app}}"}</code>
            </p>
            <SegmentedControl
              label="Audience"
              options={[
                { value: "all", label: "All users" },
                { value: "role", label: "By role" },
                { value: "users", label: "Specific users" },
              ]}
              value={audienceKind}
              onChange={(value) => setAudienceKind(value as AudienceKind)}
            />
            {audienceKind === "role" && (
              <MultiSelect
                label="Roles"
                options={ROLE_OPTIONS}
                value={roles}
                onChange={setRoles}
              />
            )}
            {audienceKind === "users" && (
              <MultiSelect
                label="Users"
                options={users.map((u) => u.name)}
                value={userNames}
                onChange={setUserNames}
              />
            )}
            <fieldset className="mb-3">
              <legend className="form-label">Channels</legend>
              <div className="form-check form-check-inline">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="channel-database"
                  checked={channels.includes("database")}
                  onChange={() =>
                    setChannels((prev) =>
                      prev.includes("database")
                        ? prev.filter((c) => c !== "database")
                        : [...prev, "database"],
                    )
                  }
                />
                <label className="form-check-label" htmlFor="channel-database">
                  Database (in-app notification)
                </label>
              </div>
              <div className="form-check form-check-inline">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="channel-email"
                  checked={channels.includes("email")}
                  onChange={() =>
                    setChannels((prev) =>
                      prev.includes("email")
                        ? prev.filter((c) => c !== "email")
                        : [...prev, "email"],
                    )
                  }
                />
                <label className="form-check-label" htmlFor="channel-email">
                  Email
                </label>
              </div>
            </fieldset>
            <p className="text-muted small">
              {audienceUserIds.length} recipient
              {audienceUserIds.length === 1 ? "" : "s"} in this audience.
            </p>
            <SegmentedControl
              label="Display as"
              options={[
                { value: "toast", label: "Toast" },
                { value: "banner", label: "Banner" },
                { value: "fullscreen", label: "Full-screen alert" },
              ]}
              value={display}
              onChange={(value) => setDisplay(value as BroadcastDisplay)}
            />
            <p className="text-muted small mt-n2">
              {display === "toast" &&
                "Recipients get the usual toast notification."}
              {display === "banner" &&
                "A dismissible banner at the top of the page, once per recipient."}
              {display === "fullscreen" &&
                "A SweetAlert-style full-screen alert on the dashboard, once per recipient."}
            </p>
            <div className="row g-3">
              <div className="col-6">
                <Field label="Alert style">
                  <select
                    className="form-select"
                    value={tone}
                    onChange={(event) =>
                      setTone(event.target.value as BroadcastTone)
                    }
                    aria-label="Alert style"
                  >
                    {(Object.keys(BROADCAST_TONE_LABELS) as BroadcastTone[]).map(
                      (t) => (
                        <option key={t} value={t}>
                          {BROADCAST_TONE_LABELS[t]}
                        </option>
                      ),
                    )}
                  </select>
                </Field>
              </div>
              <div className="col-6 d-flex align-items-end">
                {display === "fullscreen" && (
                  <Button
                    variant="outline-secondary"
                    onClick={previewAlert}
                    className="mb-3"
                  >
                    <Play size={16} className="me-1" /> Preview full-screen
                    alert
                  </Button>
                )}
              </div>
            </div>
            <div
              className="sticky-bottom bg-body border-top mx-n3 mb-n3 px-3 py-2 d-flex gap-2"
              style={{ zIndex: 1 }}
            >
              {canSend && (
                <Button
                  onClick={send}
                  loading={sending || createMutation.isPending}
                >
                  <Send size={16} className="me-1" />{" "}
                  {sending ? "Sending…" : "Send broadcast"}
                </Button>
              )}
              <Button variant="outline-secondary" onClick={resetCompose}>
                Cancel
              </Button>
              {createMutation.isError && (
                <p className="text-danger small mt-2 mb-0">
                  {errorMessage(createMutation.error)}
                </p>
              )}
            </div>
          </Card>
        </div>
        <div className="col-12 col-lg-5">
          <Card
            title={`Preview — as ${sampleRecipient.name} sees it`}
            subtitle={`${sampleRecipient.email} · ${sampleRecipient.role}`}
          >
            <div
              className="border rounded p-3"
              style={{ background: "var(--tblr-body-bg)" }}
            >
              <h2 className="h6">
                {title.trim() ? (
                  renderBroadcast(title, sampleRecipient)
                ) : (
                  <span className="text-muted">Untitled broadcast</span>
                )}
              </h2>
              <div
                dangerouslySetInnerHTML={{
                  __html: renderBroadcast(message, sampleRecipient),
                }}
              />
            </div>
            <p className="text-muted small mt-2 mb-0">
              Variables are filled per recipient — every user gets their own
              name, email and role.
            </p>
          </Card>
        </div>
      </div>

      <Card title="Past broadcasts" className="mt-3">
        <BulkBar count={selection.count} onClear={selection.clear}>
          <Button
            variant="danger"
            size="sm"
            onClick={() => setBulkDeletingCount(selection.count)}
          >
            <Trash2 size={15} className="me-1" /> Delete selected
          </Button>
        </BulkBar>
        {isLoading ? (
          <Loading label="Loading broadcasts…" />
        ) : (broadcasts ?? []).length === 0 && search.trim() === "" ? (
          <EmptyState
            icon={Megaphone}
            title="No broadcasts yet"
            message="Compose and send your first broadcast above."
          />
        ) : (
          <DataTable
            table={table}
            emptyTitle="No broadcasts match your search"
            isFiltered={search.trim() !== ""}
            onClearFilters={() => setSearch("")}
            density={prefs.density}
            stickyOverride={prefs.stickyOverride}
            toolbar={
              <div className="d-flex flex-wrap gap-2">
                <div
                  className="flex-grow-1"
                  style={{ minWidth: 220, maxWidth: 360 }}
                >
                  <SearchInput
                    value={search}
                    onChange={setSearch}
                    placeholder="Search broadcasts…"
                  />
                </div>
                <ColumnChooser table={table} prefs={prefs} />
                <DensityToggle prefs={prefs} />
              </div>
            }
            footer={
              <span className="text-muted small">
                {filtered.length} broadcast{filtered.length === 1 ? "" : "s"}
              </span>
            }
          />
        )}
      </Card>

      <Drawer
        open={detail !== null}
        title={detail ? detail.title : ""}
        onClose={() => setDetail(null)}
      >
        {detail && (
          <>
            <dl className="row small">
              <dt className="col-4">Audience</dt>
              <dd className="col-8">{detail.audienceLabel}</dd>
              <dt className="col-4">Channels</dt>
              <dd className="col-8">{detail.channels.join(" + ")}</dd>
              <dt className="col-4">Display</dt>
              <dd className="col-8">
                <span className={`badge ${displayTone[detail.display]}`}>
                  {BROADCAST_DISPLAY_LABELS[detail.display]}
                </span>{" "}
                <span className="text-muted">
                  · {BROADCAST_TONE_LABELS[detail.tone]}
                </span>
              </dd>
              <dt className="col-4">Sent at</dt>
              <dd className="col-8">{formatDateTime(detail.sentAt)}</dd>
              <dt className="col-4">Status</dt>
              <dd className="col-8">
                <BroadcastStatusCell status={detail.status} />
              </dd>
              {detail.display !== "toast" &&
                broadcastSeenState(detail.id) === "muted" && (
                  <>
                    <dt className="col-4">For you</dt>
                    <dd className="col-8">
                      <span className="badge text-bg-warning">Muted</span>{" "}
                      <button
                        type="button"
                        className="btn btn-sm btn-link p-0"
                        onClick={() => {
                          allowBroadcastAgain(detail);
                          setMutedTick((t) => t + 1);
                        }}
                      >
                        Allow again
                      </button>
                    </dd>
                  </>
                )}
            </dl>
            <h3 className="h6 mt-3">Per-recipient delivery</h3>
            <ul className="list-group">
              {broadcastMock.deliveries(detail).map((delivery) => (
                <li
                  key={delivery.userId}
                  className="list-group-item d-flex justify-content-between align-items-center"
                >
                  <span>
                    {delivery.name}{" "}
                    <span className="text-muted small">· {delivery.email}</span>
                  </span>
                  <span
                    className={`badge ${delivery.status === "Delivered" ? "text-bg-success" : delivery.status === "Failed" ? "text-bg-danger" : "text-bg-warning"}`}
                  >
                    {delivery.status}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </Drawer>
      <ConfirmModal
        open={deleting !== null}
        title="Delete broadcast?"
        message={
          deleting ? `Delete “${deleting.title}”? This cannot be undone.` : ""
        }
        loading={deleteMutation.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          deleteMutation.mutate(deleting.id, {
            onSuccess: () => setDeleting(null),
          });
        }}
      />
      <ConfirmModal
        open={bulkDeletingCount !== null}
        title="Delete selected broadcasts?"
        message={
          bulkDeletingCount
            ? `Delete ${bulkDeletingCount} selected broadcasts? This cannot be undone.`
            : ""
        }
        onClose={() => setBulkDeletingCount(null)}
        onConfirm={() => {
          const ids = [...selection.selected];
          void Promise.all(ids.map((id) => broadcastMock.remove(id))).then(
            () => {
              void client.invalidateQueries({ queryKey: ["broadcasts"] });
              selection.clear();
              pushToast({
                title: `${ids.length} broadcasts deleted`,
                variant: "success",
              });
            },
          );
          setBulkDeletingCount(null);
        }}
      />
    </>
  );
}
