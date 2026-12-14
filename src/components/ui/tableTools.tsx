import { useEffect, useState, type ReactNode } from "react";
import type {
  Table as TanStackTable,
  VisibilityState,
} from "@tanstack/react-table";
import {
  Columns3,
  Download,
  RotateCcw,
  Rows2,
  Rows3,
  Upload,
} from "lucide-react";
import { z } from "zod";
import clsx from "clsx";
import type { Density } from "@/lib/theme";
import { DENSITIES } from "@/lib/theme";
import { useUiStore } from "@/lib/store/ui";
import type { StickyOverride, StickySide } from "@/components/ui/DataTable";
import { defaultStickySide } from "@/components/ui/DataTable";
import { FileUploader } from "@/components/ui/FileUploader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/primitives";
import { downloadBlob } from "@/lib/api/exports";

/* ------------------------------------------------------------------ */
/* Column preferences: visibility + sticky overrides + row density,    */
/* per table. Code defaults win on FIRST load; once the user changes    */
/* something in the chooser it is stored in localStorage and wins      */
/* after that. Density unset means "follow the global appearance".     */
/* ------------------------------------------------------------------ */

export interface ColumnPrefs {
  hidden: string[];
  sticky: StickyOverride;
  density?: Density;
}

function prefsKey(tableId: string): string {
  return `asb_table_${tableId}`;
}

function loadPrefs(tableId: string): ColumnPrefs {
  try {
    const raw = localStorage.getItem(prefsKey(tableId));
    if (!raw) return { hidden: [], sticky: {} };
    const parsed = JSON.parse(raw) as Partial<ColumnPrefs>;
    return {
      hidden: Array.isArray(parsed.hidden) ? parsed.hidden : [],
      sticky: parsed.sticky ?? {},
      density:
        parsed.density === "comfortable" || parsed.density === "compact"
          ? parsed.density
          : undefined,
    };
  } catch {
    return { hidden: [], sticky: {} };
  }
}

export interface ColumnPrefsApi {
  visibility: VisibilityState;
  onColumnVisibilityChange: (
    updater: VisibilityState | ((prev: VisibilityState) => VisibilityState),
  ) => void;
  stickyOverride: StickyOverride;
  setSticky: (columnId: string, side: StickySide | null) => void;
  resetPrefs: () => void;
  hasCustomPrefs: boolean;
  density: Density | undefined;
  setDensity: (density: Density) => void;
}

export function useColumnPrefs(tableId: string): ColumnPrefsApi {
  const [prefs, setPrefs] = useState<ColumnPrefs>(() => loadPrefs(tableId));
  const [visibility, setVisibility] = useState<VisibilityState>(() => {
    const initial = loadPrefs(tableId);
    const state: VisibilityState = {};
    for (const id of initial.hidden) state[id] = false;
    return state;
  });

  useEffect(() => {
    try {
      localStorage.setItem(prefsKey(tableId), JSON.stringify(prefs));
    } catch {
      // storage unavailable; prefs still apply for this session
    }
  }, [prefs, tableId]);

  const onColumnVisibilityChange = (
    updater: VisibilityState | ((prev: VisibilityState) => VisibilityState),
  ) => {
    setVisibility((prev) =>
      typeof updater === "function" ? updater(prev) : updater,
    );
  };

  // Persist hidden columns whenever visibility changes. This lives in an
  // effect, not inside the setVisibility updater: updaters must be pure, and
  // a setState inside one re-triggers the table's visibility sync in a loop
  // (Maximum update depth exceeded on every table that wires this hook).
  useEffect(() => {
    const hidden = Object.entries(visibility)
      .filter(([, visible]) => visible === false)
      .map(([id]) => id);
    setPrefs((current) =>
      current.hidden.length === hidden.length &&
      current.hidden.every((id, i) => id === hidden[i])
        ? current
        : { ...current, hidden },
    );
  }, [visibility, tableId]);

  const setSticky = (columnId: string, side: StickySide | null) => {
    setPrefs((current) => ({
      ...current,
      sticky: { ...current.sticky, [columnId]: side },
    }));
  };

  const setDensity = (density: Density) => {
    setPrefs((current) => ({ ...current, density }));
  };

  const resetPrefs = () => {
    setPrefs({ hidden: [], sticky: {}, density: undefined });
    setVisibility({});
    try {
      localStorage.removeItem(prefsKey(tableId));
    } catch {
      // ignore
    }
  };

  return {
    visibility,
    onColumnVisibilityChange,
    stickyOverride: prefs.sticky,
    setSticky,
    resetPrefs,
    hasCustomPrefs:
      prefs.hidden.length > 0 ||
      Object.keys(prefs.sticky).length > 0 ||
      prefs.density !== undefined,
    density: prefs.density,
    setDensity,
  };
}

/** Comfortable / Compact row-density switch for one table. The choice is
    stored per table (same key as the column prefs); unset follows the
    global appearance density. */
export function DensityToggle({ prefs }: { prefs: ColumnPrefsApi }) {
  const globalDensity = useUiStore((state) => state.density);
  const effective = prefs.density ?? globalDensity;
  return (
    <div
      className="btn-group"
      role="group"
      aria-label="Table density"
      title="Row density for this table — stored in this browser"
    >
      {DENSITIES.map((choice) => (
        <button
          key={choice.id}
          type="button"
          className={clsx(
            "btn btn-sm",
            effective === choice.id ? "btn-primary" : "btn-outline-secondary",
          )}
          aria-pressed={effective === choice.id}
          onClick={() => prefs.setDensity(choice.id)}
        >
          {choice.id === "compact" ? (
            <Rows2 size={14} className="me-1" />
          ) : (
            <Rows3 size={14} className="me-1" />
          )}
          {choice.name}
        </button>
      ))}
    </div>
  );
}

/** Column chooser: show/hide columns + a sticky toggle per column. */
export function ColumnChooser<T>({
  table,
  prefs,
}: {
  table: TanStackTable<T>;
  prefs: ColumnPrefsApi;
}) {
  const [open, setOpen] = useState(false);
  const columns = table
    .getAllLeafColumns()
    .filter((column) => column.getCanHide());
  const allIds = table.getAllLeafColumns().map((c) => c.id);
  return (
    <div className="dropdown">
      <button
        type="button"
        className="btn btn-outline-secondary dropdown-toggle d-inline-flex align-items-center gap-1"
        aria-expanded={open}
        aria-label="Choose columns"
        onClick={() => setOpen((value) => !value)}
      >
        <Columns3 size={16} /> Columns
      </button>
      {open && (
        <div
          className="dropdown-menu show p-2"
          style={{ minWidth: 300, maxHeight: 380, overflowY: "auto" }}
          role="menu"
        >
          <div className="px-2 py-1 text-muted small">
            Show columns — sticky pins a column left or right.
          </div>
          {columns.map((column) => {
            const label =
              typeof column.columnDef.header === "string"
                ? column.columnDef.header
                : column.id;
            const effective =
              prefs.stickyOverride[column.id] ??
              column.columnDef.meta?.sticky ??
              defaultStickySide(column.id, allIds);
            return (
              <div
                key={column.id}
                className="d-flex align-items-center gap-2 px-2 py-1"
              >
                <label className="form-check mb-0 d-flex align-items-center gap-2 flex-grow-1 text-truncate">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={column.getIsVisible()}
                    onChange={column.getToggleVisibilityHandler()}
                  />
                  <span className="text-truncate">{label}</span>
                </label>
                <div
                  className="btn-group btn-group-sm"
                  role="group"
                  aria-label={`Sticky for ${label}`}
                >
                  {([null, "left", "right"] as const).map((side) => (
                    <button
                      key={side ?? "none"}
                      type="button"
                      className={clsx(
                        "btn",
                        effective === side
                          ? "btn-primary"
                          : "btn-outline-secondary",
                      )}
                      aria-pressed={effective === side}
                      title={side === null ? "Not sticky" : `Sticky ${side}`}
                      onClick={() => prefs.setSticky(column.id, side)}
                    >
                      {side === null ? "–" : side === "left" ? "◀" : "▶"}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
          <div className="border-top mt-2 pt-2 px-2 d-flex justify-content-between align-items-center">
            <span className="text-muted small">Stored in this browser.</span>
            <button
              type="button"
              className="btn btn-sm btn-link"
              disabled={!prefs.hasCustomPrefs}
              onClick={() => prefs.resetPrefs()}
            >
              <RotateCcw size={13} className="me-1" /> Reset to code defaults
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Saved views: named snapshots of search + filters + sort + columns.  */
/* ------------------------------------------------------------------ */

export interface SavedViewState {
  params: Record<string, string>;
  hidden: string[];
  sticky: StickyOverride;
}

export interface SavedView {
  id: string;
  name: string;
  isDefault: boolean;
  state: SavedViewState;
}

function viewsKey(tableId: string): string {
  return `asb_views_${tableId}`;
}

function loadViews(tableId: string): SavedView[] {
  try {
    const raw = localStorage.getItem(viewsKey(tableId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedView[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useSavedViews(tableId: string) {
  const [views, setViews] = useState<SavedView[]>(() => loadViews(tableId));

  useEffect(() => {
    try {
      localStorage.setItem(viewsKey(tableId), JSON.stringify(views));
    } catch {
      // ignore
    }
  }, [views, tableId]);

  const saveView = (
    name: string,
    state: SavedViewState,
    updateId?: string,
  ): SavedView => {
    const trimmed = name.trim();
    if (updateId) {
      const updated = views.map((view) =>
        view.id === updateId ? { ...view, name: trimmed, state } : view,
      );
      setViews(updated);
      return updated.find((view) => view.id === updateId)!;
    }
    const view: SavedView = {
      id: `v-${Date.now()}`,
      name: trimmed,
      isDefault: views.length === 0,
      state,
    };
    setViews((prev) => [...prev, view]);
    return view;
  };

  const deleteView = (id: string) =>
    setViews((prev) => prev.filter((view) => view.id !== id));
  const setDefault = (id: string | null) =>
    setViews((prev) =>
      prev.map((view) => ({ ...view, isDefault: view.id === id })),
    );

  return { views, saveView, deleteView, setDefault };
}

export function SavedViewsBar({
  views,
  activeViewId,
  modified,
  onApply,
  onDelete,
  onToggleDefault,
  onSave,
  onUpdate,
}: {
  views: SavedView[];
  activeViewId: string | null;
  modified: boolean;
  onApply: (view: SavedView) => void;
  onDelete: (id: string) => void;
  onToggleDefault: (id: string) => void;
  onSave: (name: string) => void;
  onUpdate: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [open, setOpen] = useState(false);
  const active = views.find((view) => view.id === activeViewId) ?? null;
  return (
    <div className="d-flex flex-wrap align-items-center gap-2">
      <div className="dropdown">
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary dropdown-toggle"
          data-testid="saved-views-toggle"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {active ? active.name : "Saved views"}
          {modified && active ? " •" : ""}
        </button>
        {open && (
          <ul className="dropdown-menu show" style={{ position: "absolute" }}>
            {views.length === 0 && (
              <li>
                <span className="dropdown-item-text text-muted small">
                  No saved views yet.
                </span>
              </li>
            )}
            {views.map((view) => (
              <li
                key={view.id}
                className="d-flex align-items-center gap-1 px-2"
              >
                <button
                  type="button"
                  className="dropdown-item flex-grow-1"
                  onClick={() => {
                    onApply(view);
                    setOpen(false);
                  }}
                >
                  {view.name}
                  {view.isDefault ? " ★" : ""}
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-link text-decoration-none"
                  title={
                    view.isDefault
                      ? "Default view — click to unset"
                      : "Set as default"
                  }
                  onClick={() => onToggleDefault(view.id)}
                >
                  {view.isDefault ? "★" : "☆"}
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-link text-danger text-decoration-none"
                  title={`Delete ${view.name}`}
                  aria-label={`Delete view ${view.name}`}
                  onClick={() => onDelete(view.id)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {active && modified && (
        <>
          <span className="badge text-bg-warning">Modified</span>
          <button
            type="button"
            className="btn btn-sm btn-outline-primary"
            onClick={onUpdate}
          >
            Update “{active.name}”
          </button>
        </>
      )}
      {saving ? (
        <span className="d-inline-flex gap-1">
          <input
            className="form-control form-control-sm"
            style={{ width: 170 }}
            autoFocus
            value={name}
            placeholder="View name, e.g. Active admins"
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && name.trim()) {
                onSave(name);
                setName("");
                setSaving(false);
              }
              if (event.key === "Escape") setSaving(false);
            }}
          />
          <Button
            size="sm"
            disabled={!name.trim()}
            onClick={() => {
              onSave(name);
              setName("");
              setSaving(false);
            }}
          >
            Save
          </Button>
          <Button size="sm" variant="link" onClick={() => setSaving(false)}>
            Cancel
          </Button>
        </span>
      ) : (
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={() => setSaving(true)}
        >
          Save current as view
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Bulk bar: count + actions for the selected rows.                    */
/* ------------------------------------------------------------------ */

export function BulkBar({
  count,
  onClear,
  children,
}: {
  count: number;
  onClear: () => void;
  children: ReactNode;
}) {
  if (count === 0) return null;
  return (
    <div
      className="alert alert-primary d-flex flex-wrap align-items-center gap-2 py-2"
      role="status"
    >
      <span className="me-auto">{count} selected</span>
      {children}
      <Button variant="link" size="sm" onClick={onClear}>
        Clear selection
      </Button>
    </div>
  );
}

/** Row selection for plain (non-TanStack) tables. */
export function useSelectedIds() {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  return {
    selected,
    count: selected.size,
    has: (id: string) => selected.has(id),
    toggle: (id: string) =>
      setSelected((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      }),
    toggleAll: (ids: string[], checked: boolean) =>
      setSelected((prev) => {
        const next = new Set(prev);
        for (const id of ids) {
          if (checked) next.add(id);
          else next.delete(id);
        }
        return next;
      }),
    clear: () => setSelected(new Set()),
  };
}

/* ------------------------------------------------------------------ */
/* CSV import: upload → preview → Zod-validate per row → import valid.  */
/* ------------------------------------------------------------------ */

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const pushField = () => {
    row.push(field);
    field = "";
  };
  const pushRow = () => {
    pushField();
    rows.push(row);
    row = [];
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ",") pushField();
    else if (ch === "\n") pushRow();
    else if (ch !== "\r") field += ch;
  }
  if (field.length > 0 || row.length > 0) pushRow();
  return rows.filter((r) => r.some((cell) => cell.trim().length > 0));
}

export interface CsvColumn {
  key: string;
  label: string;
}

export function CsvImport<T>({
  title,
  templateName,
  columns,
  exampleRow,
  schema,
  onImport,
  buttonLabel = "Import CSV",
}: {
  title: string;
  templateName: string;
  columns: CsvColumn[];
  exampleRow: Record<string, string>;
  schema: z.ZodType<T>;
  onImport: (rows: T[]) => Promise<void> | void;
  buttonLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [parsed, setParsed] = useState<{
    valid: T[];
    errors: { row: number; message: string }[];
    total: number;
  } | null>(null);
  const [importing, setImporting] = useState(false);
  const pushToast = useUiStore((state) => state.pushToast);

  const downloadTemplate = () => {
    const header = columns.map((c) => c.label);
    const example = columns.map((c) => exampleRow[c.key] ?? "");
    downloadBlob(
      new Blob([[header.join(","), example.join(",")].join("\n")], {
        type: "text/csv",
      }),
      `${templateName}.csv`,
    );
  };

  const handleFiles = (files: { file: File }[]) => {
    const file = files[0]?.file;
    if (!file) return;
    void file.text().then((text) => {
      const grid = parseCsv(text);
      if (grid.length < 2) {
        setParsed({
          valid: [],
          errors: [
            {
              row: 1,
              message:
                "File has no data rows — download the template to see the format.",
            },
          ],
          total: 0,
        });
        return;
      }
      const header = grid[0]!.map((h) => h.trim().toLowerCase());
      const valid: T[] = [];
      const errors: { row: number; message: string }[] = [];
      for (let i = 1; i < grid.length; i++) {
        const record: Record<string, string> = {};
        for (const column of columns) {
          const index = header.indexOf(column.label.toLowerCase());
          const alt = header.indexOf(column.key.toLowerCase());
          record[column.key] = grid[i]![index >= 0 ? index : alt] ?? "";
        }
        const result = schema.safeParse(record);
        if (result.success) valid.push(result.data);
        else
          errors.push({
            row: i + 1,
            message: result.error.issues
              .map(
                (issue) =>
                  `${String(issue.path[0] ?? "row")}: ${issue.message}`,
              )
              .join("; "),
          });
      }
      setParsed({ valid, errors, total: grid.length - 1 });
    });
  };

  const close = () => {
    setOpen(false);
    setParsed(null);
  };

  return (
    <>
      <Button variant="outline-secondary" size="sm" onClick={() => setOpen(true)}>
        <Upload size={15} className="me-1" /> {buttonLabel}
      </Button>
      <Modal
        open={open}
        title={title}
        size="lg"
        onClose={close}
        footer={
          <>
            <Button variant="outline-secondary" onClick={downloadTemplate}>
              <Download size={15} className="me-1" /> Download template
            </Button>
            <Button
              disabled={!parsed || parsed.valid.length === 0 || importing}
              loading={importing}
              onClick={async () => {
                if (!parsed) return;
                setImporting(true);
                try {
                  await onImport(parsed.valid);
                  if (parsed.errors.length > 0) {
                    pushToast({
                      title: `${parsed.errors.length} row${parsed.errors.length === 1 ? '' : 's'} skipped`,
                      message: 'Invalid rows were not imported.',
                      variant: 'warning',
                    });
                  }
                  close();
                } finally {
                  setImporting(false);
                }
              }}
            >
              Import {parsed ? parsed.valid.length : 0} valid row
              {parsed?.valid.length === 1 ? "" : "s"}
            </Button>
          </>
        }
      >
        <FileUploader
          accept=".csv,text/csv"
          multiple={false}
          maxSizeMb={2}
          onFiles={handleFiles}
        />
        {importing && (
          <ProgressBar
            indeterminate
            label={`Importing ${parsed?.valid.length ?? 0} rows…`}
            className="mt-3"
          />
        )}
        {parsed && (
          <div className="mt-3">
            <p className="mb-2 small">
              {parsed.total} row{parsed.total === 1 ? "" : "s"} in file ·{" "}
              <span className="text-success">{parsed.valid.length} valid</span>{" "}
              ·{" "}
              <span className="text-danger">
                {parsed.errors.length} with errors
              </span>{" "}
              — invalid rows are skipped, valid rows are imported.
            </p>
            {parsed.errors.length > 0 && (
              <div
                className="alert alert-danger py-2"
                style={{ maxHeight: 180, overflowY: "auto" }}
              >
                <ul className="mb-0 small">
                  {parsed.errors.map((error) => (
                    <li key={error.row}>
                      Row {error.row}: {error.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {parsed.valid.length > 0 && (
              <p className="text-muted small mb-0">
                First valid rows will be imported as{" "}
                {columns.map((c) => c.label).join(", ")}.
              </p>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
