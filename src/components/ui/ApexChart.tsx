import { useEffect, useRef } from 'react'
import ApexCharts from 'apexcharts'
import type { ApexOptions } from 'apexcharts'
import { useUiStore } from '@/lib/store/ui'
import { resolveTheme } from '@/lib/theme'
import { computeYAxisBounds } from '@/components/ui/chartAxis'

export interface ApexChartProps {
  type: NonNullable<ApexOptions['chart']>['type']
  height?: number | string
  width?: number | string
  series: ApexOptions['series']
  options?: ApexOptions
}

// Theme-aware chart chrome: axis/legend text, grid lines and tooltip follow
// the resolved light/dark mode so labels stay readable in dark. Caller
// options still win where they set the same keys.
function buildConfig(type: ApexChartProps['type'], height: number | string, width: number | string, series: ApexOptions['series'], dark: boolean, options?: ApexOptions): ApexOptions {
  const { chart: optionsChart, grid: optionsGrid, tooltip: optionsTooltip, yaxis: optionsYaxis, ...restOptions } = options ?? {}
  // Fit the y-axis to the data with padding on both ends. ApexCharts'
  // default nice-tick scale leaves the series minimum only ~5% of the
  // plot height above the floor, so the line visually ran off the bottom
  // of the chart. Caller yaxis keys still win where explicitly set.
  const bounds = computeYAxisBounds(type, series)
  // A caller-supplied yaxis array (multi-axis chart) wins wholesale;
  // a caller object merges over the computed bounds key by key.
  const yaxis = Array.isArray(optionsYaxis)
    ? optionsYaxis
    : bounds || optionsYaxis
      ? { ...(bounds ?? {}), ...optionsYaxis }
      : undefined
  return {
    chart: { type, height, width, foreColor: dark ? '#cbd5e1' : '#334155', ...optionsChart },
    series,
    grid: { borderColor: dark ? '#334155' : '#e2e8f0', ...optionsGrid },
    tooltip: { theme: dark ? 'dark' : 'light', ...optionsTooltip },
    ...(yaxis ? { yaxis } : {}),
    ...restOptions,
  }
}

export function ApexChart({ type, height = 280, width = '100%', series, options }: ApexChartProps) {
  const theme = useUiStore((state) => state.theme)
  const dark = resolveTheme(theme) === 'dark'
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<ApexCharts | null>(null)
  const renderRef = useRef<Promise<void> | null>(null)

  // Create once on mount. Destroy runs only after the first render() has
  // settled: destroying a chart whose render is still in flight throws
  // "Failed to execute 'removeChild' on 'Node'" (ApexCharts removes nodes
  // the pending render is still attaching). The element guard covers the
  // case where React already detached the container.
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const config = buildConfig(type, height, width, series, dark, options)
    const chart = new ApexCharts(el, config)
    chartRef.current = chart
    const render = chart.render()
    renderRef.current = render
    return () => {
      chartRef.current = null
      void Promise.resolve(render)
        .then(() => {
          if (el.isConnected) {
            try {
              void chart.destroy()
            } catch {
              // Chart already torn down; nothing left to remove.
            }
          }
        })
        .catch(() => undefined)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Config/data changes update the live chart in place. Destroy + recreate
  // here raced with the pending render whenever a parent re-rendered with
  // fresh series/options identities (e.g. email folder counts resolving
  // one query at a time) and threw the same removeChild error.
  useEffect(() => {
    const chart = chartRef.current
    if (!chart) return
    const config = buildConfig(type, height, width, series, dark, options)
    void Promise.resolve(renderRef.current)
      .then(() => {
        if (chartRef.current === chart) chart.updateOptions(config)
      })
      .catch(() => undefined)
  }, [type, height, width, series, options, dark])

  return <div ref={containerRef} />
}
