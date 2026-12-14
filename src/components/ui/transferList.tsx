import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Search,
} from "lucide-react";

function SideList({
  title,
  items,
  selected,
  onToggle,
  onSelectAll,
  searchLabel,
}: {
  title: string;
  items: string[];
  selected: Set<string>;
  onToggle: (item: string) => void;
  onSelectAll: (select: boolean) => void;
  searchLabel: string;
}) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((item) => item.toLowerCase().includes(q)) : items;
  }, [items, query]);
  const allSelected =
    filtered.length > 0 && filtered.every((item) => selected.has(item));
  return (
    <div className="card flex-grow-1" style={{ minWidth: 0 }}>
      <div className="card-header py-2 d-flex align-items-center justify-content-between gap-2">
        <span className="fw-semibold small">{title}</span>
        <span className="badge text-bg-secondary">{items.length}</span>
      </div>
      <div className="card-body p-2 d-flex flex-column gap-2">
        <div className="input-group input-group-sm">
          <span className="input-group-text" aria-hidden="true">
            <Search size={14} />
          </span>
          <input
            type="search"
            className="form-control"
            placeholder="Filter…"
            aria-label={searchLabel}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <div className="form-check">
          <input
            type="checkbox"
            className="form-check-input"
            id={`transfer-all-${title}`}
            checked={allSelected}
            disabled={filtered.length === 0}
            onChange={(event) => onSelectAll(event.target.checked)}
          />
          <label
            className="form-check-label small"
            htmlFor={`transfer-all-${title}`}
          >
            Select all
          </label>
        </div>
        <div
          className="d-flex flex-column gap-1 overflow-auto"
          style={{ maxHeight: 220, minHeight: 120 }}
          role="listbox"
          aria-label={title}
          aria-multiselectable="true"
        >
          {filtered.length === 0 && (
            <span className="text-muted small p-2">No items match.</span>
          )}
          {filtered.map((item) => (
            <label
              key={item}
              className="d-flex align-items-center gap-2 px-2 py-1 rounded border mb-0 small"
              style={{ cursor: "pointer" }}
            >
              <input
                type="checkbox"
                className="form-check-input mt-0 flex-shrink-0"
                checked={selected.has(item)}
                aria-label={item}
                onChange={() => onToggle(item)}
              />
              <span className="text-truncate">{item}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TransferList({
  left,
  right,
  onChange,
}: {
  left: string[];
  right: string[];
  onChange: (right: string[]) => void;
}) {
  const [leftSelected, setLeftSelected] = useState<Set<string>>(new Set());
  const [rightSelected, setRightSelected] = useState<Set<string>>(new Set());
  const toggle = (side: "left" | "right", item: string) => {
    const set = side === "left" ? leftSelected : rightSelected;
    const next = new Set(set);
    if (next.has(item)) next.delete(item);
    else next.add(item);
    (side === "left" ? setLeftSelected : setRightSelected)(next);
  };
  const selectAll = (side: "left" | "right", select: boolean) => {
    const items = side === "left" ? left : right;
    const next = select ? new Set(items) : new Set<string>();
    (side === "left" ? setLeftSelected : setRightSelected)(next);
  };
  const move = (direction: "right" | "left", all: boolean) => {
    if (direction === "right") {
      const moving = all ? left : left.filter((item) => leftSelected.has(item));
      if (moving.length === 0) return;
      onChange([...right, ...moving.filter((item) => !right.includes(item))]);
      setLeftSelected(new Set());
    } else {
      const moving = all
        ? right
        : right.filter((item) => rightSelected.has(item));
      if (moving.length === 0) return;
      onChange(right.filter((item) => !moving.includes(item)));
      setRightSelected(new Set());
    }
  };
  return (
    <div className="d-flex flex-column flex-md-row align-items-stretch gap-2">
      <SideList
        title="Available"
        items={left}
        selected={leftSelected}
        onToggle={(item) => toggle("left", item)}
        onSelectAll={(select) => selectAll("left", select)}
        searchLabel="Filter available items"
      />
      <div
        className="d-flex flex-row flex-md-column align-items-center justify-content-center gap-1 flex-shrink-0"
        role="group"
        aria-label="Move items"
      >
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          aria-label="Move selected to chosen"
          disabled={leftSelected.size === 0}
          onClick={() => move("right", false)}
        >
          <ChevronRight size={16} className="d-md-none" />
          <ChevronRight size={16} className="d-none d-md-inline" />
        </button>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          aria-label="Move all to chosen"
          disabled={left.length === 0}
          onClick={() => move("right", true)}
        >
          <ChevronsRight size={16} />
        </button>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          aria-label="Move selected to available"
          disabled={rightSelected.size === 0}
          onClick={() => move("left", false)}
        >
          <ChevronLeft size={16} />
        </button>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          aria-label="Move all to available"
          disabled={right.length === 0}
          onClick={() => move("left", true)}
        >
          <ChevronsLeft size={16} />
        </button>
      </div>
      <SideList
        title="Chosen"
        items={right}
        selected={rightSelected}
        onToggle={(item) => toggle("right", item)}
        onSelectAll={(select) => selectAll("right", select)}
        searchLabel="Filter chosen items"
      />
    </div>
  );
}
