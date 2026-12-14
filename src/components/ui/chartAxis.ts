import type { ApexOptions } from "apexcharts";

/** Fraction of the data range added as headroom above and below the series. */
export const AXIS_PADDING_FRACTION = 0.1;

const CARTESIAN_TYPES: ReadonlySet<string> = new Set([
  "line",
  "area",
  "bar",
  "scatter",
  "histogram",
]);

function valuesOfDatum(datum: unknown, out: number[]): void {
  if (typeof datum === "number" && Number.isFinite(datum)) {
    out.push(datum);
    return;
  }
  if (Array.isArray(datum)) {
    // [x, y] pair — only the y value belongs on the y-axis.
    valuesOfDatum(datum[1], out);
    return;
  }
  if (typeof datum === "object" && datum !== null) {
    valuesOfDatum((datum as { y?: unknown }).y, out);
  }
}

/** All finite y values across every series (donut/pie-style number[] too). */
export function extractSeriesValues(series: ApexOptions["series"]): number[] {
  const values: number[] = [];
  if (!Array.isArray(series)) return values;
  for (const entry of series) {
    if (typeof entry === "number") {
      if (Number.isFinite(entry)) values.push(entry);
      continue;
    }
    if (typeof entry === "object" && entry !== null) {
      const data = (entry as { data?: unknown }).data;
      if (Array.isArray(data)) for (const datum of data) valuesOfDatum(datum, values);
    }
  }
  return values;
}

const BAR_TYPES: ReadonlySet<string> = new Set(["bar", "histogram"]);

/**
 * Y-axis bounds fitted to the data with padding on both ends.
 *
 * ApexCharts' default auto-scale picks "nice" ticks just outside the data,
 * so a series whose minimum sits near a round tick (e.g. revenue 4200
 * against a 4000 floor) ends up only ~5% of the plot height above the
 * axis floor — the thick smooth line then visually merges with, and
 * appears to run off, the bottom of the chart. A 10% pad on each side
 * keeps the whole line, including the smooth-spline overshoot between
 * points, clearly inside the plot.
 *
 * Bars are different: a bar's length IS its value, so its baseline must
 * stay in view. An all-positive bar series keeps min 0 (padding only on
 * top); an all-negative one keeps max 0. Padding the floor up would push
 * the zero baseline below the plot and the bars would run off the bottom.
 *
 * Returns undefined for non-cartesian types (donut/pie/...) which have
 * no y-axis, and when the series holds no finite values.
 */
export function computeYAxisBounds(
  type: NonNullable<ApexOptions["chart"]>["type"],
  series: ApexOptions["series"],
): { min: number; max: number } | undefined {
  if (!type || !CARTESIAN_TYPES.has(type)) return undefined;
  const values = extractSeriesValues(series);
  if (values.length === 0) return undefined;
  const dataMin = Math.min(...values);
  const dataMax = Math.max(...values);
  const range = dataMax - dataMin;
  const pad =
    range > 0 ? range * AXIS_PADDING_FRACTION : Math.max(1, Math.abs(dataMin) * AXIS_PADDING_FRACTION);
  if (BAR_TYPES.has(type)) {
    if (dataMin >= 0) return { min: 0, max: dataMax + pad };
    if (dataMax <= 0) return { min: dataMin - pad, max: 0 };
  }
  return { min: dataMin - pad, max: dataMax + pad };
}
