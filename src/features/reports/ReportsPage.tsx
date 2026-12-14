import { useEffect, useMemo, useState } from "react";
import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Activity,
  BarChart3,
  Download,
  FileSpreadsheet,
  FileText,
  Megaphone,
  Package,
  Printer,
  Trash2,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { broadcastMock } from "@/mocks/broadcastApi";
import { mockApi } from "@/mocks/mockApi";
import {
  reportsMock,
  REPORT_TYPES,
  type ReportFormat,
  type ReportJob,
  type ReportType,
} from "@/mocks/reportsApi";
import { readAudit } from "@/lib/audit";
import {
  buildCsv,
  buildPdf,
  buildXlsx,
  downloadBlob,
  printRows,
  type ExportRow,
} from "@/lib/api/exports";
import { DataTable, Pagination } from "@/components/ui/DataTable";
import { ProgressBar, type ProgressTone } from "@/components/ui/ProgressBar";
import {
  BulkBar,
  ColumnChooser,
  DensityToggle,
  useColumnPrefs,
  useSelectedIds,
} from "@/components/ui/tableTools";
import { ConfirmModal } from "@/components/ui/Modal";
import {
  Button,
  Card,
  EmptyState,
  PageHeader,
} from "@/components/ui/primitives";
import { SearchInput } from "@/components/ui/forms";
import { FlatpickrField } from "@/components/ui/FlatpickrField";
import { StatCard } from "@/components/ui/StatCard";
import { useUiStore } from "@/lib/store/ui";
import { formatDate, formatDateTime } from "@/lib/utils/format";

const columns = createColumnHelper<ReportJob>();
const PAGE_SIZE = 10;

const TYPE_ICONS: Record<ReportType, LucideIcon> = {
  users: Users,
  products: Package,
  revenue: BarChart3,
  activity: Activity,
  broadcasts: Megaphone,
};

const STATUS_OPTIONS: Record<ReportType, { value: string; label: string }[]> = {
  users: [
    { value: "active", label: "Active" },
    { value: "invited", label: "Invited" },
    { value: "suspended", label: "Suspended" },
  ],
  products: [
    { value: "active", label: "Active" },
    { value: "draft", label: "Draft" },
  ],
  revenue: [],
  activity: [
    { value: "Login", label: "Login" },
    { value: "Create", label: "Create" },
    { value: "Update", label: "Update" },
    { value: "Delete", label: "Delete" },
    { value: "Export", label: "Export" },
  ],
  broadcasts: [
    { value: "SENT", label: "Sent" },
    { value: "QUEUED", label: "Queued" },
    { value: "SENDING", label: "Sending" },
    { value: "FAILED", label: "Failed" },
  ],
};

const STATUS_TONE: Record<ReportJob["status"], string> = {
  QUEUED: "text-bg-secondary",
  PROCESSING: "text-bg-warning",
  READY: "text-bg-success",
  FAILED: "text-bg-danger",
};

/** Generation progress: QUEUED 20% → PROCESSING (indeterminate, real total
    unknown) → READY 100%. FAILED shows a full danger bar. */
const STATUS_PROGRESS: Record<
  ReportJob["status"],
  { value: number; tone: ProgressTone; indeterminate?: boolean }
> = {
  QUEUED: { value: 20, tone: "info" },
  PROCESSING: { value: 0, tone: "primary", indeterminate: true },
  READY: { value: 100, tone: "success" },
  FAILED: { value: 100, tone: "danger" },
};

interface TypeDraft {
  from: string;
  to: string;
  status: string;
  format: ReportFormat;
}

const emptyDraft: TypeDraft = { from: "", to: "", status: "", format: "csv" };

function inDateRange(isoDay: string, from: string, to: string): boolean {
  return (!from || isoDay >= from) && (!to || isoDay <= to);
}

function filtersLabel(draft: TypeDraft, statusLabel: string): string {
  const range =
    draft.from || draft.to
      ? `${draft.from || "…"} → ${draft.to || "…"}`
      : "All dates";
  return `${range} · ${statusLabel}`;
}

async function buildRows(
  type: ReportType,
  draft: TypeDraft,
): Promise<ExportRow[]> {
  const { from, to, status } = draft;
  if (type === "users") {
    const result = await mockApi.listUsers({
      page: 1,
      pageSize: 1000,
      from: from || undefined,
      to: to || undefined,
      status: status || undefined,
    });
    return result.items.map((user) => ({
      Name: user.name,
      Email: user.email,
      Roles: user.roles.join(", "),
      Status: user.status,
      Created: formatDate(user.createdAt),
    }));
  }
  if (type === "products") {
    const result = await mockApi.listProducts({
      page: 1,
      pageSize: 1000,
      from: from || undefined,
      to: to || undefined,
      status: status || undefined,
    });
    return result.items.map((product) => ({
      Name: product.name,
      SKU: product.sku,
      Category: product.category,
      Price: product.price,
      Stock: product.stock,
      "Stock value": product.price * product.stock,
      Status: product.status,
      Created: formatDate(product.createdAt),
    }));
  }
  if (type === "revenue") {
    const stats = await mockApi.dashboard();
    return stats.revenueSeries
      .map((point, index) => ({
        Month: point.month,
        "Month no.": index + 1,
        Revenue: point.value,
      }))
      .filter((row) => {
        const day = `2026-${String(row["Month no."]).padStart(2, "0")}-01`;
        return inDateRange(day, from, to);
      })
      .map((row) => ({ Month: `${row.Month} 2026`, Revenue: row.Revenue }));
  }
  if (type === "activity") {
    return readAudit()
      .filter(
        (entry) =>
          inDateRange(entry.at.slice(0, 10), from, to) &&
          (!status || entry.action === status),
      )
      .map((entry) => ({
        Actor: entry.actor,
        Action: entry.action,
        Entity: entry.entity,
        IP: entry.ip,
        Time: formatDateTime(entry.at),
      }));
  }
  const broadcasts = await broadcastMock.list();
  return broadcasts
    .filter(
      (broadcast) =>
        inDateRange(broadcast.sentAt.slice(0, 10), from, to) &&
        (!status || broadcast.status === status),
    )
    .map((broadcast) => ({
      Title: broadcast.title,
      Audience: broadcast.audienceLabel,
      Channels: broadcast.channels.join(", "),
      Status: broadcast.status,
      Sent: formatDate(broadcast.sentAt),
    }));
}

function downloadRows(
  rows: ExportRow[],
  format: ReportFormat | "print",
  filename: string,
  title: string,
): void {
  if (format === "csv")
    downloadBlob(
      new Blob([buildCsv(rows)], { type: "text/csv" }),
      `${filename}.csv`,
    );
  else if (format === "xlsx") downloadBlob(buildXlsx(rows), `${filename}.xlsx`);
  else if (format === "pdf")
    downloadBlob(buildPdf(rows, title), `${filename}.pdf`);
  else printRows(rows, title);
}

function refreshJobs(): ReportJob[] {
  return reportsMock
    .list()
    .map((job) => ({ ...job, status: reportsMock.statusOf(job) }));
}

export function ReportsPage() {
  const [jobs, setJobs] = useState<ReportJob[]>(() => refreshJobs());
  const [drafts, setDrafts] = useState<Record<ReportType, TypeDraft>>({
    users: { ...emptyDraft },
    products: { ...emptyDraft },
    revenue: { ...emptyDraft },
    activity: { ...emptyDraft },
    broadcasts: { ...emptyDraft },
  });
  const [generating, setGenerating] = useState<ReportType | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [removing, setRemoving] = useState<ReportJob | null>(null);
  const [busy, setBusy] = useState(false);
  const pushToast = useUiStore((state) => state.pushToast);
  const selection = useSelectedIds();
  const prefs = useColumnPrefs("reports");

  const pending = jobs.some(
    (job) => job.status === "QUEUED" || job.status === "PROCESSING",
  );
  useEffect(() => {
    if (!pending) return;
    const timer = window.setInterval(() => setJobs(refreshJobs()), 400);
    return () => window.clearInterval(timer);
  }, [pending]);

  const stats = useMemo(
    () => ({
      total: jobs.length,
      ready: jobs.filter((job) => job.status === "READY").length,
      pending: jobs.filter(
        (job) => job.status === "QUEUED" || job.status === "PROCESSING",
      ).length,
      rows: jobs.reduce((sum, job) => sum + job.rows.length, 0),
    }),
    [jobs],
  );

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return jobs;
    return jobs.filter((job) =>
      `${job.title} ${job.filters} ${job.type} ${job.status}`
        .toLowerCase()
        .includes(needle),
    );
  }, [jobs, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = useMemo(
    () => filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filtered, safePage],
  );

  const updateDraft = (type: ReportType, patch: Partial<TypeDraft>) => {
    setDrafts((prev) => ({ ...prev, [type]: { ...prev[type]!, ...patch } }));
  };

  const handleGenerate = async (type: ReportType) => {
    const meta = REPORT_TYPES.find((entry) => entry.id === type)!;
    const draft = drafts[type]!;
    const statusLabel = draft.status
      ? (STATUS_OPTIONS[type].find((option) => option.value === draft.status)
          ?.label ?? draft.status)
      : "All statuses";
    setGenerating(type);
    try {
      const rows = await buildRows(type, draft);
      reportsMock.create(
        type,
        meta.title,
        filtersLabel(draft, statusLabel),
        draft.format,
        rows,
      );
      setJobs(refreshJobs());
      pushToast({
        title: `${meta.title} queued`,
        message: `${rows.length} row${rows.length === 1 ? "" : "s"} — downloads appear when it is ready.`,
        variant: "success",
      });
    } finally {
      setGenerating(null);
    }
  };

  const downloadJob = (job: ReportJob, format: ReportFormat | "print") => {
    downloadRows(job.rows, format, `${job.type}-report-${job.id}`, job.title);
  };

  const bulkDownload = (format: ReportFormat | "print") => {
    const selected = jobs.filter(
      (job) => selection.has(job.id) && job.status === "READY",
    );
    if (selected.length === 0) {
      pushToast({
        title: "Nothing ready to export",
        message: "Only READY reports can be exported.",
        variant: "danger",
      });
      return;
    }
    const rows = selected.flatMap((job) =>
      job.rows.map((row) => ({ Report: job.title, ...row })),
    );
    downloadRows(
      rows,
      format,
      `reports-export-${selected.length}`,
      "Selected reports",
    );
    pushToast({
      title: `Exported ${selected.length} report${selected.length === 1 ? "" : "s"}`,
      message: `${rows.length} rows in one file.`,
      variant: "success",
    });
  };

  const table = useReactTable({
    data: pageItems,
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
                pageItems.length > 0 &&
                pageItems.every((job) => selection.has(job.id))
              }
              ref={(el) => {
                if (el)
                  el.indeterminate =
                    pageItems.some((job) => selection.has(job.id)) &&
                    !pageItems.every((job) => selection.has(job.id));
              }}
              onChange={(event) =>
                selection.toggleAll(
                  pageItems.map((job) => job.id),
                  event.target.checked,
                )
              }
              aria-label="Select all reports on this page"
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
        columns.accessor("title", { header: "Report", meta: { width: 190 } }),
        columns.accessor("createdAt", {
          header: "Generated",
          cell: ({ getValue }) => formatDateTime(new Date(getValue())),
        }),
        columns.accessor("filters", { header: "Filters" }),
        columns.accessor("format", {
          header: "Format",
          cell: ({ getValue }) => (
            <span className="badge text-bg-light border text-uppercase">
              {getValue()}
            </span>
          ),
        }),
        columns.display({
          id: "rows",
          header: "Rows",
          cell: ({ row }) => String(row.original.rows.length),
        }),
        columns.accessor("status", {
          header: "Status",
          meta: { sticky: "right", width: 120 },
          cell: ({ getValue }) => {
            const status = getValue() as ReportJob["status"];
            const progress = STATUS_PROGRESS[status];
            return (
              <span className="d-block" style={{ minWidth: 104 }}>
                <span className={`badge ${STATUS_TONE[status]}`}>{status}</span>
                <ProgressBar
                  value={progress.value}
                  tone={progress.tone}
                  indeterminate={progress.indeterminate}
                  size="sm"
                  label={`Report ${status.toLowerCase()}`}
                  className="mt-1"
                />
              </span>
            );
          },
        }),
        columns.display({
          id: "actions",
          header: "",
          meta: { width: 220 },
          cell: ({ row }) => {
            const job = row.original;
            const ready = job.status === "READY";
            return (
              <div className="d-flex gap-1 justify-content-end">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary"
                  disabled={!ready}
                  title="Download CSV"
                  onClick={() => downloadJob(job, "csv")}
                >
                  CSV
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary"
                  disabled={!ready}
                  title="Download Excel"
                  onClick={() => downloadJob(job, "xlsx")}
                >
                  XLSX
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary"
                  disabled={!ready}
                  title="Download PDF"
                  onClick={() => downloadJob(job, "pdf")}
                >
                  PDF
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  disabled={!ready}
                  title="Print report"
                  aria-label={`Print ${job.title}`}
                  onClick={() => downloadJob(job, "print")}
                >
                  <Printer size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  title="Remove report"
                  aria-label={`Remove ${job.title}`}
                  onClick={() => setRemoving(job)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            );
          },
        }),
      ],
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [pageItems, selection.selected],
    ),
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <>
      <PageHeader
        title="Reports"
        subtitle="Generate a report, then download it as CSV, Excel or PDF — or print it."
      />
      <div className="row g-3 mb-3">
        <div className="col-6 col-md-3">
          <StatCard
            title="Total reports"
            value={String(stats.total)}
            change="All time"
            icon={BarChart3}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Ready"
            value={String(stats.ready)}
            change="Available to download"
            icon={FileText}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Queued / Processing"
            value={String(stats.pending)}
            change="Still being built"
            icon={Activity}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Rows generated"
            value={String(stats.rows)}
            change="Across all reports"
            icon={FileSpreadsheet}
          />
        </div>
      </div>

      <div className="row g-3 mb-3" id="report-generators">
        {REPORT_TYPES.map((type) => {
          const draft = drafts[type.id]!;
          const Icon = TYPE_ICONS[type.id];
          const statusOptions = STATUS_OPTIONS[type.id];
          return (
            <div key={type.id} className="col-12 col-md-6 col-xl-4">
              <Card
                title={
                  <span className="d-inline-flex align-items-center gap-2">
                    <Icon size={18} /> {type.title}
                  </span>
                }
                subtitle={type.description}
              >
                <div className="row g-2">
                  <div className="col-6">
                    <FlatpickrField
                      label="From"
                      mode="single"
                      value={draft.from}
                      onChange={(value) =>
                        updateDraft(type.id, { from: value })
                      }
                    />
                  </div>
                  <div className="col-6">
                    <FlatpickrField
                      label="To"
                      mode="single"
                      value={draft.to}
                      onChange={(value) => updateDraft(type.id, { to: value })}
                    />
                  </div>
                  {statusOptions.length > 0 && (
                    <div className="col-6">
                      <label
                        className="form-label small mb-1"
                        htmlFor={`reports-${type.id}-status`}
                      >
                        Status
                      </label>
                      <select
                        id={`reports-${type.id}-status`}
                        className="form-select form-select-sm"
                        value={draft.status}
                        onChange={(event) =>
                          updateDraft(type.id, { status: event.target.value })
                        }
                      >
                        <option value="">All statuses</option>
                        {statusOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div
                    className={statusOptions.length > 0 ? "col-6" : "col-12"}
                  >
                    <label
                      className="form-label small mb-1"
                      htmlFor={`reports-${type.id}-format`}
                    >
                      Format
                    </label>
                    <select
                      id={`reports-${type.id}-format`}
                      className="form-select form-select-sm"
                      value={draft.format}
                      onChange={(event) =>
                        updateDraft(type.id, {
                          format: event.target.value as ReportFormat,
                        })
                      }
                    >
                      <option value="csv">CSV</option>
                      <option value="xlsx">Excel</option>
                      <option value="pdf">PDF</option>
                    </select>
                  </div>
                </div>
                <Button
                  className="mt-3 w-100"
                  loading={generating === type.id}
                  onClick={() => void handleGenerate(type.id)}
                >
                  <Download size={15} className="me-1" /> Generate {type.title}
                </Button>
              </Card>
            </div>
          );
        })}
      </div>

      <Card
        title="Past reports"
        subtitle="Jobs are stored in this browser. Select rows to export several reports into one file."
      >
        <BulkBar count={selection.count} onClear={selection.clear}>
          <Button
            variant="outline-primary"
            size="sm"
            onClick={() => bulkDownload("csv")}
          >
            Export selected (CSV)
          </Button>
          <Button
            variant="outline-primary"
            size="sm"
            onClick={() => bulkDownload("xlsx")}
          >
            Export selected (Excel)
          </Button>
          <Button
            variant="outline-primary"
            size="sm"
            onClick={() => bulkDownload("pdf")}
          >
            Export selected (PDF)
          </Button>
        </BulkBar>
        {jobs.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No reports yet"
            message="Pick a report type above and generate your first report."
            action={
              <Button
                onClick={() =>
                  document
                    .getElementById("report-generators")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
              >
                <Download size={15} className="me-1" /> Generate your first
                report
              </Button>
            }
          />
        ) : (
          <DataTable
            table={table}
            emptyTitle="No reports match your search"
            isFiltered={search.trim() !== ""}
            onClearFilters={() => {
              setSearch("");
              setPage(1);
            }}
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
                    onChange={(value) => {
                      setSearch(value);
                      setPage(1);
                    }}
                    placeholder="Search reports…"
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

      <ConfirmModal
        open={removing !== null}
        title="Remove report?"
        message={
          removing
            ? `Remove “${removing.title}” (${removing.filters})? Its rows will be deleted from this browser.`
            : ""
        }
        loading={busy}
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          if (!removing) return;
          setBusy(true);
          reportsMock.remove(removing.id);
          setJobs(refreshJobs());
          pushToast({ title: "Report removed", variant: "success" });
          setRemoving(null);
          setBusy(false);
        }}
      />
    </>
  );
}
