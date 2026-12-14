import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { useAuthStore } from "@/lib/store/auth";
import { useUiStore } from "@/lib/store/ui";
import { errorMessage } from "@/lib/api/client";
import type { ExportRow } from "@/lib/api/exports";
import { z } from "zod";
import {
  useBulkDeleteUsers,
  useBulkStatusUsers,
  useCreateUser,
  useDeleteUser,
  useUsers,
  useUsersAll,
} from "@/features/users/hooks";
import type { User } from "@/features/users/types";
import { userStatus } from "@/features/users/types";
import { UserFormModal } from "@/features/users/UserFormModal";
import { UserWizardModal } from "@/features/users/UserWizardModal";
import { DataTable, Pagination } from "@/components/ui/DataTable";
import {
  BulkBar,
  ColumnChooser,
  DensityToggle,
  CsvImport,
  SavedViewsBar,
  useColumnPrefs,
  useSavedViews,
  type SavedViewState,
} from "@/components/ui/tableTools";
import { ExportMenu } from "@/components/ui/ExportMenu";
import {
  FilterButton,
  FilterChips,
  FilterSheet,
  type ActiveFilter,
} from "@/components/ui/FilterSheet";
import { SearchInput } from "@/components/ui/forms";
import { ConfirmModal } from "@/components/ui/Modal";
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  PageHeader,
} from "@/components/ui/primitives";
import { StatCard } from "@/components/ui/StatCard";
import { ChartCard } from "@/components/ui/charts";
import { formatDate } from "@/lib/utils/format";

const columns = createColumnHelper<User>();

const statusTone: Record<User["status"], string> = {
  active: "text-bg-success",
  invited: "text-bg-warning",
  suspended: "text-bg-secondary",
};
const roleOptions = ["admin", "manager", "editor", "viewer"];

type DeleteTarget =
  { kind: "single"; user: User } | { kind: "bulk"; count: number };
interface SheetDraft {
  q: string;
  status: string;
  role: string;
  from: string;
  to: string;
}
const emptyDraft: SheetDraft = {
  q: "",
  status: "",
  role: "",
  from: "",
  to: "",
};

function toExportRow(user: User): ExportRow {
  return {
    Name: user.name,
    Email: user.email,
    Roles: user.roles.join(", "),
    Status: user.status,
    Created: formatDate(user.createdAt),
  };
}

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function monthLabel(yearMonth: string): string {
  const [year, month] = yearMonth.split("-");
  return `${MONTH_SHORT[Number(month) - 1] ?? ""} ${year}`;
}

export function UsersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [editing, setEditing] = useState<User | "new" | null>(null);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [deleting, setDeleting] = useState<DeleteTarget | null>(null);
  const [deletingView, setDeletingView] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draft, setDraft] = useState<SheetDraft>(emptyDraft);
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const canCreate = useAuthStore((state) => state.hasPermission("users.create"));
  const canEdit = useAuthStore((state) => state.hasPermission("users.edit"));
  const canDelete = useAuthStore((state) => state.hasPermission("users.delete"));
  const pushToast = useUiStore((state) => state.pushToast);
  const deleteUser = useDeleteUser();
  const bulkDelete = useBulkDeleteUsers();
  const bulkStatus = useBulkStatusUsers();
  const createUser = useCreateUser();
  const prefs = useColumnPrefs("users");
  const { views, saveView, deleteView, setDefault } = useSavedViews("users");
  const [activeViewId, setActiveViewId] = useState<string | null>(null);

  const q = searchParams.get("q") ?? "";
  const status = searchParams.get("status") ?? "";
  const role = searchParams.get("role") ?? "";
  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const filterParams = {
    page,
    pageSize: 10,
    search: q || undefined,
    status: status || undefined,
    role: role || undefined,
    from: from || undefined,
    to: to || undefined,
  };
  const exportParams = {
    search: q || undefined,
    status: status || undefined,
    role: role || undefined,
    from: from || undefined,
    to: to || undefined,
  };

  const { data, isLoading, isError, refetch } = useUsers(filterParams);
  const { data: exportRows } = useUsersAll(exportParams);

  useEffect(() => {
    setRowSelection({});
  }, [searchParams]);

  useEffect(() => {
    const onNew = () => {
      if (canCreate) setWizardOpen(true);
    };
    window.addEventListener("asb:new", onNew);
    return () => window.removeEventListener("asb:new", onNew);
  }, [canCreate]);

  const updateParams = (
    patch: Record<string, string | undefined>,
    resetPage = true,
  ) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (resetPage) next.delete("page");
    setSearchParams(next, { replace: true });
  };

  const activeFilters: ActiveFilter[] = [];
  if (q) activeFilters.push({ key: "q", label: "Search", value: q });
  if (status)
    activeFilters.push({ key: "status", label: "Status", value: status });
  if (role) activeFilters.push({ key: "role", label: "Role", value: role });
  if (from || to)
    activeFilters.push({
      key: "dates",
      label: "Created",
      value: `${from || "…"} – ${to || "…"}`,
    });
  const sheetActiveCount = [status, role, from, to].filter(Boolean).length;

  const removeFilter = (key: string) => {
    if (key === "q") updateParams({ q: undefined });
    else if (key === "status") updateParams({ status: undefined });
    else if (key === "role") updateParams({ role: undefined });
    else if (key === "dates") updateParams({ from: undefined, to: undefined });
  };
  const clearAllFilters = () =>
    updateParams({
      q: undefined,
      status: undefined,
      role: undefined,
      from: undefined,
      to: undefined,
    });

  const items = data?.items ?? [];
  const userStats = useMemo(() => {
    const rows = exportRows ?? [];
    const latestMonth = rows.reduce((latest, user) => {
      const month = user.createdAt.slice(0, 7);
      return month > latest ? month : latest;
    }, "");
    return {
      total: rows.length,
      active: rows.filter((user) => user.status === "active").length,
      admins: rows.filter((user) => user.roles.includes("admin")).length,
      newThisMonth: latestMonth
        ? rows.filter((user) => user.createdAt.slice(0, 7) === latestMonth)
            .length
        : 0,
      latestMonth,
    };
  }, [exportRows]);
  const roleCounts = useMemo(
    () =>
      roleOptions
        .map((role) => ({
          role,
          count: (exportRows ?? []).filter((user) => user.roles.includes(role))
            .length,
        }))
        .filter((entry) => entry.count > 0),
    [exportRows],
  );
  const signupsByMonth = useMemo(() => {
    const counts = new Map<string, number>();
    for (const user of exportRows ?? []) {
      const month = user.createdAt.slice(0, 7);
      counts.set(month, (counts.get(month) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [exportRows]);
  const selectedIds = Object.keys(rowSelection).filter(
    (id) => rowSelection[id],
  );
  const selectedRows = items.filter((user) => rowSelection[user.id]);

  const table = useReactTable({
    data: items,
    columns: useMemo(
      () => [
        columns.display({
          id: "select",
          header: ({ table: t }) => (
            <input
              type="checkbox"
              className="form-check-input"
              checked={t.getIsAllPageRowsSelected()}
              ref={(el) => {
                if (el) el.indeterminate = t.getIsSomePageRowsSelected();
              }}
              onChange={t.getToggleAllPageRowsSelectedHandler()}
              aria-label="Select all rows on this page"
            />
          ),
          cell: ({ row }) => (
            <input
              type="checkbox"
              className="form-check-input"
              checked={row.getIsSelected()}
              onChange={row.getToggleSelectedHandler()}
              aria-label={`Select ${row.original.name}`}
            />
          ),
        }),
        // Code-chosen sticky columns: Email stays pinned left after Name, Status
        // stays pinned right before Actions — the chooser reads/writes the same state.
        columns.accessor("name", { header: "Name", meta: { width: 200 } }),
        columns.accessor("email", {
          header: "Email",
          meta: { sticky: "left", width: 240 },
        }),
        columns.accessor("id", { header: "ID", meta: { width: 90 } }),
        columns.accessor("roles", {
          header: "Roles",
          cell: ({ getValue }) => getValue().join(", "),
        }),
        columns.accessor("status", {
          header: "Status",
          meta: { sticky: "right", width: 120 },
          cell: ({ row }) => (
            <span className={`badge ${statusTone[row.original.status]}`}>
              {row.original.status}
            </span>
          ),
        }),
        columns.display({
          id: "age",
          header: "Account age",
          meta: { width: 110 },
          cell: ({ row }) =>
            `${Math.max(0, Math.floor((Date.now() - new Date(row.original.createdAt).getTime()) / 86400000))} days`,
        }),
        columns.accessor("createdAt", {
          header: "Created",
          cell: ({ getValue }) => formatDate(getValue()),
        }),
        columns.display({
          id: "actions",
          header: "",
          meta: { width: 112 },
          cell: ({ row }) => (
            <div className="d-flex gap-1 justify-content-end">
              {canEdit && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary"
                  aria-label={`Edit ${row.original.name}`}
                  onClick={() => setEditing(row.original)}
                >
                  <Pencil size={15} />
                </button>
              )}
              {canDelete && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  aria-label={`Delete ${row.original.name}`}
                  onClick={() =>
                    setDeleting({ kind: "single", user: row.original })
                  }
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          ),
        }),
      ],
      [canEdit, canDelete],
    ),
    state: { rowSelection, columnVisibility: { id: false, age: false, ...prefs.visibility } },
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: prefs.onColumnVisibilityChange,
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
  });

  const currentViewState = (): SavedViewState => ({
    params: { q, status, role, from, to },
    hidden: Object.entries(prefs.visibility)
      .filter(([, visible]) => visible === false)
      .map(([id]) => id),
    sticky: prefs.stickyOverride,
  });
  const activeView = views.find((view) => view.id === activeViewId) ?? null;
  const viewModified = activeView
    ? JSON.stringify(currentViewState()) !== JSON.stringify(activeView.state)
    : false;

  const applyView = (view: { id: string; state: SavedViewState }) => {
    setActiveViewId(view.id);
    const params = view.state.params;
    updateParams({
      q: params.q || undefined,
      status: params.status || undefined,
      role: params.role || undefined,
      from: params.from || undefined,
      to: params.to || undefined,
    });
    const visibility: Record<string, boolean> = {};
    for (const id of view.state.hidden) visibility[id] = false;
    prefs.onColumnVisibilityChange(visibility);
    for (const [id, side] of Object.entries(view.state.sticky))
      prefs.setSticky(id, side);
  };

  const userCsvSchema = z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters."),
    email: z.string().email("Enter a valid email address."),
    role: z.enum(roleOptions as [string, ...string[]]),
    status: z.enum(userStatus),
  });

  const confirmDelete = () => {
    if (!deleting) return;
    if (deleting.kind === "single") {
      deleteUser.mutate(deleting.user.id, {
        onSuccess: () => {
          pushToast({ title: "User deleted", variant: "success" });
          setDeleting(null);
        },
        onError: (error) =>
          pushToast({
            title: "Delete failed",
            message: errorMessage(error),
            variant: "danger",
          }),
      });
    } else {
      bulkDelete.mutate(selectedIds, {
        onSuccess: () => {
          pushToast({
            title: `${selectedIds.length} users deleted`,
            variant: "success",
          });
          setRowSelection({});
          setDeleting(null);
        },
        onError: (error) =>
          pushToast({
            title: "Delete failed",
            message: errorMessage(error),
            variant: "danger",
          }),
      });
    }
  };

  return (
    <>
      <PageHeader
        title="Users"
        subtitle="Manage accounts, roles and access."
        actions={
          canCreate ? (
            <Button onClick={() => setWizardOpen(true)}>
              <Plus size={16} className="me-1" /> New user
            </Button>
          ) : undefined
        }
      />
      <div className="row g-3 mb-3">
        <div className="col-6 col-md-3">
          <StatCard
            title="Total users"
            value={String(userStats.total)}
            change="Matching current filters"
            icon={Users}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Active"
            value={String(userStats.active)}
            change="Status is active"
            icon={UserCheck}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Admins"
            value={String(userStats.admins)}
            change="Hold the admin role"
            icon={ShieldCheck}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="New this month"
            value={String(userStats.newThisMonth)}
            change={
              userStats.latestMonth
                ? `Joined in ${monthLabel(userStats.latestMonth)}`
                : "No signups yet"
            }
            icon={UserPlus}
          />
        </div>
      </div>
      <Card>
        <div className="mb-3">
          <SavedViewsBar
            views={views}
            activeViewId={activeViewId}
            modified={viewModified}
            onApply={applyView}
            onDelete={(id) => {
              setDeletingView({
                id,
                name: views.find((v) => v.id === id)?.name ?? "this view",
              });
            }}
            onToggleDefault={(id) =>
              setDefault(views.find((v) => v.id === id)?.isDefault ? null : id)
            }
            onSave={(name) =>
              setActiveViewId(saveView(name, currentViewState()).id)
            }
            onUpdate={() => {
              if (activeView)
                saveView(activeView.name, currentViewState(), activeView.id);
            }}
          />
        </div>
        <BulkBar count={selectedIds.length} onClear={() => setRowSelection({})}>
          <ExportMenu
            rows={() => selectedRows.map(toExportRow)}
            filename="users-selected"
          />
          <select
            className="form-select form-select-sm w-auto"
            aria-label="Bulk change status"
            defaultValue=""
            onChange={(event) => {
              const next = event.target.value as User["status"];
              if (!next) return;
              bulkStatus.mutate(
                { ids: selectedIds, status: next },
                {
                  onSuccess: () => {
                    pushToast({
                      title: `${selectedIds.length} users set to ${next}`,
                      variant: "success",
                    });
                    setRowSelection({});
                  },
                  onError: (error) =>
                    pushToast({
                      title: "Bulk status failed",
                      message: errorMessage(error),
                      variant: "danger",
                    }),
                },
              );
              event.target.value = "";
            }}
          >
            <option value="" disabled>
              Set status…
            </option>
            <option value="active">Active</option>
            <option value="invited">Invited</option>
            <option value="suspended">Suspended</option>
          </select>
          {canDelete && (
            <Button
              variant="danger"
              size="sm"
              onClick={() =>
                setDeleting({ kind: "bulk", count: selectedIds.length })
              }
            >
              <Trash2 size={15} className="me-1" /> Delete selected
            </Button>
          )}
        </BulkBar>
        {isError || (!data && !isLoading) ? (
          <ErrorState
            message="Could not load users."
            onRetry={() => void refetch()}
          />
        ) : data && data.items.length === 0 && activeFilters.length === 0 && !isLoading ? (
          <EmptyState
            icon={Users}
            title="No users yet"
            message="Add the first user to see the table pattern."
            action={
              canCreate ? (
                <Button onClick={() => setWizardOpen(true)}>New user</Button>
              ) : undefined
            }
          />
        ) : (
          <DataTable
            table={table}
            isLoading={isLoading}
            emptyTitle="No users match your filters"
            isFiltered={activeFilters.length > 0}
            onClearFilters={clearAllFilters}
            density={prefs.density}
            stickyOverride={prefs.stickyOverride}
            toolbar={
              <>
                <div className="d-flex flex-wrap gap-2">
                  <div className="flex-grow-1" style={{ minWidth: 220 }}>
                    <SearchInput
                      value={q}
                      onChange={(value) =>
                        updateParams({ q: value || undefined })
                      }
                      placeholder="Search by name…"
                    />
                  </div>
                  <select
                    className="form-select w-auto"
                    value={status}
                    onChange={(event) =>
                      updateParams({ status: event.target.value || undefined })
                    }
                    aria-label="Filter by status"
                  >
                    <option value="">All statuses</option>
                    <option value="active">Active</option>
                    <option value="invited">Invited</option>
                    <option value="suspended">Suspended</option>
                  </select>
                  <select
                    className="form-select w-auto"
                    value={role}
                    onChange={(event) =>
                      updateParams({ role: event.target.value || undefined })
                    }
                    aria-label="Filter by role"
                  >
                    <option value="">All roles</option>
                    {roleOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <FilterButton
                    activeCount={sheetActiveCount}
                    onClick={() => {
                      setDraft({ q, status, role, from, to });
                      setSheetOpen(true);
                    }}
                  />
                  <ColumnChooser table={table} prefs={prefs} />
                  <DensityToggle prefs={prefs} />
                  <CsvImport
                    title="Import users from CSV"
                    templateName="users-template"
                    columns={[
                      { key: "name", label: "Name" },
                      { key: "email", label: "Email" },
                      { key: "role", label: "Role" },
                      { key: "status", label: "Status" },
                    ]}
                    exampleRow={{
                      name: "Ada Lovelace",
                      email: "ada@example.com",
                      role: "editor",
                      status: "active",
                    }}
                    schema={userCsvSchema}
                    onImport={async (rows) => {
                      for (const row of rows) {
                        await createUser.mutateAsync({
                          name: row.name,
                          email: row.email,
                          roles: [row.role],
                          status: row.status,
                        });
                      }
                      pushToast({
                        title: `${rows.length} users imported`,
                        variant: "success",
                      });
                    }}
                  />
                  <ExportMenu
                    rows={() => (exportRows ?? []).map(toExportRow)}
                    filename="users"
                    disabled={exportRows === undefined}
                  />
                </div>
                <FilterChips
                  filters={activeFilters}
                  onRemove={removeFilter}
                  onClearAll={clearAllFilters}
                />
              </>
            }
            footer={
              <Pagination
                meta={
                  data?.meta ?? {
                    total: 0,
                    page: 1,
                    pageSize: 10,
                    totalPages: 1,
                  }
                }
                onPage={(nextPage) =>
                  updateParams({ page: String(nextPage) }, false)
                }
              />
            }
          />
        )}
      </Card>
      <div className="row g-3 mt-3">
        <div className="col-12 col-lg-6">
          <ChartCard
            title="Users by role"
            kind="donut"
            categories={roleCounts.map((entry) => entry.role)}
            series={roleCounts.map((entry) => entry.count)}
            height={260}
          />
        </div>
        <div className="col-12 col-lg-6">
          <ChartCard
            title="Signups by month"
            kind="bar"
            categories={signupsByMonth.map(([month]) => monthLabel(month))}
            series={[
              {
                name: "Signups",
                data: signupsByMonth.map(([, count]) => count),
              },
            ]}
            height={260}
          />
        </div>
      </div>
      <UserFormModal user={editing} onClose={() => setEditing(null)} />
      <UserWizardModal
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        onQuickAdd={() => {
          setWizardOpen(false);
          setEditing("new");
        }}
      />
      <FilterSheet
        open={sheetOpen}
        title="Filter users"
        activeCount={sheetActiveCount}
        onClose={() => setSheetOpen(false)}
        onClear={() => {
          setDraft(emptyDraft);
          clearAllFilters();
          setSheetOpen(false);
        }}
        onApply={() => {
          updateParams({
            q: draft.q || undefined,
            status: draft.status || undefined,
            role: draft.role || undefined,
            from: draft.from || undefined,
            to: draft.to || undefined,
          });
          setSheetOpen(false);
        }}
      >
        <div className="mb-3">
          <label className="form-label" htmlFor="users-filter-q">
            Search
          </label>
          <input
            id="users-filter-q"
            className="form-control"
            value={draft.q}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, q: event.target.value }))
            }
            placeholder="Search by name…"
          />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="users-filter-status">
            Status
          </label>
          <select
            id="users-filter-status"
            className="form-select"
            value={draft.status}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, status: event.target.value }))
            }
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="invited">Invited</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="users-filter-role">
            Role
          </label>
          <select
            id="users-filter-role"
            className="form-select"
            value={draft.role}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, role: event.target.value }))
            }
          >
            <option value="">All roles</option>
            {roleOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <div className="row">
          <div className="col-6">
            <div className="mb-3">
              <label className="form-label" htmlFor="users-filter-from">
                Created from
              </label>
              <input
                id="users-filter-from"
                type="date"
                className="form-control"
                value={draft.from}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, from: event.target.value }))
                }
              />
            </div>
          </div>
          <div className="col-6">
            <div className="mb-3">
              <label className="form-label" htmlFor="users-filter-to">
                Created to
              </label>
              <input
                id="users-filter-to"
                type="date"
                className="form-control"
                value={draft.to}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, to: event.target.value }))
                }
              />
            </div>
          </div>
        </div>
      </FilterSheet>
      <ConfirmModal
        open={deleting !== null}
        title={
          deleting?.kind === "bulk" ? "Delete selected users?" : "Delete user?"
        }
        message={
          deleting?.kind === "single"
            ? `Delete ${deleting.user.name} (${deleting.user.email})? This cannot be undone.`
            : deleting
              ? `Delete ${deleting.count} selected users? This cannot be undone.`
              : ""
        }
        onClose={() => setDeleting(null)}
        loading={deleteUser.isPending || bulkDelete.isPending}
        onConfirm={confirmDelete}
      />
      <ConfirmModal
        open={deletingView !== null}
        title="Delete saved view?"
        message={
          deletingView
            ? `Delete view “${deletingView.name}”? This cannot be undone.`
            : ""
        }
        onClose={() => setDeletingView(null)}
        onConfirm={() => {
          if (!deletingView) return;
          deleteView(deletingView.id);
          if (deletingView.id === activeViewId) setActiveViewId(null);
          setDeletingView(null);
        }}
      />
    </>
  );
}
