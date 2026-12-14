import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Ban,
  CheckCircle2,
  Copy,
  KeyRound,
  Plus,
  ShieldCheck,
  Trash2,
  XCircle,
} from "lucide-react";
import {
  apiKeysMock,
  API_KEY_SCOPES,
  type ApiKey,
  type ApiKeyScope,
} from "@/mocks/apiKeysApi";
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
import { formatDate } from "@/lib/utils/format";

/** Human labels for scopes — the raw ids ("users.read") read like dev data. */
const SCOPE_LABELS: Record<ApiKeyScope, string> = {
  "users.read": "Read users",
  "users.write": "Write users",
  "products.read": "Read products",
  "products.write": "Write products",
  "broadcasts.send": "Send broadcasts",
  "exports.read": "Read exports",
};

const columns = createColumnHelper<ApiKey>();
const PAGE_SIZE = 10;

type ConfirmTarget =
  | { kind: "revoke"; key: ApiKey }
  | { kind: "delete"; key: ApiKey }
  | { kind: "bulk-revoke"; count: number };

const STALE_MS = 90 * 24 * 60 * 60 * 1000;

function isStaleKey(key: ApiKey): boolean {
  return (
    key.lastUsedAt === null &&
    Date.now() - new Date(key.createdAt).getTime() > STALE_MS
  );
}

export function ApiKeysPage() {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const canManage = useAuthStore((state) => state.hasPermission("api-keys.manage"));
  const [name, setName] = useState("");
  const [scopes, setScopes] = useState<ApiKeyScope[]>([]);
  const [nameError, setNameError] = useState("");
  const [creating, setCreating] = useState(false);
  const [createdSecret, setCreatedSecret] = useState<{
    name: string;
    secret: string;
  } | null>(null);
  const [confirm, setConfirm] = useState<ConfirmTarget | null>(null);
  const [busy, setBusy] = useState(false);
  const pushToast = useUiStore((state) => state.pushToast);
  const selection = useSelectedIds();
  const prefs = useColumnPrefs("api-keys");

  const reload = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      setKeys(await apiKeysMock.list());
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
    if (!needle) return keys;
    return keys.filter(
      (key) =>
        key.name.toLowerCase().includes(needle) ||
        key.prefix.toLowerCase().includes(needle),
    );
  }, [keys, q]);

  const stats = useMemo(
    () => ({
      total: keys.length,
      active: keys.filter((key) => key.status === "active").length,
      revoked: keys.filter((key) => key.status === "revoked").length,
      scopesInUse: new Set(keys.flatMap((key) => key.scopes)).size,
    }),
    [keys],
  );

  const usedScopes = useMemo(
    () => new Set(keys.flatMap((key) => key.scopes)),
    [keys],
  );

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

  const toggleScope = (scope: ApiKeyScope) => {
    setScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope],
    );
  };

  const resetCreateForm = () => {
    setName("");
    setScopes([]);
    setNameError("");
  };

  const handleCreate = async () => {
    if (name.trim().length < 2) {
      setNameError("Name must be at least 2 characters.");
      return;
    }
    if (scopes.length === 0) {
      pushToast({ title: "Pick at least one scope", variant: "danger" });
      return;
    }
    setCreating(true);
    try {
      const { secret } = await apiKeysMock.create(name.trim(), scopes);
      resetCreateForm();
      setCreateOpen(false);
      setCreatedSecret({ name: name.trim(), secret });
      await reload();
      pushToast({
        title: "API key created",
        message: "Copy the secret now — it will not be shown again.",
        variant: "success",
      });
    } finally {
      setCreating(false);
    }
  };

  const copySecret = async () => {
    if (!createdSecret) return;
    try {
      await navigator.clipboard.writeText(createdSecret.secret);
      pushToast({ title: "Secret copied to clipboard", variant: "success" });
    } catch {
      pushToast({
        title: "Copy failed",
        message: "Select the secret text and copy it manually.",
        variant: "danger",
      });
    }
  };

  const confirmAction = async () => {
    if (!confirm) return;
    setBusy(true);
    try {
      if (confirm.kind === "revoke") {
        await apiKeysMock.revoke(confirm.key.id);
        pushToast({
          title: `Key “${confirm.key.name}” revoked`,
          variant: "success",
        });
      } else if (confirm.kind === "delete") {
        await apiKeysMock.remove(confirm.key.id);
        pushToast({
          title: `Key “${confirm.key.name}” deleted`,
          variant: "success",
        });
      } else {
        const activeIds = [...selection.selected].filter(
          (id) => keys.find((key) => key.id === id)?.status === "active",
        );
        for (const id of activeIds) await apiKeysMock.revoke(id);
        pushToast({
          title: `${activeIds.length} key${activeIds.length === 1 ? "" : "s"} revoked`,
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
                pageItems.every((key) => selection.has(key.id))
              }
              ref={(el) => {
                if (el)
                  el.indeterminate =
                    pageItems.some((key) => selection.has(key.id)) &&
                    !pageItems.every((key) => selection.has(key.id));
              }}
              onChange={(event) =>
                selection.toggleAll(
                  pageItems.map((key) => key.id),
                  event.target.checked,
                )
              }
              aria-label="Select all keys on this page"
            />
          ),
          cell: ({ row }) => (
            <input
              type="checkbox"
              className="form-check-input"
              checked={selection.has(row.original.id)}
              onChange={() => selection.toggle(row.original.id)}
              aria-label={`Select ${row.original.name}`}
            />
          ),
        }),
        columns.accessor("name", { header: "Name", meta: { width: 200 } }),
        columns.accessor("prefix", {
          header: "Key prefix",
          cell: ({ getValue }) => <code>{getValue()}…</code>,
        }),
        columns.accessor("scopes", {
          header: "Scopes",
          cell: ({ getValue }) => (
            <span className="d-flex flex-wrap gap-1">
              {getValue().map((scope: ApiKeyScope) => (
                <span key={scope} className="badge text-bg-light border">
                  {SCOPE_LABELS[scope]}
                </span>
              ))}
            </span>
          ),
        }),
        columns.accessor("lastUsedAt", {
          header: "Last used",
          cell: ({ row }) => {
            const value = row.original.lastUsedAt;
            if (value) return formatDate(value);
            return (
              <span>
                <span className="text-muted">Never</span>{" "}
                {isStaleKey(row.original) && (
                  <span
                    className="badge text-bg-warning"
                    title="Never used for over 90 days"
                  >
                    Stale
                  </span>
                )}
              </span>
            );
          },
        }),
        columns.accessor("createdAt", {
          header: "Created",
          cell: ({ getValue }) => formatDate(getValue()),
        }),
        columns.accessor("status", {
          header: "Status",
          meta: { sticky: "right", width: 110 },
          cell: ({ getValue }) =>
            getValue() === "active" ? (
              <span className="badge text-bg-success">Active</span>
            ) : (
              <span className="badge text-bg-secondary">Revoked</span>
            ),
        }),
        columns.display({
          id: "actions",
          header: "",
          meta: { width: 112 },
          cell: ({ row }) => (
            <div className="d-flex gap-1 justify-content-end">
              {row.original.status === "active" && canManage && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-warning"
                  aria-label={`Revoke ${row.original.name}`}
                  title="Revoke key"
                  onClick={() =>
                    setConfirm({ kind: "revoke", key: row.original })
                  }
                >
                  <Ban size={15} />
                </button>
              )}
              {canManage && (
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                aria-label={`Delete ${row.original.name}`}
                title="Delete key"
                onClick={() =>
                  setConfirm({ kind: "delete", key: row.original })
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
      [pageItems, selection.selected, canManage],
    ),
    state: { columnVisibility: prefs.visibility },
    onColumnVisibilityChange: prefs.onColumnVisibilityChange,
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <>
      <PageHeader
        title="API Keys"
        subtitle="Keys for programmatic access — the full secret is shown once, at creation."
        actions={
          canManage ? (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus size={16} className="me-1" /> New API key
            </Button>
          ) : undefined
        }
      />
      <div className="row g-3 mb-3">
        <div className="col-6 col-md-3">
          <StatCard
            title="Total keys"
            value={String(stats.total)}
            change="All keys ever created"
            icon={KeyRound}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Active"
            value={String(stats.active)}
            change="Can still authenticate"
            icon={CheckCircle2}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Revoked"
            value={String(stats.revoked)}
            change="Blocked from use"
            icon={XCircle}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Scopes in use"
            value={String(stats.scopesInUse)}
            change={`Of ${API_KEY_SCOPES.length} available scopes`}
            icon={ShieldCheck}
          />
        </div>
      </div>
      <Card>
        <BulkBar count={selection.count} onClear={selection.clear}>
          {canManage && (
            <Button
              variant="warning"
              size="sm"
              onClick={() =>
                setConfirm({ kind: "bulk-revoke", count: selection.count })
              }
            >
              <Ban size={15} className="me-1" /> Revoke selected
            </Button>
          )}
        </BulkBar>
        {loading ? (
          <Loading label="Loading API keys…" />
        ) : loadError ? (
          <ErrorState
            message="Could not load API keys."
            onRetry={() => void reload()}
          />
        ) : keys.length === 0 ? (
          <EmptyState
            icon={KeyRound}
            title="No API keys yet"
            message="Create the first key to let an integration call the API."
            action={
              canManage ? (
                <Button onClick={() => setCreateOpen(true)}>New API key</Button>
              ) : undefined
            }
          />
        ) : (
          <DataTable
            table={table}
            emptyTitle="No API keys match your search"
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
                    placeholder="Search by name or prefix…"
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
        title="Create API key"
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
              Create key
            </Button>
          </>
        }
      >
        <Field label="Name" error={nameError} required>
          <input
            className="form-control"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Production sync"
            autoFocus
          />
        </Field>
        <Field
          label="Scopes"
          hint="The key can only do what its scopes allow."
          required
        >
          <div className="d-flex flex-column gap-2">
            {API_KEY_SCOPES.map((scope) => (
              <label key={scope} className="form-check mb-0">
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={scopes.includes(scope)}
                  onChange={() => toggleScope(scope)}
                />
                <span className="form-check-label">
                  {SCOPE_LABELS[scope]}{" "}
                  <span className="badge text-bg-light border">
                    {usedScopes.has(scope) ? "In use" : "Unused"}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </Field>
      </Modal>

      <Modal
        open={createdSecret !== null}
        title="Copy your secret — it will not be shown again"
        onClose={() => setCreatedSecret(null)}
        footer={
          <>
            <Button variant="outline-secondary" onClick={copySecret}>
              <Copy size={15} className="me-1" /> Copy secret
            </Button>
            <Button onClick={() => setCreatedSecret(null)}>I saved it</Button>
          </>
        }
      >
        <p className="text-muted small">
          Key “{createdSecret?.name}” was created. This is the only time the
          full secret is displayed — store it somewhere safe now.
        </p>
        <div className="alert alert-warning d-flex align-items-center gap-2 mb-0">
          <code className="flex-grow-1 text-break">
            {createdSecret?.secret}
          </code>
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={() => void copySecret()}
          >
            <Copy size={14} className="me-1" /> Copy
          </Button>
        </div>
      </Modal>

      <ConfirmModal
        open={confirm !== null}
        title={
          confirm?.kind === "revoke"
            ? "Revoke API key?"
            : confirm?.kind === "delete"
              ? "Delete API key?"
              : "Revoke selected keys?"
        }
        message={
          confirm?.kind === "revoke"
            ? `Revoke “${confirm.key.name}” (${confirm.key.prefix}…)? Calls using it will start failing immediately.`
            : confirm?.kind === "delete"
              ? `Delete “${confirm.key.name}” (${confirm.key.prefix}…)? This cannot be undone.`
              : confirm
                ? `Revoke ${confirm.count} selected key${confirm.count === 1 ? "" : "s"}? Active keys among them will stop working immediately.`
                : ""
        }
        confirmLabel={confirm?.kind === "delete" ? "Delete" : "Revoke"}
        loading={busy}
        onClose={() => setConfirm(null)}
        onConfirm={() => void confirmAction()}
      />
    </>
  );
}
