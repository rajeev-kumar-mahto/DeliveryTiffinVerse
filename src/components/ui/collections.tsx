import { useEffect, useState, type ReactNode } from "react";
import { Check, ChevronRight, Copy, Star } from "lucide-react";
import clsx from "clsx";
import { Avatar } from "@/components/ui/display";

/**
 * MORE DISPLAY COMPONENTS — Pill, AvatarGroup, TreeView, Countdown,
 * CopyButton, RatingDisplay. Each is a real reusable component (not a
 * one-off demo) with a demo on /components.
 */

export type PillTone =
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "secondary";

/** Status pill: soft (tinted bg), outline, or solid — with an optional
    status dot, count badge, and remove button. */
export function Pill({
  tone = "primary",
  variant = "soft",
  dot = false,
  count,
  onRemove,
  children,
}: {
  tone?: PillTone;
  variant?: "soft" | "outline" | "solid";
  dot?: boolean;
  count?: number;
  onRemove?: () => void;
  children: ReactNode;
}) {
  const soft: Record<PillTone, string> = {
    primary: "text-bg-primary-subtle text-primary-emphasis",
    success: "text-bg-success-subtle text-success-emphasis",
    warning: "text-bg-warning-subtle text-warning-emphasis",
    danger: "text-bg-danger-subtle text-danger-emphasis",
    info: "text-bg-info-subtle text-info-emphasis",
    secondary: "text-bg-secondary-subtle text-secondary-emphasis",
  };
  const dotBg: Record<PillTone, string> = {
    primary: "bg-primary",
    success: "bg-success",
    warning: "bg-warning",
    danger: "bg-danger",
    info: "bg-info",
    secondary: "bg-secondary",
  };
  const cls =
    variant === "solid"
      ? `text-bg-${tone}`
      : variant === "outline"
        ? `border border-${tone} text-${tone}`
        : soft[tone];
  return (
    <span
      className={clsx(
        "badge rounded-pill d-inline-flex align-items-center gap-1 fw-medium",
        cls,
      )}
    >
      {dot && (
        <span
          className={clsx("rounded-circle", dotBg[tone])}
          style={{ width: 7, height: 7 }}
          aria-hidden="true"
        />
      )}
      {children}
      {count !== undefined && (
        <span className="badge rounded-pill text-bg-light text-dark ms-1">
          {count}
        </span>
      )}
      {onRemove && (
        <button
          type="button"
          className="btn-close btn-close-sm ms-1"
          style={{ fontSize: 8 }}
          aria-label="Remove"
          onClick={onRemove}
        />
      )}
    </span>
  );
}

/** Stacked overlapping avatars with a "+N" overflow pill. */
export function AvatarGroup({
  people,
  max = 4,
  size = 32,
}: {
  people: { name: string; color?: string }[];
  max?: number;
  size?: number;
}) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return (
    <span className="d-inline-flex align-items-center" role="group" aria-label={`${people.length} people`}>
      {shown.map((person, i) => (
        <span
          key={person.name}
          className="rounded-circle border border-2 border-white"
          style={{ marginLeft: i === 0 ? 0 : -8, zIndex: shown.length - i }}
          title={person.name}
        >
          <Avatar name={person.name} color={person.color} size={size} />
        </span>
      ))}
      {rest > 0 && (
        <span
          className="rounded-circle border border-2 border-white bg-secondary text-white d-inline-flex align-items-center justify-content-center small fw-semibold"
          style={{ width: size, height: size, marginLeft: -8, fontSize: 11 }}
          title={`${rest} more`}
        >
          +{rest}
        </span>
      )}
    </span>
  );
}

export interface TreeNode {
  id: string;
  label: string;
  icon?: ReactNode;
  children?: TreeNode[];
}

/** Expandable tree view — folders/files, org charts, category trees. */
export function TreeView({
  nodes,
  onSelect,
  defaultExpanded,
}: {
  nodes: TreeNode[];
  onSelect?: (node: TreeNode) => void;
  defaultExpanded?: string[];
}) {
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(defaultExpanded ?? []),
  );
  const [selected, setSelected] = useState<string | null>(null);

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const renderNodes = (items: TreeNode[], depth: number) => (
    <ul className="list-unstyled mb-0" style={{ paddingLeft: depth === 0 ? 0 : 18 }}>
      {items.map((node) => {
        const hasChildren = (node.children?.length ?? 0) > 0;
        const open = expanded.has(node.id);
        return (
          <li key={node.id}>
            <button
              type="button"
              className={clsx(
                "btn btn-sm w-100 d-flex align-items-center gap-1 text-start px-1 py-1",
                selected === node.id ? "text-primary fw-semibold" : "text-body",
              )}
              aria-expanded={hasChildren ? open : undefined}
              onClick={() => {
                if (hasChildren) toggle(node.id);
                setSelected(node.id);
                onSelect?.(node);
              }}
            >
              <ChevronRight
                size={14}
                className="flex-shrink-0 text-muted"
                style={{
                  visibility: hasChildren ? "visible" : "hidden",
                  transform: open ? "rotate(90deg)" : "none",
                  transition: "transform 0.2s ease",
                }}
              />
              {node.icon}
              <span className="text-truncate">{node.label}</span>
            </button>
            {hasChildren && open && renderNodes(node.children!, depth + 1)}
          </li>
        );
      })}
    </ul>
  );

  return <div role="tree">{renderNodes(nodes, 0)}</div>;
}

/** Live countdown to a date — days / hours / minutes / seconds boxes. */
export function Countdown({ to, label }: { to: string | number | Date; label?: string }) {
  const target = new Date(to).getTime();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const diff = Math.max(0, target - now);
  const units = [
    { value: Math.floor(diff / 86_400_000), label: "Days" },
    { value: Math.floor(diff / 3_600_000) % 24, label: "Hours" },
    { value: Math.floor(diff / 60_000) % 60, label: "Mins" },
    { value: Math.floor(diff / 1_000) % 60, label: "Secs" },
  ];
  return (
    <div>
      {label && <div className="small text-muted mb-2">{label}</div>}
      <div className="d-flex gap-2" role="timer" aria-label={diff === 0 ? "Countdown finished" : "Countdown"}>
        {units.map((unit) => (
          <div key={unit.label} className="text-center">
            <div className="card shadow-sm px-2 py-1 fw-bold" style={{ minWidth: 52 }}>
              {String(unit.value).padStart(2, "0")}
            </div>
            <div className="small text-muted mt-1">{unit.label}</div>
          </div>
        ))}
      </div>
      {diff === 0 && <div className="small text-muted mt-2">Time&rsquo;s up.</div>}
    </div>
  );
}

/** Copy text to the clipboard, with a check feedback state. */
export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement("textarea");
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button
      type="button"
      className={clsx("btn btn-sm", copied ? "btn-success" : "btn-outline-secondary")}
      onClick={() => void copy()}
      aria-live="polite"
    >
      {copied ? <Check size={14} className="me-1" /> : <Copy size={14} className="me-1" />}
      {copied ? "Copied" : label}
    </button>
  );
}

/** Read-only star rating — filled stars for the value, grey for the rest. */
export function RatingDisplay({
  value,
  max = 5,
  size = 18,
}: {
  value: number;
  max?: number;
  size?: number;
}) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const row = (filled: boolean) => (
    <span className={clsx("d-inline-flex gap-1", filled ? "text-warning" : "text-secondary opacity-25")}>
      {Array.from({ length: max }, (_, i) => (
        <Star key={i} size={size} fill="currentColor" strokeWidth={0} />
      ))}
    </span>
  );
  return (
    <span
      className="d-inline-flex align-items-center gap-2"
      role="img"
      aria-label={`Rated ${value} out of ${max}`}
    >
      <span className="position-relative d-inline-flex">
        {row(false)}
        <span
          className="position-absolute top-0 start-0 overflow-hidden"
          style={{ width: `${pct}%` }}
          aria-hidden="true"
        >
          {row(true)}
        </span>
      </span>
      <span className="small text-muted">{value.toFixed(1)}</span>
    </span>
  );
}

/** Comment row — avatar, author + time, body, optional actions and nested replies. */
export function Comment({
  author,
  time,
  body,
  avatarColor,
  actions,
  replies,
}: {
  author: string;
  time: string;
  body: string;
  avatarColor?: string;
  actions?: ReactNode;
  replies?: ReactNode;
}) {
  return (
    <div className="d-flex gap-2">
      <span className="flex-shrink-0">
        <Avatar name={author} color={avatarColor} size={36} />
      </span>
      <div className="flex-grow-1" style={{ minWidth: 0 }}>
        <div className="d-flex align-items-baseline gap-2 flex-wrap">
          <span className="fw-semibold">{author}</span>
          <span className="small text-muted">{time}</span>
        </div>
        <p className="mb-1 text-body">{body}</p>
        {actions && (
          <div className="d-flex gap-2 align-items-center flex-wrap">{actions}</div>
        )}
        {replies && <div className="mt-2 ps-3 border-start">{replies}</div>}
      </div>
    </div>
  );
}
