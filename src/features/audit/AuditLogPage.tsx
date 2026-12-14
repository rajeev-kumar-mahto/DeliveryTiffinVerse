import { useMemo, useState } from "react";
import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Eye, LogIn, PlusCircle, ScrollText, Trash2 } from "lucide-react";
import { DataTable, Pagination } from "@/components/ui/DataTable";
import { ExportMenu } from "@/components/ui/ExportMenu";
import {
  BulkBar,
  ColumnChooser,
  DensityToggle,
  useColumnPrefs,
  useSelectedIds,
} from "@/components/ui/tableTools";
import { ActivityTimeline } from "@/components/ui/ActivityTimeline";
import { Drawer } from "@/components/ui/overlays";
import { Card, PageHeader } from "@/components/ui/primitives";
import { StatCard } from "@/components/ui/StatCard";
import { ChartCard } from "@/components/ui/charts";
import { SearchInput } from "@/components/ui/forms";
import { readAudit, type AuditEntry } from "@/lib/audit";
import { FlatpickrField } from "@/components/ui/FlatpickrField";
import { formatDateTime } from "@/lib/utils/format";

const PAGE_SIZE = 10;
const ACTIONS = [
  "All",
  "Login",
  "Create",
  "Update",
  "Delete",
  "Export",
  "Send",
  "Revoke",
  "Test",
] as const;

const actionTone: Record<string, string> = {
  Login: "text-bg-info",
  Create: "text-bg-success",
  Update: "text-bg-primary",
  Delete: "text-bg-danger",
  Export: "text-bg-secondary",
  Send: "text-bg-primary",
  Revoke: "text-bg-danger",
  Test: "text-bg-warning",
};

const columns = createColumnHelper<AuditEntry>();

export function AuditLogPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [action, setAction] = useState<(typeof ACTIONS)[number]>("All");
  const [actor, setActor] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [detail, setDetail] = useState<AuditEntry | null>(null);
  const selection = useSelectedIds();
  const prefs = useColumnPrefs("audit-log");
  const entries = useMemo(() => readAudit(), []);

  const actors = useMemo(
    () => Array.from(new Set(entries.map((e) => e.actor))).sort(),
    [entries],
  );

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return entries.filter((entry) => {
      if (action !== "All" && entry.action !== action) return false;
      if (actor && entry.actor !== actor) return false;
      if (from && entry.at.slice(0, 10) < from) return false;
      if (to && entry.at.slice(0, 10) > to) return false;
      if (!needle) return true;
      return `${entry.actor} ${entry.action} ${entry.entity} ${entry.ip}`
        .toLowerCase()
        .includes(needle);
    });
  }, [entries, search, action, actor, from, to]);

  const auditStats = useMemo(() => {
    const countAction = (a: string) =>
      filtered.filter((entry) => entry.action === a).length;
    return {
      total: filtered.length,
      logins: countAction("Login"),
      creates: countAction("Create"),
      deletes: countAction("Delete"),
    };
  }, [filtered]);
  const actionsByType = useMemo(
    () =>
      ACTIONS.filter((a) => a !== "All")
        .map((a) => ({
          action: a,
          count: filtered.filter((entry) => entry.action === a).length,
        }))
        .filter((entry) => entry.count > 0),
    [filtered],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = useMemo(
    () => filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filtered, safePage],
  );

  const table = useReactTable({
    data: pageItems,
    state: {
      columnVisibility: { ...prefs.visibility, ip: prefs.visibility.ip ?? false },
    },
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
                pageItems.length > 0 &&
                pageItems.every((e) => selection.has(e.id))
              }
              ref={(el) => {
                if (el)
                  el.indeterminate =
                    pageItems.some((e) => selection.has(e.id)) &&
                    !pageItems.every((e) => selection.has(e.id));
              }}
              onChange={(event) =>
                selection.toggleAll(
                  pageItems.map((e) => e.id),
                  event.target.checked,
                )
              }
              aria-label="Select all entries on this page"
            />
          ),
          cell: ({ row }) => (
            <input
              type="checkbox"
              className="form-check-input"
              checked={selection.has(row.original.id)}
              onChange={() => selection.toggle(row.original.id)}
              aria-label={`Select entry ${row.original.id}`}
            />
          ),
        }),
        columns.accessor("actor", {
          header: "Actor",
          meta: { width: 150 },
          cell: ({ getValue }) => <strong>{getValue()}</strong>,
        }),
        columns.accessor("action", {
          header: "Action",
          meta: { sticky: "right", width: 110 },
          cell: ({ getValue }) => (
            <span
              className={`badge ${actionTone[getValue()] ?? "text-bg-secondary"}`}
            >
              {getValue()}
            </span>
          ),
        }),
        columns.accessor("entity", { header: "Entity" }),
        columns.accessor("at", {
          header: "Timestamp",
          cell: ({ getValue }) => formatDateTime(getValue()),
        }),
        columns.accessor("ip", {
          header: "IP address",
          cell: ({ getValue }) => <code>{getValue()}</code>,
        }),
        columns.display({
          id: "actions",
          header: "",
          meta: { width: 56 },
          cell: ({ row }) => (
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              aria-label={`View ${row.original.entity}`}
              onClick={() => setDetail(row.original)}
            >
              <Eye size={15} />
            </button>
          ),
        }),
      ],
      [pageItems, selection],
    ),
    getCoreRowModel: getCoreRowModel(),
  });

  const toRow = (entry: AuditEntry) => ({
    Actor: entry.actor,
    Action: entry.action,
    Entity: entry.entity,
    Timestamp: formatDateTime(entry.at),
    IP: entry.ip,
  });

  return (
    <>
      <PageHeader
        title="Audit Log"
        subtitle="Every important action, who did it and when."
      />
      <div className="row g-3 mb-3">
        <div className="col-6 col-md-3">
          <StatCard
            title="Total entries"
            value={String(auditStats.total)}
            change="Matching current filters"
            icon={ScrollText}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Logins"
            value={String(auditStats.logins)}
            change="Login actions"
            icon={LogIn}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Creates"
            value={String(auditStats.creates)}
            change="Create actions"
            icon={PlusCircle}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Deletes"
            value={String(auditStats.deletes)}
            change="Delete actions"
            icon={Trash2}
          />
        </div>
      </div>
      <Card>
        <BulkBar count={selection.count} onClear={selection.clear}>
          <ExportMenu
            rows={() => filtered.filter((e) => selection.has(e.id)).map(toRow)}
            filename="audit-log-selected"
          />
        </BulkBar>
        <DataTable
          table={table}
          emptyTitle="No audit entries match your filters"
          noDataTitle="No audit entries yet"
          isFiltered={
            search.trim() !== "" ||
            action !== "All" ||
            actor !== "" ||
            from !== "" ||
            to !== ""
          }
          onClearFilters={() => {
            setSearch("");
            setAction("All");
            setActor("");
            setFrom("");
            setTo("");
            setPage(1);
          }}
          density={prefs.density}
          stickyOverride={prefs.stickyOverride}
          toolbar={
            <div className="d-flex flex-wrap gap-2 align-items-end">
              <div className="flex-grow-1" style={{ minWidth: 220 }}>
                <SearchInput
                  value={search}
                  onChange={(value) => {
                    setSearch(value);
                    setPage(1);
                  }}
                  placeholder="Search actor, action or entity…"
                />
              </div>
              <select
                className="form-select w-auto"
                value={action}
                aria-label="Filter by action"
                onChange={(event) => {
                  setAction(event.target.value as (typeof ACTIONS)[number]);
                  setPage(1);
                }}
              >
                {ACTIONS.map((item) => (
                  <option key={item} value={item}>
                    {item === "All" ? "All actions" : item}
                  </option>
                ))}
              </select>
              <select
                className="form-select w-auto"
                value={actor}
                aria-label="Filter by actor"
                onChange={(event) => {
                  setActor(event.target.value);
                  setPage(1);
                }}
              >
                <option value="">All actors</option>
                {actors.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <div style={{ width: 170 }}>
                <FlatpickrField
                  label="From date"
                  mode="single"
                  value={from}
                  onChange={(value) => {
                    setFrom(value);
                    setPage(1);
                  }}
                />
              </div>
              <div style={{ width: 170 }}>
                <FlatpickrField
                  label="To date"
                  mode="single"
                  value={to}
                  onChange={(value) => {
                    setTo(value);
                    setPage(1);
                  }}
                />
              </div>
              <ExportMenu
                rows={() => filtered.map(toRow)}
                filename="audit-log"
              />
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
      </Card>
      <div className="row g-3 mt-3">
        <div className="col-12 col-lg-6">
          <ChartCard
            title="Entries by action"
            kind="bar"
            categories={actionsByType.map((entry) => entry.action)}
            series={[
              {
                name: "Entries",
                data: actionsByType.map((entry) => entry.count),
              },
            ]}
            height={260}
          />
        </div>
        <div className="col-12 col-lg-6">
          <Card title="Recent activity">
            <ActivityTimeline items={filtered} limit={6} />
          </Card>
        </div>
      </div>
      <Drawer
        open={detail !== null}
        title="Audit entry"
        onClose={() => setDetail(null)}
      >
        {detail && (
          <dl className="row small">
            <dt className="col-4">Actor</dt>
            <dd className="col-8">{detail.actor}</dd>
            <dt className="col-4">Action</dt>
            <dd className="col-8">
              <span
                className={`badge ${actionTone[detail.action] ?? "text-bg-secondary"}`}
              >
                {detail.action}
              </span>
            </dd>
            <dt className="col-4">Entity</dt>
            <dd className="col-8">{detail.entity}</dd>
            <dt className="col-4">Timestamp</dt>
            <dd className="col-8">{formatDateTime(detail.at)}</dd>
            <dt className="col-4">IP address</dt>
            <dd className="col-8">
              <code>{detail.ip}</code>
            </dd>
            <dt className="col-4">Entry ID</dt>
            <dd className="col-8">
              <code>{detail.id}</code>
            </dd>
          </dl>
        )}
      </Drawer>
    </>
  );
}
