import { format } from "date-fns";

export function formatDate(value: string | Date): string {
  return format(new Date(value), "dd MMM yyyy");
}

export function formatDateTime(value: string | Date): string {
  return format(new Date(value), "dd MMM yyyy, HH:mm");
}

export function formatMoney(value: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(
    value,
  );
}

/** Count for a badge: 1–2 digits as-is, anything larger as "9+". */
export function formatCount(value: number): string {
  return value > 9 ? "9+" : String(Math.max(0, value));
}

export function initials(name: string): string {
  return name
    .split(" ")
    .filter((part) => /^\p{L}/u.test(part))
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}
