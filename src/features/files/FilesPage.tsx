import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Download,
  FileText,
  Files,
  Folder as FolderIcon,
  Grid,
  HardDrive,
  Image,
  List,
  Move,
  Pencil,
  Trash2,
  Upload,
} from "lucide-react";
import clsx from "clsx";
import { filesMock, type ManagedFile } from "@/mocks/filesApi";
import { FileIcon } from "@/components/ui/FileIcon";
import { FileUploader, FilePreviewContent } from "@/components/ui/FileUploader";
import { BulkBar, useSelectedIds } from "@/components/ui/tableTools";
import { ExportMenu } from "@/components/ui/ExportMenu";
import { ConfirmModal, Modal } from "@/components/ui/Modal";
import {
  Button,
  Card,
  EmptyState,
  Loading,
  PageHeader,
} from "@/components/ui/primitives";
import { StatCard } from "@/components/ui/StatCard";
import { ChartCard } from "@/components/ui/charts";
import { SearchInput } from "@/components/ui/forms";
import { formatDate, formatDateTime } from "@/lib/utils/format";
import { useUiStore } from "@/lib/store/ui";
import { useAuthStore } from "@/lib/store/auth";

function formatSize(kb: number): string {
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
  return `${kb} KB`;
}

const DOCUMENT_KINDS: ManagedFile["kind"][] = [
  "pdf",
  "word",
  "excel",
  "powerpoint",
  "text",
];

/** Image thumbnail with a FileIcon fallback when the image fails to load. */
function FileThumb({
  file,
  className,
  width,
  height,
  iconSize,
}: {
  file: ManagedFile;
  className?: string;
  width?: number;
  height?: number;
  iconSize?: number;
}) {
  const [failed, setFailed] = useState(false);
  if (!file.thumbnailUrl || failed)
    return <FileIcon kind={file.kind} size={iconSize ?? 28} />;
  return (
    <img
      src={file.thumbnailUrl}
      alt={file.name}
      className={className}
      width={width}
      height={height}
      onError={() => setFailed(true)}
    />
  );
}

export function FilesPage() {
  const [folder, setFolder] = useState("All");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const selection = useSelectedIds();
  const selected = [...selection.selected];
  const [uploadOpen, setUploadOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<ManagedFile | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [moveTarget, setMoveTarget] = useState<ManagedFile | null>(null);
  const [preview, setPreview] = useState<ManagedFile | null>(null);
  const [deleting, setDeleting] = useState<
    | { kind: "single"; file: ManagedFile }
    | { kind: "bulk"; count: number }
    | null
  >(null);
  const client = useQueryClient();
  const pushToast = useUiStore((state) => state.pushToast);
  const canManage = useAuthStore((state) => state.hasPermission("files.manage"));
  const addedUploadIds = useRef(new Set<string>());
  const { data, isLoading } = useQuery({
    queryKey: ["files", folder, search],
    queryFn: () => filesMock.list(folder, search),
  });
  const folders = filesMock.folders();
  const totalKb = filesMock.totalSizeKb();
  const usedPct = Math.min(100, Math.round((totalKb / (500 * 1024)) * 100));
  const { data: allFiles } = useQuery({
    queryKey: ["files", "All", ""],
    queryFn: () => filesMock.list("All", ""),
  });
  const fileStats = useMemo(() => {
    const rows = allFiles ?? [];
    return {
      total: rows.length,
      totalKb: rows.reduce((sum, file) => sum + file.sizeKb, 0),
      images: rows.filter((file) => file.kind === "image").length,
      documents: rows.filter((file) => DOCUMENT_KINDS.includes(file.kind))
        .length,
    };
  }, [allFiles]);
  const folderCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const file of allFiles ?? [])
      counts.set(file.folder, (counts.get(file.folder) ?? 0) + 1);
    return counts;
  }, [allFiles]);
  const storageByType = useMemo(() => {
    const groups: { label: string; kinds: ManagedFile["kind"][] }[] = [
      { label: "Images", kinds: ["image"] },
      {
        label: "Documents",
        kinds: ["pdf", "word", "excel", "powerpoint", "text"],
      },
      { label: "Video", kinds: ["video"] },
      { label: "Audio", kinds: ["audio"] },
      { label: "Archives", kinds: ["zip"] },
      { label: "Code", kinds: ["code"] },
      { label: "Other", kinds: ["other", "folder"] },
    ];
    return groups
      .map((group) => ({
        label: group.label,
        sizeKb: (allFiles ?? [])
          .filter((file) => group.kinds.includes(file.kind))
          .reduce((sum, file) => sum + file.sizeKb, 0),
      }))
      .filter((group) => group.sizeKb > 0);
  }, [allFiles]);

  const invalidate = () =>
    void client.invalidateQueries({ queryKey: ["files"] });
  const remove = useMutation({
    mutationFn: (id: string) => filesMock.remove(id),
    onSuccess: () => {
      invalidate();
      pushToast({ title: "File deleted", variant: "success" });
    },
  });
  const rename = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      filesMock.rename(id, name),
    onSuccess: () => {
      invalidate();
      setRenameTarget(null);
    },
  });
  const move = useMutation({
    mutationFn: ({ id, to }: { id: string; to: string }) =>
      filesMock.move(id, to),
    onSuccess: () => {
      invalidate();
      setMoveTarget(null);
      pushToast({ title: "File moved", variant: "success" });
    },
  });

  const confirmDelete = () => {
    if (!deleting) return;
    if (deleting.kind === "single") remove.mutate(deleting.file.id);
    else selected.forEach((id) => remove.mutate(id));
    selection.clear();
    setDeleting(null);
  };

  const selectedFiles = useMemo(
    () => (data ?? []).filter((f) => selection.has(f.id)),
    [data, selection],
  );
  const toggleSelect = (id: string) => selection.toggle(id);

  return (
    <>
      <PageHeader
        title="Files"
        subtitle="Folders, upload, rename, move, bulk actions — every file type has its own icon."
        actions={
          canManage ? (
            <Button onClick={() => setUploadOpen(true)}>
              <Upload size={15} className="me-1" /> Upload
            </Button>
          ) : undefined
        }
      />
      <div className="row g-3 mb-3">
        <div className="col-6 col-md-3">
          <StatCard
            title="Total files"
            value={String(fileStats.total)}
            change="All folders"
            icon={Files}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Total size"
            value={formatSize(fileStats.totalKb)}
            change="All folders"
            icon={HardDrive}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Images"
            value={String(fileStats.images)}
            change="Image files"
            icon={Image}
          />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Documents"
            value={String(fileStats.documents)}
            change="PDF, Word, Excel, PPT, text"
            icon={FileText}
          />
        </div>
      </div>
      <div className="row g-3">
        <div className="col-12 col-md-3">
          <Card title="Folders">
            <div className="list-group list-group-flush">
              {["All", ...folders].map((name) => (
                <button
                  key={name}
                  type="button"
                  className={clsx(
                    "list-group-item list-group-item-action d-flex align-items-center gap-2",
                    folder === name && "active",
                  )}
                  onClick={() => setFolder(name)}
                >
                  <FolderIcon size={16} /> {name}
                  <span className="text-muted small ms-auto">
                    {name === "All"
                      ? (allFiles ?? []).length
                      : (folderCounts.get(name) ?? 0)}
                  </span>
                </button>
              ))}
            </div>
            <hr />
            <p className="small text-muted mb-1">
              Storage used: {formatSize(totalKb)} of 500 MB ({usedPct}%)
            </p>
            <div
              className="progress"
              role="progressbar"
              aria-valuenow={usedPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Storage used"
            >
              <div className="progress-bar" style={{ width: `${usedPct}%` }} />
            </div>
          </Card>
        </div>
        <div className="col-12 col-md-9">
          <Card>
            <div className="d-flex flex-wrap gap-2 mb-3">
              <div className="flex-grow-1" style={{ minWidth: 200 }}>
                <SearchInput
                  value={search}
                  onChange={setSearch}
                  placeholder="Search files…"
                />
              </div>
              <div className="btn-group" role="group" aria-label="View">
                <button
                  type="button"
                  className={clsx(
                    "btn btn-outline-secondary",
                    view === "grid" && "active",
                  )}
                  aria-label="Grid view"
                  onClick={() => setView("grid")}
                >
                  <Grid size={16} />
                </button>
                <button
                  type="button"
                  className={clsx(
                    "btn btn-outline-secondary",
                    view === "list" && "active",
                  )}
                  aria-label="List view"
                  onClick={() => setView("list")}
                >
                  <List size={16} />
                </button>
              </div>
            </div>
            <BulkBar count={selection.count} onClear={selection.clear}>
              <ExportMenu
                rows={() =>
                  selectedFiles.map((f) => ({
                    Name: f.name,
                    Folder: f.folder,
                    Kind: f.kind,
                    SizeKB: f.sizeKb,
                    Modified: formatDate(f.modifiedAt),
                  }))
                }
                filename="files-selected"
              />
              <select
                className="form-select form-select-sm w-auto"
                aria-label="Move selected files to folder"
                defaultValue=""
                onChange={(event) => {
                  const to = event.target.value;
                  if (!to) return;
                  const ids = [...selection.selected];
                  void Promise.all(
                    ids.map((id) => filesMock.move(id, to)),
                  ).then(() => {
                    invalidate();
                    selection.clear();
                    pushToast({
                      title: `${ids.length} files moved to ${to}`,
                      variant: "success",
                    });
                  });
                  event.target.value = "";
                }}
              >
                <option value="" disabled>
                  Move to…
                </option>
                {folders.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              {canManage && (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() =>
                    setDeleting({ kind: "bulk", count: selected.length })
                  }
                >
                  <Trash2 size={14} className="me-1" /> Delete selected
                </Button>
              )}
            </BulkBar>
            {selected.length > 0 && (
              <p className="text-muted small mb-2">
                Selected: {selectedFiles.map((f) => f.name).join(", ")}
              </p>
            )}
            {isLoading ? (
              <Loading label="Loading files…" />
            ) : !data || data.length === 0 ? (
              <EmptyState
                icon={Files}
                title="No files here"
                message="Upload the first file or try another folder."
                action={
                  canManage ? (
                    <Button onClick={() => setUploadOpen(true)}>Upload</Button>
                  ) : undefined
                }
              />
            ) : view === "grid" ? (
              <div className="row g-3">
                {data.map((file) => (
                  <div className="col-6 col-md-4 col-xl-3" key={file.id}>
                    <div
                      className={clsx(
                        "card h-100",
                        selected.includes(file.id) && "border-primary",
                      )}
                    >
                      <div className="card-body text-center">
                        <input
                          type="checkbox"
                          className="form-check-input position-absolute top-0 start-0 m-2"
                          checked={selected.includes(file.id)}
                          onChange={() => toggleSelect(file.id)}
                          aria-label={`Select ${file.name}`}
                        />
                        <button
                          type="button"
                          className="btn p-0 border-0 bg-transparent"
                          onClick={() => setPreview(file)}
                          aria-label={`Preview ${file.name}`}
                        >
                          <FileThumb
                            file={file}
                            className="rounded object-fit-cover mb-2"
                            width={120}
                            height={84}
                            iconSize={28}
                          />
                        </button>
                        <strong
                          className="d-block text-truncate"
                          title={file.name}
                        >
                          {file.name}
                        </strong>
                        <span className="text-muted small d-block">
                          {formatSize(file.sizeKb)} ·{" "}
                          {formatDate(file.modifiedAt)}
                        </span>
                        <span className="text-muted small d-block">
                          {file.folder}
                        </span>
                        <div className="d-flex justify-content-center gap-1 mt-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            aria-label={`Rename ${file.name}`}
                            title="Rename"
                            onClick={() => {
                              setRenameTarget(file);
                              setRenameValue(file.name);
                            }}
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            aria-label={`Move ${file.name}`}
                            title="Move"
                            onClick={() => setMoveTarget(file)}
                          >
                            <Move size={13} />
                          </button>
                          {canManage && (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              aria-label={`Delete ${file.name}`}
                              title="Delete"
                              onClick={() =>
                                setDeleting({ kind: "single", file })
                              }
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th scope="col">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          checked={
                            data.length > 0 && selected.length === data.length
                          }
                          onChange={() =>
                            selection.toggleAll(
                              data.map((f) => f.id),
                              selected.length !== data.length,
                            )
                          }
                          aria-label="Select all files"
                        />
                      </th>
                      <th scope="col">Name</th>
                      <th scope="col">Size</th>
                      <th scope="col">Modified</th>
                      <th scope="col">Folder</th>
                      <th scope="col" />
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((file) => (
                      <tr key={file.id}>
                        <td>
                          <input
                            type="checkbox"
                            className="form-check-input"
                            checked={selected.includes(file.id)}
                            onChange={() => toggleSelect(file.id)}
                            aria-label={`Select ${file.name}`}
                          />
                        </td>
                        <td>
                          <span className="d-flex align-items-center gap-2">
                            <FileThumb
                              file={file}
                              className="rounded object-fit-cover"
                              width={36}
                              height={28}
                              iconSize={18}
                            />
                            <button
                              type="button"
                              className="btn btn-link p-0 text-start"
                              title={file.name}
                              onClick={() => setPreview(file)}
                            >
                              {file.name}
                            </button>
                          </span>
                        </td>
                        <td>{formatSize(file.sizeKb)}</td>
                        <td>{formatDate(file.modifiedAt)}</td>
                        <td>{file.folder}</td>
                        <td>
                          {canManage && (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              aria-label={`Delete ${file.name}`}
                              title="Delete"
                              onClick={() =>
                                setDeleting({ kind: "single", file })
                              }
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </div>
      <div className="row g-3 mt-3">
        <div className="col-12">
          <ChartCard
            title="Storage by type"
            kind="donut"
            categories={storageByType.map((entry) => entry.label)}
            series={storageByType.map((entry) => entry.sizeKb)}
            height={260}
          />
        </div>
      </div>
      <Modal
        open={uploadOpen}
        title="Upload files"
        onClose={() => setUploadOpen(false)}
      >
        <FileUploader
          accept="*/*"
          maxSizeMb={100}
          onFiles={(uploaded) => {
            const fresh = uploaded.filter(
              (item) =>
                item.status === "done" &&
                !addedUploadIds.current.has(item.id),
            );
            fresh.forEach((item) => {
              addedUploadIds.current.add(item.id);
              void filesMock
                .add({
                  name: item.file.name,
                  sizeKb: Math.round(item.file.size / 1024),
                  folder: folder === "All" ? "Documents" : folder,
                  url: item.objectUrl,
                })
                .then(() => invalidate());
            });
            if (fresh.length > 0)
              pushToast({
                title: "Upload complete",
                message: `${fresh.length} file(s) added.`,
                variant: "success",
              });
          }}
        />
      </Modal>
      <Modal
        open={renameTarget !== null}
        title="Rename file"
        onClose={() => setRenameTarget(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setRenameTarget(null)}>
              Cancel
            </Button>
            <Button
              onClick={() =>
                renameTarget &&
                rename.mutate({ id: renameTarget.id, name: renameValue })
              }
            >
              Rename
            </Button>
          </>
        }
      >
        <label className="form-label" htmlFor="rename-input">
          New name
        </label>
        <input
          id="rename-input"
          className="form-control"
          value={renameValue}
          onChange={(event) => setRenameValue(event.target.value)}
        />
      </Modal>
      <Modal
        open={moveTarget !== null}
        title="Move file"
        onClose={() => setMoveTarget(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setMoveTarget(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                const select = document.getElementById(
                  "move-folder",
                ) as HTMLSelectElement | null;
                if (moveTarget && select)
                  move.mutate({ id: moveTarget.id, to: select.value });
              }}
            >
              Move
            </Button>
          </>
        }
      >
        <label className="form-label" htmlFor="move-folder">
          Destination folder
        </label>
        <select
          id="move-folder"
          className="form-select"
          defaultValue={moveTarget?.folder}
        >
          {folders.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </Modal>
      <Modal
        open={preview !== null}
        title={preview?.name ?? "Preview"}
        onClose={() => setPreview(null)}
        size="lg"
        footer={
          preview ? (
            <>
              {preview.url ? (
                <a
                  className="btn btn-primary"
                  href={preview.url}
                  download={preview.name}
                >
                  <Download size={15} className="me-1" /> Download
                </a>
              ) : null}
              <Button
                variant="danger"
                onClick={() => {
                  setDeleting({ kind: "single", file: preview });
                  setPreview(null);
                }}
              >
                <Trash2 size={15} className="me-1" /> Delete
              </Button>
            </>
          ) : undefined
        }
      >
        {preview && (
          <FilePreviewContent
            name={preview.name}
            url={preview.url ?? preview.thumbnailUrl ?? null}
            kind={preview.kind}
            sizeText={formatSize(preview.sizeKb)}
            dateText={formatDateTime(preview.modifiedAt)}
          />
        )}
      </Modal>
      <ConfirmModal
        open={deleting !== null}
        title={
          deleting?.kind === "bulk" ? "Delete selected files?" : "Delete file?"
        }
        message={
          deleting?.kind === "single"
            ? `Delete “${deleting.file.name}”? This cannot be undone.`
            : deleting
              ? `Delete ${deleting.count} selected files? This cannot be undone.`
              : ""
        }
        loading={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
      />
    </>
  );
}
