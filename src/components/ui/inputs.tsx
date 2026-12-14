import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Eye, EyeOff, Minus, Plus, Star, X } from "lucide-react";
import clsx from "clsx";
import {
  DEFAULT_PALETTE,
  PALETTES,
  palettePrimary,
  SEMANTIC_COLORS,
} from "@/lib/theme";
import { ProgressBar, type ProgressTone } from "@/components/ui/ProgressBar";

/** TagsSelect — chips with create-new, remove, max count, RHF-friendly (controlled value/onChange). */
export function TagsSelect({
  label,
  value,
  onChange,
  max = 8,
  placeholder = "Type a tag and press Enter…",
  error,
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  max?: number;
  placeholder?: string;
  error?: string;
}) {
  const [query, setQuery] = useState("");
  const add = (tag: string) => {
    const clean = tag.trim().toLowerCase().replace(/\s+/g, "-");
    if (clean && !value.includes(clean) && value.length < max)
      onChange([...value, clean]);
    setQuery("");
  };
  return (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <div
        className="form-control d-flex flex-wrap gap-1 align-items-center"
        style={{ minHeight: 38 }}
      >
        {value.map((tag) => (
          <span
            key={tag}
            className="badge text-bg-primary d-inline-flex align-items-center gap-1"
          >
            {tag}
            <button
              type="button"
              className="btn-close btn-close-white p-0"
              style={{ fontSize: 9 }}
              aria-label={`Remove tag ${tag}`}
              onClick={() => onChange(value.filter((v) => v !== tag))}
            />
          </span>
        ))}
        <input
          className="border-0 flex-grow-1"
          style={{ outline: "none", minWidth: 120 }}
          value={query}
          placeholder={value.length >= max ? `Max ${max} tags` : placeholder}
          disabled={value.length >= max}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              add(query);
            } else if (
              event.key === "Backspace" &&
              query === "" &&
              value.length > 0
            ) {
              onChange(value.slice(0, -1));
            }
          }}
        />
      </div>
      <div className="d-flex justify-content-between">
        {error ? (
          <div className="invalid-feedback d-block">{error}</div>
        ) : (
          <span />
        )}
        <span className="text-muted small">
          {value.length}/{max}
        </span>
      </div>
    </div>
  );
}

export interface SearchableOption {
  value: string;
  label: string;
  group?: string;
}

/** SearchableSelect / combobox — search input, keyboard navigation, async loading, clear, empty state, groups. */
export function SearchableSelect({
  label,
  value,
  options,
  onChange,
  placeholder = "Search…",
  loading = false,
  error,
}: {
  label: string;
  value: string;
  options: SearchableOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  loading?: boolean;
  error?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? options.filter(
          (o) =>
            o.label.toLowerCase().includes(q) ||
            o.value.toLowerCase().includes(q),
        )
      : options;
  }, [options, query]);
  const groups = useMemo(() => {
    const map = new Map<string, SearchableOption[]>();
    for (const option of filtered) {
      const key = option.group ?? "";
      map.set(key, [...(map.get(key) ?? []), option]);
    }
    return [...map.entries()];
  }, [filtered]);
  const flat = filtered;
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  const selected = options.find((o) => o.value === value);
  const choose = (option: SearchableOption) => {
    onChange(option.value);
    setQuery("");
    setOpen(false);
  };
  return (
    <div className="mb-3" ref={ref}>
      <label className="form-label">{label}</label>
      <div className="dropdown">
        <button
          type="button"
          className={clsx(
            "btn btn-outline-secondary w-100 d-flex align-items-center justify-content-between",
            error && "is-invalid",
          )}
          aria-expanded={open}
          aria-haspopup="listbox"
          onClick={() => {
            setOpen((v) => !v);
            setQuery("");
            setHighlight(0);
          }}
        >
          <span className="text-truncate">
            {selected ? selected.label : placeholder}
          </span>
          <span className="d-flex align-items-center gap-1">
            {value && (
              <span
                role="button"
                tabIndex={0}
                aria-label="Clear selection"
                onClick={(event) => {
                  event.stopPropagation();
                  onChange("");
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.stopPropagation();
                    onChange("");
                  }
                }}
              >
                <X size={14} />
              </span>
            )}
            <ChevronDown size={16} />
          </span>
        </button>
        {open && (
          <div
            className="dropdown-menu show w-100 p-2"
            role="listbox"
            style={{ maxHeight: 280, overflowY: "auto" }}
          >
            <input
              autoFocus
              className="form-control form-control-sm mb-2"
              placeholder="Type to search…"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setHighlight(0);
              }}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  setHighlight((h) => Math.min(h + 1, flat.length - 1));
                } else if (event.key === "ArrowUp") {
                  event.preventDefault();
                  setHighlight((h) => Math.max(h - 1, 0));
                } else if (event.key === "Enter") {
                  event.preventDefault();
                  const option = flat[highlight];
                  if (option) choose(option);
                } else if (event.key === "Escape") setOpen(false);
              }}
            />
            {loading && (
              <div className="dropdown-item-text text-muted small">
                Loading options…
              </div>
            )}
            {!loading && flat.length === 0 && (
              <div className="dropdown-item-text text-muted small">
                No options match “{query}”.
              </div>
            )}
            {groups.map(([group, items]) => (
              <div key={group || "all"}>
                {group && <div className="dropdown-header">{group}</div>}
                {items.map((option) => {
                  const index = flat.indexOf(option);
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="option"
                      aria-selected={option.value === value}
                      className={clsx(
                        "dropdown-item d-flex justify-content-between",
                        index === highlight && "active",
                      )}
                      onMouseEnter={() => setHighlight(index)}
                      onClick={() => choose(option)}
                    >
                      <span>{option.label}</span>
                      {option.value === value && (
                        <span aria-hidden="true">✓</span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>
      {error && <div className="invalid-feedback d-block">{error}</div>}
    </div>
  );
}

/** Date range with presets (Today, Last 7/30 days, This month). */
export function DateRangePresets({
  value,
  onChange,
  label = "Date range",
}: {
  value: { from: string; to: string };
  onChange: (value: { from: string; to: string }) => void;
  label?: string;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const daysAgo = (n: number) =>
    new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
  const presets: { label: string; range: { from: string; to: string } }[] = [
    { label: "Today", range: { from: today, to: today } },
    { label: "Last 7 days", range: { from: daysAgo(6), to: today } },
    { label: "Last 30 days", range: { from: daysAgo(29), to: today } },
    {
      label: "This month",
      range: { from: `${today.slice(0, 8)}01`, to: today },
    },
  ];
  return (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <div className="d-flex flex-wrap gap-1 mb-2">
        {presets.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className={clsx(
              "btn btn-sm",
              value.from === preset.range.from && value.to === preset.range.to
                ? "btn-primary"
                : "btn-outline-secondary",
            )}
            onClick={() => onChange(preset.range)}
          >
            {preset.label}
          </button>
        ))}
      </div>
      <div className="d-flex gap-2">
        <input
          type="date"
          className="form-control"
          style={{ minWidth: 0 }}
          aria-label="From date"
          value={value.from}
          onChange={(event) => onChange({ ...value, from: event.target.value })}
        />
        <input
          type="date"
          className="form-control"
          style={{ minWidth: 0 }}
          aria-label="To date"
          value={value.to}
          onChange={(event) => onChange({ ...value, to: event.target.value })}
        />
      </div>
    </div>
  );
}

/** Range slider with a live value. */
export function RangeSlider({
  label,
  value,
  min = 0,
  max = 100,
  onChange,
  format,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  format?: (value: number) => string;
}) {
  return (
    <div className="mb-3">
      <div className="d-flex justify-content-between">
        <label className="form-label mb-0">{label}</label>
        <span className="badge text-bg-primary">
          {format ? format(value) : value}
        </span>
      </div>
      <input
        type="range"
        className="form-range"
        min={min}
        max={max}
        value={value}
        aria-label={label}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}

/** Star rating input. */
export function RatingInput({
  label,
  value,
  onChange,
  max = 5,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  max?: number;
}) {
  const [hover, setHover] = useState(0);
  return (
    <div className="mb-3">
      <label className="form-label d-block">{label}</label>
      <div className="d-inline-flex gap-1" role="radiogroup" aria-label={label}>
        {Array.from({ length: max }, (_, i) => i + 1).map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} star${star === 1 ? "" : "s"}`}
            className="btn btn-sm p-0 border-0 bg-transparent"
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
            onClick={() => onChange(star)}
          >
            <Star
              size={24}
              fill={(hover || value) >= star ? SEMANTIC_COLORS.warning : "none"}
              color={
                (hover || value) >= star
                  ? SEMANTIC_COLORS.warning
                  : "var(--tblr-secondary)"
              }
            />
          </button>
        ))}
      </div>
    </div>
  );
}

/** Colour picker — swatches + native colour input. */
export function ColorPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const swatches = [
    palettePrimary(DEFAULT_PALETTE),
    ...PALETTES.filter((p) => p.id !== DEFAULT_PALETTE)
      .slice(0, 7)
      .map((p) => p.primary),
  ];
  return (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <div className="d-flex align-items-center gap-2 flex-wrap">
        {swatches.map((color) => (
          <button
            key={color}
            type="button"
            className="btn p-0 rounded-circle border"
            style={{
              width: 28,
              height: 28,
              background: color,
              outline:
                value.toLowerCase() === color.toLowerCase()
                  ? "2px solid var(--tblr-primary)"
                  : "none",
              outlineOffset: 2,
            }}
            aria-label={`Pick ${color}`}
            aria-pressed={value.toLowerCase() === color.toLowerCase()}
            onClick={() => onChange(color)}
          />
        ))}
        <input
          type="color"
          className="form-control form-control-color"
          aria-label="Custom colour"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <code className="small">{value}</code>
      </div>
    </div>
  );
}

/** OTP input — one box per digit, auto-advance, backspace moves back, paste fills.
 * Pass `onComplete` to run something (e.g. submit) the moment the last digit
 * is entered. */
export function OtpInput({
  length = 6,
  value,
  onChange,
  onComplete,
  label = "One-time code",
  disabled = false,
}: {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  label?: string;
  disabled?: boolean;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = value.padEnd(length, "").slice(0, length).split("");
  const setDigit = (index: number, char: string) => {
    const next = digits.slice();
    next[index] = char.replace(/\D/g, "").slice(0, 1);
    const joined = next.join("").trim();
    onChange(joined);
    if (char && index < length - 1) refs.current[index + 1]?.focus();
    else if (joined.length === length) onComplete?.(joined);
  };
  return (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <div className="d-flex gap-2">
        {Array.from({ length }, (_, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="form-control text-center"
            style={{
              flex: "1 1 0",
              minWidth: 0,
              maxWidth: 48,
              height: 48,
              fontSize: "1.25rem",
            }}
            inputMode="numeric"
            maxLength={1}
            disabled={disabled}
            aria-label={`Digit ${i + 1}`}
            value={digits[i] ?? ""}
            onChange={(event) => setDigit(i, event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Backspace" && !digits[i] && i > 0)
                refs.current[i - 1]?.focus();
            }}
            onPaste={(event) => {
              event.preventDefault();
              const pasted = event.clipboardData
                .getData("text")
                .replace(/\D/g, "")
                .slice(0, length);
              if (pasted) {
                onChange(pasted);
                refs.current[Math.min(pasted.length, length - 1)]?.focus();
                if (pasted.length === length) onComplete?.(pasted);
              }
            }}
          />
        ))}
      </div>
    </div>
  );
}

function passwordScore(password: string): {
  score: number;
  label: string;
  tone: string;
} {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z\d]/.test(password)) score++;
  const capped = Math.min(score, 4);
  return [
    { score: 0, label: "Too weak", tone: "bg-danger" },
    { score: 1, label: "Weak", tone: "bg-danger" },
    { score: 2, label: "Fair", tone: "bg-warning" },
    { score: 3, label: "Good", tone: "bg-info" },
    { score: 4, label: "Strong", tone: "bg-success" },
  ][capped]!;
}

/** Password strength meter — use under any new-password field.
 * Shows the strength bar + label (Weak/Fair/Good/Strong) and the per-rule
 * checklist (length, upper, lower, number, symbol). Pass `confirmPassword`
 * to also show whether the two entries match. */
export function PasswordStrength({
  password,
  confirmPassword,
}: {
  password: string;
  confirmPassword?: string;
}) {
  if (!password) return null;
  const { score, label, tone } = passwordScore(password);
  const rules = [
    { ok: password.length >= 8, text: "At least 8 characters" },
    { ok: /[A-Z]/.test(password), text: "An uppercase letter" },
    { ok: /[a-z]/.test(password), text: "A lowercase letter" },
    { ok: /\d/.test(password), text: "A number" },
    { ok: /[^a-zA-Z\d]/.test(password), text: "A symbol" },
  ];
  const match =
    confirmPassword !== undefined
      ? {
          ok: password.length > 0 && password === confirmPassword,
          text: "Passwords match",
        }
      : null;
  return (
    <div className="mt-1" aria-live="polite">
      <ProgressBar
        value={(score / 4) * 100}
        tone={tone.replace("bg-", "") as ProgressTone}
        size="sm"
        label={`Strength: ${label}`}
      />
      <ul className="list-unstyled small mt-1 mb-0 d-flex flex-wrap column-gap-3 row-gap-1">
        {[...rules, ...(match ? [match] : [])].map((rule) => (
          <li
            key={rule.text}
            className={rule.ok ? "text-success" : "text-muted"}
          >
            {rule.ok ? (
              <Check size={13} className="me-1" />
            ) : (
              <X size={13} className="me-1" />
            )}
            {rule.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Checkbox group — one label, many checkboxes. */
export function CheckboxGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: string; label: string }[];
  value: string[];
  onChange: (value: string[]) => void;
}) {
  return (
    <div className="mb-3">
      <span className="form-label d-block">{label}</span>
      {options.map((option) => (
        <div className="form-check" key={option.value}>
          <input
            type="checkbox"
            className="form-check-input"
            id={`check-${label}-${option.value}`}
            checked={value.includes(option.value)}
            onChange={() =>
              onChange(
                value.includes(option.value)
                  ? value.filter((v) => v !== option.value)
                  : [...value, option.value],
              )
            }
          />
          <label
            className="form-check-label"
            htmlFor={`check-${label}-${option.value}`}
          >
            {option.label}
          </label>
        </div>
      ))}
    </div>
  );
}

/** Segmented control — a toggle group (single choice, button style). */
export function SegmentedControl({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="mb-3">
      <span className="form-label d-block">{label}</span>
      <div className="btn-group" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className={clsx(
              "btn",
              value === option.value ? "btn-primary" : "btn-outline-secondary",
            )}
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Number input with − / + stepper buttons, clamped to min/max. */
export function NumberInput({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  error,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  error?: string;
}) {
  const clamp = (next: number) => {
    let clamped = next;
    if (min !== undefined) clamped = Math.max(min, clamped);
    if (max !== undefined) clamped = Math.min(max, clamped);
    return clamped;
  };
  return (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <div className="input-group">
        <button
          type="button"
          className="btn btn-outline-secondary"
          aria-label={`Decrease ${label}`}
          disabled={min !== undefined && value <= min}
          onClick={() => onChange(clamp(value - step))}
        >
          <Minus size={16} />
        </button>
        <input
          type="number"
          className={clsx("form-control text-center", error && "is-invalid")}
          aria-label={label}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => {
            const parsed = Number(event.target.value);
            if (!Number.isNaN(parsed)) onChange(clamp(parsed));
          }}
        />
        <button
          type="button"
          className="btn btn-outline-secondary"
          aria-label={`Increase ${label}`}
          disabled={max !== undefined && value >= max}
          onClick={() => onChange(clamp(value + step))}
        >
          <Plus size={16} />
        </button>
      </div>
      {error && <div className="invalid-feedback d-block">{error}</div>}
    </div>
  );
}

/** Password field with a show/hide eye toggle. */
export function PasswordInput({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <div className="input-group">
        <input
          type={visible ? "text" : "password"}
          className={clsx("form-control", error && "is-invalid")}
          aria-label={label}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          className="btn btn-outline-secondary"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {error && <div className="invalid-feedback d-block">{error}</div>}
    </div>
  );
}
