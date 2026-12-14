import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  flexRender,
  type Column,
  type Table as TanStackTable,
} from "@tanstack/react-table";
import type { LucideIcon } from "lucide-react";
import { SearchX } from "lucide-react";
import clsx from "clsx";
import type { ListMeta } from "@/lib/api/types";
import type { Density } from "@/lib/theme";
import { Button, EmptyState } from "@/components/ui/primitives";
import { TableSkeleton } from "@/components/ui/ProgressBar";

/**
 * STICKY TABLE — how sticky columns work in this starter.
 *
 * Code API (the developer chooses in the column definition):
 *   columns.accessor('email', { header: 'Email', meta: { sticky: 'left', width: 220 } })
 *   columns.display({ id: 'actions', meta: { sticky: 'right', width: 112 }, ... })
 * `meta.sticky` is 'left' | 'right'; `meta.width` is the fixed pixel width the
 * column is rendered at (sticky columns need a fixed width so the offsets of
 * the columns stacked behind them are exact). No sticky by default EXCEPT:
 *
 *   STICKY DEFAULTS (applied when a column has no meta.sticky and the UI
 *   chooser has not overridden it):
 *   - LEFT: the row-select checkbox column, then the first data column
 *     (the identity column — Name). Why: the user must always know WHICH row
 *     they are looking at while scrolling sideways.
 *   - RIGHT: the Actions column (edit/delete). Why: actions must stay
 *     reachable without scrolling back.
 *   Anything else sticky is the developer's choice in code, or the user's
 *   choice in the column chooser — the chooser reads/writes the same state.
 *
 *   On mobile (<= 767px) only Name (left) and Actions (right) stay sticky;
 *   every other sticky column unsticks so the table stays usable.
 *
 * The table scrolls INSIDE its card (max-height 60vh): the header sticks to
 * the top, the toolbar sticks above it, and the footer (pagination) sticks
 * to the bottom — the user never scrolls the page to change page.
 */
declare module "@tanstack/react-table" {
  interface ColumnMeta<TData, TValue> {
    sticky?: "left" | "right";
    width?: number;
  }
}

export type StickySide = "left" | "right";
export type StickyOverride = Record<string, StickySide | null>;

/** The documented sticky defaults for a column id, given all leaf column ids. */
export function defaultStickySide(
  columnId: string,
  allIds: string[],
): StickySide | null {
  const firstData = allIds.find((id) => id !== "select");
  if (columnId === "select" || columnId === firstData) return "left";
  if (columnId === "actions") return "right";
  return null;
}

const STICKY_WIDTHS: Record<string, number> = { select: 44, actions: 112 };
const DEFAULT_STICKY_WIDTH = 180;

function useIsMobile(): boolean {
  const [mobile, setMobile] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 767.98px)").matches,
  );
  useEffect(() => {
    const media = window.matchMedia("(max-width: 767.98px)");
    const onChange = () => setMobile(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);
  return mobile;
}

interface StickyInfo {
  side: StickySide | null;
  offset: number;
  width: number;
  edge: boolean;
  keepOnMobile: boolean;
}

function useStickyLayout<T>(
  table: TanStackTable<T>,
  stickyDefaults: boolean,
  stickyOverride: StickyOverride | undefined,
): Map<string, StickyInfo> {
  const isMobile = useIsMobile();
  return useMemo(() => {
    const leafColumns = table.getVisibleLeafColumns();
    const firstData = leafColumns.find((c) => c.id !== "select");
    const resolve = (column: Column<T, unknown>): StickySide | null => {
      const metaSticky = column.columnDef.meta?.sticky;
      if (stickyOverride && column.id in stickyOverride)
        return stickyOverride[column.id] ?? null;
      if (metaSticky) return metaSticky;
      if (!stickyDefaults) return null;
      if (column.id === "select" || column.id === firstData?.id) return "left";
      if (column.id === "actions") return "right";
      return null;
    };
    const widthOf = (column: Column<T, unknown>): number =>
      column.columnDef.meta?.width ??
      STICKY_WIDTHS[column.id] ??
      DEFAULT_STICKY_WIDTH;
    const sides = new Map<string, StickySide | null>();
    for (const column of leafColumns) sides.set(column.id, resolve(column));
    const result = new Map<string, StickyInfo>();
    let leftOffset = 0;
    const leftIds = leafColumns
      .filter((c) => sides.get(c.id) === "left")
      .map((c) => c.id);
    const rightIds = leafColumns
      .filter((c) => sides.get(c.id) === "right")
      .map((c) => c.id);
    // Right offsets stack from the RIGHT edge: the rightmost sticky column
    // gets offset 0, the one to its left gets that column's width, and so
    // on. (Forward order would pin a mid-table column to the edge and push
    // the Actions column over the column before it.)
    const rightOffsets = new Map<string, number>();
    {
      let offset = 0;
      for (const column of [...leafColumns].reverse()) {
        if (sides.get(column.id) !== "right") continue;
        rightOffsets.set(column.id, offset);
        offset += widthOf(column);
      }
    }
    for (const column of leafColumns) {
      const side = sides.get(column.id) ?? null;
      const keepOnMobile =
        column.id === firstData?.id || column.id === "actions";
      const effectiveSide = isMobile ? (keepOnMobile ? side : null) : side;
      if (effectiveSide === "left") {
        result.set(column.id, {
          side,
          offset: leftOffset,
          width: widthOf(column),
          edge: column.id === leftIds[leftIds.length - 1],
          keepOnMobile,
        });
        leftOffset += widthOf(column);
      } else if (effectiveSide === "right") {
        result.set(column.id, {
          side,
          offset: rightOffsets.get(column.id) ?? 0,
          width: widthOf(column),
          edge: column.id === rightIds[0],
          keepOnMobile,
        });
      } else {
        result.set(column.id, {
          side: null,
          offset: 0,
          width: widthOf(column),
          edge: false,
          keepOnMobile,
        });
      }
    }
    return result;
  }, [table, stickyDefaults, stickyOverride, isMobile]);
}

function stickyStyle(
  info: StickyInfo | undefined,
  isHeader: boolean,
): React.CSSProperties {
  if (!info || !info.side) return {};
  const base: React.CSSProperties = {
    position: "sticky",
    zIndex: isHeader ? 5 : 2,
    width: info.width,
    minWidth: info.width,
    maxWidth: info.width,
  };
  if (info.side === "left") base.left = info.offset;
  else base.right = info.offset;
  return base;
}

function stickyClass(info: StickyInfo | undefined): string {
  if (!info || !info.side) return "";
  return clsx(
    "asb-sticky-cell",
    info.side === "left" ? "asb-sticky-left" : "asb-sticky-right",
    info.edge &&
      (info.side === "left" ? "asb-sticky-edge-l" : "asb-sticky-edge-r"),
  );
}

export function DataTable<T>({
  table,
  emptyTitle = "No rows yet",
  noDataTitle,
  emptyMessage,
  emptyIcon,
  emptyAction,
  isFiltered = false,
  onClearFilters,
  isLoading = false,
  density,
  toolbar,
  footer,
  maxHeight = "60vh",
  stickyDefaults = true,
  stickyOverride,
}: {
  table: TanStackTable<T>;
  emptyTitle?: string;
  /** Title for the truly-empty (no rows, no filter) state. Defaults to emptyTitle. */
  noDataTitle?: string;
  /** Message for the no-data empty state. */
  emptyMessage?: string;
  /** Icon for the empty state (defaults to a search icon when filtered). */
  emptyIcon?: LucideIcon;
  /** Action button for the no-data empty state (e.g. "Add user"). */
  emptyAction?: ReactNode;
  /** True when a search/filter is active and matched nothing — the empty state offers "Clear filters" instead. */
  isFiltered?: boolean;
  onClearFilters?: () => void;
  /** While the rows load, skeleton rows render inside the table instead of a blank table or a bare spinner. */
  isLoading?: boolean;
  /** Row density for this table only (unset = follow the global appearance). */
  density?: Density;
  /** Sticky toolbar rendered above the table, inside the scroll container. */
  toolbar?: ReactNode;
  /** Sticky footer rendered below the table, inside the scroll container (e.g. Pagination). */
  footer?: ReactNode;
  maxHeight?: string;
  stickyDefaults?: boolean;
  stickyOverride?: StickyOverride;
}) {
  const layout = useStickyLayout(table, stickyDefaults, stickyOverride);
  const containerRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [toolbarHeight, setToolbarHeight] = useState(0);

  useEffect(() => {
    const el = toolbarRef.current;
    if (!el) return;
    const update = () => setToolbarHeight(el.offsetHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [toolbar]);

  if (isLoading)
    return (
      <div>
        {toolbar && <div className="mb-3">{toolbar}</div>}
        <TableSkeleton rows={8} columns={Math.max(3, table.getVisibleLeafColumns().length)} />
      </div>
    );

  if (table.getRowModel().rows.length === 0)
    return (
      <div>
        {toolbar && <div className="mb-3">{toolbar}</div>}
        {isFiltered ? (
          <EmptyState
            icon={emptyIcon ?? SearchX}
            title={emptyTitle}
            message="Try a different search, or clear the filters to see everything again."
            action={
              onClearFilters ? (
                <Button variant="outline-secondary" onClick={onClearFilters}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        ) : (
          <EmptyState
            icon={emptyIcon}
            title={noDataTitle ?? emptyTitle}
            message={emptyMessage ?? "Nothing here yet — add the first row."}
            action={emptyAction}
          />
        )}
      </div>
    );
  return (
    <div
      ref={containerRef}
      className={clsx("asb-table-scroll", scrolled && "asb-table-scrolled")}
      data-density={density}
      style={
        {
          maxHeight,
          "--asb-thead-top": `${toolbarHeight}px`,
        } as React.CSSProperties
      }
      onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 0)}
    >
      {toolbar && (
        <div ref={toolbarRef} className="asb-table-toolbar">
          {toolbar}
        </div>
      )}
      <table className="table table-hover align-middle mb-0">
        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => {
                const info = layout.get(header.column.id);
                return (
                  <th
                    key={header.id}
                    scope="col"
                    className={clsx(
                      header.column.getCanSort() && "user-select-none",
                      stickyClass(info),
                    )}
                    style={stickyStyle(info, true)}
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                    {header.column.getIsSorted() === "asc"
                      ? " ↑"
                      : header.column.getIsSorted() === "desc"
                        ? " ↓"
                        : ""}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getVisibleCells().map((cell) => {
                const info = layout.get(cell.column.id);
                return (
                  <td
                    key={cell.id}
                    className={stickyClass(info)}
                    style={stickyStyle(info, false)}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {footer && <div className="asb-table-footer">{footer}</div>}
    </div>
  );
}

export function Pagination({
  meta,
  onPage,
}: {
  meta: ListMeta;
  onPage: (page: number) => void;
}) {
  const pages = Array.from({ length: meta.totalPages }, (_, i) => i + 1);
  return (
    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
      <span className="text-muted small">
        Showing {(meta.page - 1) * meta.pageSize + 1}–
        {Math.min(meta.page * meta.pageSize, meta.total)} of {meta.total}
      </span>
      <nav aria-label="Pagination">
        <ul className="pagination mb-0">
          <li className={clsx("page-item", meta.page <= 1 && "disabled")}>
            <button
              type="button"
              className="page-link"
              disabled={meta.page <= 1}
              onClick={() => onPage(meta.page - 1)}
            >
              Previous
            </button>
          </li>
          {pages.map((page) => (
            <li
              key={page}
              className={clsx("page-item", page === meta.page && "active")}
            >
              <button
                type="button"
                className="page-link"
                onClick={() => onPage(page)}
              >
                {page}
              </button>
            </li>
          ))}
          <li
            className={clsx(
              "page-item",
              meta.page >= meta.totalPages && "disabled",
            )}
          >
            <button
              type="button"
              className="page-link"
              disabled={meta.page >= meta.totalPages}
              onClick={() => onPage(meta.page + 1)}
            >
              Next
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
