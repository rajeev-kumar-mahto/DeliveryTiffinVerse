import { useId } from "react";
import type { LucideIcon } from "lucide-react";
import { Check } from "lucide-react";
import clsx from "clsx";

export interface SelectionCardOption {
  value: string;
  label: string;
  description?: string;
  icon?: LucideIcon;
}

type SelectionCardsProps =
  | {
      options: SelectionCardOption[];
      mode?: "radio";
      value: string;
      onChange: (value: string) => void;
      label?: string;
      className?: string;
    }
  | {
      options: SelectionCardOption[];
      mode: "checkbox";
      value: string[];
      onChange: (value: string[]) => void;
      label?: string;
      className?: string;
    };

export function SelectionCards(props: SelectionCardsProps) {
  const groupId = useId();
  const { options, mode = "radio", label, className } = props;
  const isSelected = (value: string) =>
    mode === "checkbox"
      ? (props.value as string[]).includes(value)
      : props.value === value;
  const toggle = (value: string) => {
    if (mode === "checkbox") {
      const current = props.value as string[];
      (props.onChange as (value: string[]) => void)(
        current.includes(value)
          ? current.filter((v) => v !== value)
          : [...current, value],
      );
    } else {
      (props.onChange as (value: string) => void)(value);
    }
  };
  return (
    <div className={className} role={mode === "radio" ? "radiogroup" : "group"} aria-label={label}>
      {label && <span className="form-label d-block">{label}</span>}
      <div className="d-flex flex-column gap-2">
        {options.map((option) => {
          const Icon = option.icon;
          const selected = isSelected(option.value);
          return (
            <label
              key={option.value}
              className={clsx(
                "asb-select-card position-relative d-flex align-items-start gap-2 mb-0",
                selected && "fw-semibold",
              )}
              data-selected={selected}
            >
              <input
                type={mode === "checkbox" ? "checkbox" : "radio"}
                name={groupId}
                value={option.value}
                aria-label={option.label}
                checked={selected}
                onChange={() => toggle(option.value)}
              />
              {Icon && (
                <span className="text-muted flex-shrink-0 mt-1" aria-hidden="true">
                  <Icon size={18} />
                </span>
              )}
              <span className="min-w-0">
                <span className="d-block">{option.label}</span>
                {option.description && (
                  <span className="d-block small text-muted fw-normal">
                    {option.description}
                  </span>
                )}
              </span>
              {selected && (
                <span
                  className="ms-auto flex-shrink-0 rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center"
                  style={{ width: 20, height: 20 }}
                  aria-hidden="true"
                >
                  <Check size={12} />
                </span>
              )}
            </label>
          );
        })}
      </div>
    </div>
  );
}
