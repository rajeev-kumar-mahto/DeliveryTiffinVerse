import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Download,
  DownloadCloud,
  FileSpreadsheet,
  FileText,
  Printer,
  RotateCcw,
  Trash2,
} from "lucide-react";
import {
  EXPORTS_CHANGED_EVENT,
  clearFinishedExports,
  deriveExportStatus,
  downloadExportRecord,
  formatExportSize,
  readExportRecords,
  retryExport,
  type ExportRecord,
  type ExportStatus,
} from "@/lib/api/exports";
import { ConfirmModal } from "@/components/ui/Modal";
import { Card, EmptyState, PageHeader } from "@/components/ui/primitives";
import { SearchInput } from "@/components/ui/forms";
import { useUiStore } from "@/lib/store/ui";
import { formatDateTime } from "@/lib/utils/format";

const PAGE_SIZE = 10;

const STATUS_TONE: Record<ExportStatus, string> = {
  QUEUED: "text-bg-secondary",
  PROCESSING: "text-bg-warning",
  READY: "text-bg-success",
  FAILED: "text-bg-danger",
};

const FORMAT_ICON = {
  csv: FileText,
  xlsx: FileSpreadsheet,
  pdf: FileText,
  print: Printer,
} as const;

/** Live view of the registry: re-reads localStorage twice a second so an
    export started on any page (Users, Products, Reports, Audit Log…)
    appears here and walks QUEUED → PROCESSING → READY on its own. */
function useExportCentre() {
  const [records, setRecords] = useState<ExportRecord[]>(() =>
    readExportRecords().map((record) => ({ ...record, status: deriveExportStatus(record) })),
  );
  const refresh = useCallback(() => {
    setRecords((previous) => {
      const next = readExportRecords().map((record) => ({
        ...record,
        status: deriveExportStatus(record),
      }));
      return JSON.stringify(previous) === JSON.stringify(next) ? previous : next;
    });
  }, []);
  useEffect(() => {
    const timer = window.setInterval(refresh, 500);
    window.addEventListener(EXPORTS_CHANGED_EVENT, refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener(EXPORTS_CHANGED_EVENT, refresh);
    };
  }, [refresh]);
  return { records, refresh };
}

export function ExportsPage() {
  const { records, refresh } = useExportCentre();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | ExportStatus>("ALL");
  const [sourceFilter, setSourceFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [confirmingClear, setConfirmingClear] = useState(false);
  const pushToast = useUiStore((state) => state.pushToast);

  const sources = useMemo(
    () => [...new Set(records.map((record) => record.source))].sort(),
    [records],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return records.filter(
      (record) =>
        (statusFilter === "ALL" || record.status === statusFilter) &&
        (sourceFilter === "ALL" || record.source === sourceFilter) &&
        (query === "" || record.filename.toLowerCase().includes(query)),
    );
  }, [records, search, statusFilter, sourceFilter]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, sourceFilter]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const counts = useMemo(() => {
    const ready = records.filter((record) => record.status === "READY").length;
    const inProgress = records.filter(
      (record) => record.status === "QUEUED" || record.status === "PROCESSING",
    ).length;
    const failed = records.filter((record) => record.status === "FAILED").length;
    return { total: records.length, ready, inProgress, failed };
  }, [records]);
  const finishedCount = counts.ready + counts.failed;

  const handleDownload = (record: ExportRecord) => {
    if (!downloadExportRecord(record)) {
      pushToast({ title: "That file is no longer stored locally.", variant: "danger" });
    }
  };

  const handleRetry = (record: ExportRecord) => {
    if (retryExport(record.id)) {
      refresh();
      pushToast({ title: `Retrying ${record.filename}.`, variant: "info" });
    }
  };

  const handleClearFinished = () => {
    clearFinishedExports();
    setConfirmingClear(false);
    refresh();
    pushToast({ title: "Finished exports cleared.", variant: "success" });
  };

  return (
    <div>
      <PageHeader
        title="Export Centre"
        subtitle="Every file this workspace has produced — list exports, reports and audit downloads, in one place."
        actions={
          <button
            type="button"
            className="btn btn-outline-secondary d-inline-flex align-items-center gap-1"
            disabled={finishedCount === 0}
            onClick={() => setConfirmingClear(true)}
          >
            <Trash2 size={16} /> Clear finished
          </button>
        }
      />

      <div className="row g-2 mb-3">
        {[
          { label: "Total exports", value: counts.total },
          { label: "Ready to download", value: counts.ready },
          { label: "In progress", value: counts.inProgress },
          { label: "Failed", value: counts.failed },
        ].map((stat) => (
          <div key={stat.label} className="col-6 col-md-3">
            <div className="card shadow-sm">
              <div className="card-body py-2 px-3">
                <div className="h5 mb-0 fw-bold">{stat.value}</div>
                <div className="text-muted small">{stat.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Card
        title="Exports"
        subtitle={`${filtered.length} of ${records.length} exports`}
        actions={
          <div className="d-flex flex-wrap gap-2">
            <select
              className="form-select form-select-sm w-auto"
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as "ALL" | ExportStatus)}
            >
              <option value="ALL">All statuses</option>
              <option value="QUEUED">Queued</option>
              <option value="PROCESSING">Processing</option>
              <option value="READY">Ready</option>
              <option value="FAILED">Failed</option>
            </select>
            <select
              className="form-select form-select-sm w-auto"
              aria-label="Filter by source"
              value={sourceFilter}
              onChange={(event) => setSourceFilter(event.target.value)}
            >
              <option value="ALL">All sources</option>
              {sources.map((source) => (
                <option key={source} value={source}>
                  {source}
                </option>
              ))}
            </select>
          </div>
        }
      >
        <div className="mb-3" style={{ maxWidth: 360 }}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search exports…" />
        </div>

        {visible.length === 0 ? (
          <EmptyState
            title={records.length === 0 ? "No exports yet" : "No exports match these filters"}
            message={
              records.length === 0
                ? "Export a list from Users, Products, Reports or the Audit Log and it will appear here."
                : "Try a different search term, status or source."
            }
            icon={DownloadCloud}
          />
        ) : (
          <>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th scope="col">File</th>
                    <th scope="col">Source</th>
                    <th scope="col">Format</th>
                    <th scope="col">Status</th>
                    <th scope="col">Date</th>
                    <th scope="col">Size</th>
                    <th scope="col">
                      <span className="visually-hidden">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((record) => {
                    const FormatIcon = FORMAT_ICON[record.format];
                    const inProgress = record.status === "QUEUED" || record.status === "PROCESSING";
                    return (
                      <tr key={record.id}>
                        <td>
                          <span className="d-flex align-items-center gap-2">
                            <FormatIcon size={16} className="text-muted flex-shrink-0" aria-hidden="true" />
                            <span className="text-break">{record.filename}</span>
                          </span>
                          {record.status === "FAILED" && record.error && (
                            <span className="d-block small text-danger mt-1">{record.error}</span>
                          )}
                        </td>
                        <td>{record.source}</td>
                        <td>
                          <span className="badge text-bg-secondary text-uppercase">{record.format}</span>
                        </td>
                        <td>
                          <span className="d-inline-flex align-items-center gap-2">
                            {inProgress && (
                              <span className="spinner-border spinner-border-sm" role="status" aria-label="Export in progress" />
                            )}
                            <span className={`badge ${STATUS_TONE[record.status]}`}>{record.status}</span>
                          </span>
                        </td>
                        <td className="text-nowrap">{formatDateTime(new Date(record.createdAt))}</td>
                        <td className="text-nowrap">{formatExportSize(record.size)}</td>
                        <td className="text-nowrap">
                          {record.status === "READY" && record.format !== "print" && (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                              disabled={!record.payload}
                              title={record.payload ? `Download ${record.filename}` : "This file is no longer stored locally"}
                              onClick={() => handleDownload(record)}
                            >
                              <Download size={14} /> Download
                            </button>
                          )}
                          {record.status === "READY" && record.format === "print" && (
                            <span className="text-muted small">Printed</span>
                          )}
                          {record.status === "FAILED" && (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-warning d-inline-flex align-items-center gap-1"
                              onClick={() => handleRetry(record)}
                            >
                              <RotateCcw size={14} /> Retry
                            </button>
                          )}
                          {inProgress && <span className="text-muted small">Preparing…</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {pageCount > 1 && (
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-3">
                <span className="text-muted small">
                  Page {safePage} of {pageCount}
                </span>
                <span className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    disabled={safePage <= 1}
                    onClick={() => setPage((value) => Math.max(1, value - 1))}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    disabled={safePage >= pageCount}
                    onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
                  >
                    Next
                  </button>
                </span>
              </div>
            )}
          </>
        )}
      </Card>

      <ConfirmModal
        open={confirmingClear}
        title="Clear finished exports"
        message={`Remove all ${finishedCount} finished (ready or failed) export${finishedCount === 1 ? "" : "s"} from the Export Centre? Files already downloaded to your device are not affected.`}
        confirmLabel="Clear finished"
        onClose={() => setConfirmingClear(false)}
        onConfirm={handleClearFinished}
      />
    </div>
  );
}
