import { describe, expect, it, beforeEach } from "vitest";
import {
  DASHBOARD_WIDGETS_KEY,
  DEFAULT_DASHBOARD_LAYOUT,
  clearDashboardLayout,
  loadDashboardLayout,
  moveWidget,
  moveWidgetTo,
  normaliseDashboardLayout,
  resetDashboardLayout,
  saveDashboardLayout,
  toggleWidgetHidden,
  visibleWidgetIds,
} from "@/features/dashboard-widgets/layout";

describe("dashboard widget layout", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("defaults to all four widgets in order, none hidden", () => {
    expect(loadDashboardLayout()).toEqual(DEFAULT_DASHBOARD_LAYOUT);
    expect(visibleWidgetIds(DEFAULT_DASHBOARD_LAYOUT)).toEqual([
      "stats",
      "revenue",
      "sales",
      "activity",
    ]);
  });

  it("round-trips order and hidden flags through localStorage", () => {
    const layout = {
      order: ["activity", "stats", "revenue", "sales"] as const,
      hidden: ["sales"] as const,
    };
    saveDashboardLayout({
      order: [...layout.order],
      hidden: [...layout.hidden],
    });
    const raw = localStorage.getItem(DASHBOARD_WIDGETS_KEY);
    expect(raw).toBeTruthy();
    expect(JSON.parse(raw!)).toEqual({
      order: ["activity", "stats", "revenue", "sales"],
      hidden: ["sales"],
    });
    expect(loadDashboardLayout()).toEqual({
      order: ["activity", "stats", "revenue", "sales"],
      hidden: ["sales"],
    });
    expect(
      visibleWidgetIds(loadDashboardLayout()),
    ).toEqual(["activity", "stats", "revenue"]);
  });

  it("moves a widget up and down, and no-ops at the edges", () => {
    const layout = DEFAULT_DASHBOARD_LAYOUT;
    expect(moveWidget(layout, "revenue", "up").order).toEqual([
      "revenue",
      "stats",
      "sales",
      "activity",
    ]);
    expect(moveWidget(layout, "activity", "down")).toEqual(layout);
    expect(moveWidget(layout, "stats", "up")).toEqual(layout);
    expect(moveWidget(layout, "sales", "down").order).toEqual([
      "stats",
      "revenue",
      "activity",
      "sales",
    ]);
  });

  it("drag-reorders a widget to an arbitrary index", () => {
    const moved = moveWidgetTo(DEFAULT_DASHBOARD_LAYOUT, "activity", 0);
    expect(moved.order).toEqual(["activity", "stats", "revenue", "sales"]);
    expect(moveWidgetTo(DEFAULT_DASHBOARD_LAYOUT, "stats", 99).order).toEqual([
      "revenue",
      "sales",
      "activity",
      "stats",
    ]);
  });

  it("toggles a widget hidden and back, and keeps it in the order", () => {
    const hidden = toggleWidgetHidden(DEFAULT_DASHBOARD_LAYOUT, "sales");
    expect(hidden.hidden).toEqual(["sales"]);
    expect(hidden.order).toEqual(DEFAULT_DASHBOARD_LAYOUT.order);
    expect(visibleWidgetIds(hidden)).not.toContain("sales");
    const shown = toggleWidgetHidden(hidden, "sales");
    expect(shown.hidden).toEqual([]);
    expect(visibleWidgetIds(shown)).toEqual(DEFAULT_DASHBOARD_LAYOUT.order);
  });

  it("resets to the default layout and clears storage", () => {
    saveDashboardLayout({
      order: ["activity", "stats", "revenue", "sales"],
      hidden: ["sales"],
    });
    expect(resetDashboardLayout()).toEqual(DEFAULT_DASHBOARD_LAYOUT);
    expect(localStorage.getItem(DASHBOARD_WIDGETS_KEY)).toBeNull();
    expect(loadDashboardLayout()).toEqual(DEFAULT_DASHBOARD_LAYOUT);
  });

  it("falls back to the default on corrupt or unknown stored data", () => {
    localStorage.setItem(DASHBOARD_WIDGETS_KEY, "{not json");
    expect(loadDashboardLayout()).toEqual(DEFAULT_DASHBOARD_LAYOUT);

    // Unknown ids are dropped, missing widgets are appended in default order.
    expect(
      normaliseDashboardLayout({
        order: ["activity", "nope", "stats"],
        hidden: ["sales", "ghost"],
      }),
    ).toEqual({
      order: ["activity", "stats", "revenue", "sales"],
      hidden: ["sales"],
    });
    expect(normaliseDashboardLayout(null)).toEqual(DEFAULT_DASHBOARD_LAYOUT);
    expect(normaliseDashboardLayout("junk")).toEqual(DEFAULT_DASHBOARD_LAYOUT);
  });

  it("clearDashboardLayout removes the key", () => {
    saveDashboardLayout(DEFAULT_DASHBOARD_LAYOUT);
    clearDashboardLayout();
    expect(localStorage.getItem(DASHBOARD_WIDGETS_KEY)).toBeNull();
  });
});
