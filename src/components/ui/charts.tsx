import { ApexChart as Chart } from '@/components/ui/ApexChart'
import type { ApexOptions } from 'apexcharts'
import { useMemo } from 'react'
import { Card } from '@/components/ui/primitives'
import { useUiStore } from '@/lib/store/ui'
import { chartColors } from '@/lib/theme'

export type ChartKind = 'line' | 'bar' | 'area' | 'donut' | 'pie' | 'radar' | 'heatmap'

export type ChartSeriesDatum = number | { x: string | number; y: number }

export type ChartSeries = { name: string; data: ChartSeriesDatum[] }[] | number[]

export function ChartCard({ title, kind, categories, series, height = 280 }: { title: string; kind: ChartKind; categories?: string[]; series: ChartSeries; height?: number }) {
  const palette = useUiStore((state) => state.palette)
  const isPie = kind === 'donut' || kind === 'pie'
  // Stable identity: a fresh options object every render would re-trigger
  // the chart's update effect on every parent render.
  const options: ApexOptions = useMemo(
    () => ({
      chart: { toolbar: { show: false } },
      colors: chartColors(palette),
      legend: { position: 'bottom' },
      ...(isPie ? { labels: categories } : { xaxis: { categories }, stroke: kind === 'area' ? { curve: 'smooth' } : { curve: 'smooth' } }),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [kind, palette, isPie, JSON.stringify(categories)],
  )
  return (
    <Card title={title}>
      <Chart type={kind} height={height} series={series as ApexOptions['series']} options={options} />
    </Card>
  )
}

export function Sparkline({ data, height = 48, tone }: { data: number[]; height?: number; tone?: string }) {
  const palette = useUiStore((state) => state.palette)
  const color = tone ?? chartColors(palette)[0] ?? '#2563EB'
  const options: ApexOptions = useMemo(
    () => ({
      chart: { toolbar: { show: false }, sparkline: { enabled: true } },
      colors: [color],
      stroke: { curve: 'smooth', width: 2 },
      fill: { type: 'solid', opacity: 0.15 },
      tooltip: { enabled: false },
      grid: { show: false },
      xaxis: { labels: { show: false }, axisBorder: { show: false }, axisTicks: { show: false } },
      yaxis: { labels: { show: false } },
    }),
    [color],
  )
  return (
    <div data-testid="sparkline" role="img" aria-label="Sparkline chart">
      <Chart type="area" height={height} series={[{ name: 'Value', data }]} options={options} />
    </div>
  )
}
