import { describe, expect, it } from "vitest";
import { computeYAxisBounds, extractSeriesValues } from "@/components/ui/chartAxis";

describe("computeYAxisBounds", () => {
  it("contains the dashboard revenue range with headroom on both ends", () => {
    const bounds = computeYAxisBounds("line", [
      { name: "Revenue", data: [4200, 5100, 4800, 6300, 5900, 7400] },
    ]);
    expect(bounds).toBeDefined();
    // 10% of the 3200 range = 320 padding each side.
    expect(bounds!.min).toBe(4200 - 320);
    expect(bounds!.max).toBe(7400 + 320);
    expect(bounds!.min).toBeLessThan(4200);
    expect(bounds!.max).toBeGreaterThan(7400);
  });

  it("keeps a series that dips low visible (minimum well above the floor)", () => {
    const bounds = computeYAxisBounds("area", [
      { name: "Signups", data: [42, 58, 49, 71, 66, 88] },
    ]);
    expect(bounds).toBeDefined();
    // Data min 42 previously sat ~2 units above ApexCharts' 40 floor;
    // the padded floor must sit clearly below the lowest point.
    expect(bounds!.min).toBeLessThan(42);
    expect(bounds!.min).toBeLessThanOrEqual(42 - (88 - 42) * 0.1);
    expect(bounds!.max).toBeGreaterThan(88);
  });

  it("handles a flat series without a zero-height axis", () => {
    const bounds = computeYAxisBounds("line", [{ name: "Flat", data: [500, 500, 500] }]);
    expect(bounds).toBeDefined();
    expect(bounds!.min).toBeLessThan(500);
    expect(bounds!.max).toBeGreaterThan(500);
  });

  it("handles negative values and {x, y} points", () => {
    const bounds = computeYAxisBounds("line", [
      {
        name: "Delta",
        data: [
          { x: "Jan", y: -20 },
          { x: "Feb", y: 30 },
        ],
      },
    ]);
    expect(bounds).toEqual({ min: -25, max: 35 });
  });

  it("keeps a bar chart's zero baseline in view (padding on top only)", () => {
    // Orders by month: padding the floor to 6.6 pushed the zero baseline
    // below the plot and the bars ran off the bottom of the chart.
    const bounds = computeYAxisBounds("bar", [
      { name: "Orders", data: [12, 19, 8, 15, 22, 17] },
    ]);
    expect(bounds).toEqual({ min: 0, max: 22 + 1.4 });
  });

  it("pads both ends of a bar chart with mixed-sign values", () => {
    const bounds = computeYAxisBounds("bar", [
      { name: "Delta", data: [-20, 30] },
    ]);
    expect(bounds).toEqual({ min: -25, max: 35 });
  });

  it("keeps an all-negative bar chart's zero baseline in view", () => {
    const bounds = computeYAxisBounds("bar", [
      { name: "Loss", data: [-30, -10] },
    ]);
    expect(bounds).toEqual({ min: -32, max: 0 });
  });

  it("returns undefined for donut/pie, which have no y-axis", () => {
    expect(computeYAxisBounds("donut", [44, 36, 20])).toBeUndefined();
    expect(computeYAxisBounds("pie", [52, 24, 14, 10])).toBeUndefined();
  });

  it("returns undefined when there is no finite data", () => {
    expect(computeYAxisBounds("line", [])).toBeUndefined();
    expect(
      computeYAxisBounds("bar", [{ name: "Empty", data: [] }]),
    ).toBeUndefined();
  });

  it("extracts values across multiple series", () => {
    expect(
      extractSeriesValues([
        { name: "A", data: [1, 9] },
        { name: "B", data: [4, 2] },
      ]),
    ).toEqual([1, 9, 4, 2]);
  });
});
