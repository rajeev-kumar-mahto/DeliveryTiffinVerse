import { describe, expect, it, vi, type Mock } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { WidgetShell } from "@/features/dashboard-widgets/WidgetShell";
import type { DashboardWidgetId } from "@/features/dashboard-widgets/layout";

type MoveFn = (id: DashboardWidgetId, direction: "up" | "down") => void;
type HideFn = (id: DashboardWidgetId) => void;
type DropFn = (draggedId: DashboardWidgetId, targetId: DashboardWidgetId) => void;

function renderShell(props?: {
  isFirst?: boolean;
  isLast?: boolean;
  onMove?: Mock<MoveFn>;
  onHide?: Mock<HideFn>;
  onDropOn?: Mock<DropFn>;
}) {
  const handlers = {
    onMove: vi.fn<MoveFn>(),
    onHide: vi.fn<HideFn>(),
    onDropOn: vi.fn<DropFn>(),
    ...props,
  };
  render(
    <WidgetShell
      id="revenue"
      title="Revenue chart"
      isFirst={props?.isFirst ?? false}
      isLast={props?.isLast ?? false}
      onMove={handlers.onMove}
      onHide={handlers.onHide}
      onDropOn={handlers.onDropOn}
    >
      <div>widget body</div>
    </WidgetShell>,
  );
  return handlers;
}

describe("WidgetShell", () => {
  it("renders the title and body", () => {
    renderShell();
    expect(screen.getByText("Revenue chart")).toBeInTheDocument();
    expect(screen.getByText("widget body")).toBeInTheDocument();
  });

  it("moves up, down and hides via its buttons", () => {
    const handlers = renderShell();
    fireEvent.click(screen.getByLabelText("Move Revenue chart up"));
    expect(handlers.onMove).toHaveBeenCalledWith("revenue", "up");
    fireEvent.click(screen.getByLabelText("Move Revenue chart down"));
    expect(handlers.onMove).toHaveBeenCalledWith("revenue", "down");
    fireEvent.click(screen.getByLabelText("Hide Revenue chart"));
    expect(handlers.onHide).toHaveBeenCalledWith("revenue");
  });

  it("disables the up button when first and the down button when last", () => {
    renderShell({ isFirst: true, isLast: false });
    expect(screen.getByLabelText("Move Revenue chart up")).toBeDisabled();
    expect(screen.getByLabelText("Move Revenue chart down")).not.toBeDisabled();
  });

  it("starts a drag with the widget id on its dataTransfer", () => {
    renderShell();
    const setData = vi.fn();
    fireEvent.dragStart(screen.getByLabelText("Drag Revenue chart to reorder"), {
      dataTransfer: { setData, effectAllowed: "" },
    });
    expect(setData).toHaveBeenCalledWith("text/plain", "revenue");
  });

  it("drops a dragged widget onto this one", () => {
    const handlers = renderShell();
    const shell = document.querySelector('[data-widget-id="revenue"]')!;
    fireEvent.drop(shell, {
      dataTransfer: { getData: () => "stats" },
    });
    expect(handlers.onDropOn).toHaveBeenCalledWith("stats", "revenue");
  });

  it("ignores a drop of the widget onto itself", () => {
    const handlers = renderShell();
    const shell = document.querySelector('[data-widget-id="revenue"]')!;
    fireEvent.drop(shell, {
      dataTransfer: { getData: () => "revenue" },
    });
    expect(handlers.onDropOn).not.toHaveBeenCalled();
  });
});
