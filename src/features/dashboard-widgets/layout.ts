/**
 * Dashboard widget layout — order + hidden flags, saved per user in
 * localStorage (`asb_dashboard_widgets`). Pure functions only, so the
 * persistence round-trip is unit-testable without rendering the page.
 *
 * Widgets (see DashboardPage): `stats` is the four StatCards as one block
 * (they share a grid row, so they move as a unit), `revenue` the Revenue
 * line chart, `sales` the Sales-by-category donut, `activity` the
 * Recent activity feed. WhileYouWereAway is a dismissible banner, not a
 * widget, and always stays visible.
 */

export const DASHBOARD_WIDGETS_KEY = "asb_dashboard_widgets";

export type DashboardWidgetId = "stats" | "revenue" | "sales" | "activity";

export const DASHBOARD_WIDGET_IDS: DashboardWidgetId[] = [
  "stats",
  "revenue",
  "sales",
  "activity",
];

export const DASHBOARD_WIDGET_LABELS: Record<DashboardWidgetId, string> = {
  stats: "Overview stats",
  revenue: "Revenue chart",
  sales: "Sales by category",
  activity: "Recent activity",
};

export interface DashboardLayout {
  order: DashboardWidgetId[];
  hidden: DashboardWidgetId[];
}

export const DEFAULT_DASHBOARD_LAYOUT: DashboardLayout = {
  order: [...DASHBOARD_WIDGET_IDS],
  hidden: [],
};

function isWidgetId(value: unknown): value is DashboardWidgetId {
  return (
    typeof value === "string" &&
    (DASHBOARD_WIDGET_IDS as string[]).includes(value)
  );
}

/** Normalise a stored layout: drop unknown ids, append any missing widget
    (e.g. added by a later release) in default order, keep hidden valid. */
export function normaliseDashboardLayout(
  raw: unknown,
): DashboardLayout {
  if (typeof raw !== "object" || raw === null) return DEFAULT_DASHBOARD_LAYOUT;
  const candidate = raw as Partial<DashboardLayout>;
  const order = Array.isArray(candidate.order)
    ? candidate.order.filter(isWidgetId)
    : [];
  for (const id of DASHBOARD_WIDGET_IDS) {
    if (!order.includes(id)) order.push(id);
  }
  const hidden = Array.isArray(candidate.hidden)
    ? candidate.hidden.filter(isWidgetId)
    : [];
  return { order, hidden };
}

export function loadDashboardLayout(): DashboardLayout {
  try {
    const raw = localStorage.getItem(DASHBOARD_WIDGETS_KEY);
    if (!raw) return DEFAULT_DASHBOARD_LAYOUT;
    return normaliseDashboardLayout(JSON.parse(raw) as unknown);
  } catch {
    return DEFAULT_DASHBOARD_LAYOUT;
  }
}

export function saveDashboardLayout(layout: DashboardLayout): void {
  try {
    localStorage.setItem(
      DASHBOARD_WIDGETS_KEY,
      JSON.stringify(normaliseDashboardLayout(layout)),
    );
  } catch {
    // storage unavailable; layout still applies for this session
  }
}

export function clearDashboardLayout(): void {
  try {
    localStorage.removeItem(DASHBOARD_WIDGETS_KEY);
  } catch {
    // ignore
  }
}

/** Visible widgets in display order. */
export function visibleWidgetIds(layout: DashboardLayout): DashboardWidgetId[] {
  return layout.order.filter((id) => !layout.hidden.includes(id));
}

/** Move a widget one step up or down. No-op at the edges. */
export function moveWidget(
  layout: DashboardLayout,
  id: DashboardWidgetId,
  direction: "up" | "down",
): DashboardLayout {
  const index = layout.order.indexOf(id);
  if (index === -1) return layout;
  const target = direction === "up" ? index - 1 : index + 1;
  if (target < 0 || target >= layout.order.length) return layout;
  return moveWidgetTo(layout, id, target);
}

/** Drag-and-drop move: place `id` at `index` in the order. */
export function moveWidgetTo(
  layout: DashboardLayout,
  id: DashboardWidgetId,
  index: number,
): DashboardLayout {
  const order = layout.order.filter((item) => item !== id);
  const clamped = Math.max(0, Math.min(index, order.length));
  order.splice(clamped, 0, id);
  return { ...layout, order };
}

export function toggleWidgetHidden(
  layout: DashboardLayout,
  id: DashboardWidgetId,
): DashboardLayout {
  const hidden = layout.hidden.includes(id)
    ? layout.hidden.filter((item) => item !== id)
    : [...layout.hidden, id];
  return { ...layout, hidden };
}

export function resetDashboardLayout(): DashboardLayout {
  clearDashboardLayout();
  return DEFAULT_DASHBOARD_LAYOUT;
}
