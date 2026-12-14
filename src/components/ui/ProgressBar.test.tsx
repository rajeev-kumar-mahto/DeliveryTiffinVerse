import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import {
  CardSkeleton,
  ChartSkeleton,
  PageSkeleton,
  ProgressBar,
  RouteProgressBar,
  TableSkeleton,
} from '@/components/ui/ProgressBar'

describe('ProgressBar (determinate)', () => {
  it('renders the value as a percentage width and aria-valuenow', () => {
    const { container } = render(<ProgressBar value={40} />)
    const bar = screen.getByRole('progressbar')
    expect(bar).toHaveAttribute('aria-valuenow', '40')
    expect(bar).toHaveAttribute('aria-valuemin', '0')
    expect(bar).toHaveAttribute('aria-valuemax', '100')
    expect(
      container.querySelector('.asb-progress-bar'),
    ).toHaveStyle({ width: '40%' })
  })

  it('clamps values above 100 and below 0', () => {
    const { container, rerender } = render(<ProgressBar value={150} />)
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '100',
    )
    expect(container.querySelector('.asb-progress-bar')).toHaveStyle({
      width: '100%',
    })
    rerender(<ProgressBar value={-10} />)
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '0',
    )
    expect(container.querySelector('.asb-progress-bar')).toHaveStyle({
      width: '0%',
    })
  })

  it('shows the label and percent text when asked', () => {
    render(<ProgressBar value={25} label="Uploading" showPercent />)
    expect(screen.getByText('Uploading')).toBeInTheDocument()
    expect(screen.getByText('25%')).toBeInTheDocument()
  })

  it('applies the tone class for non-primary tones', () => {
    const { container } = render(<ProgressBar value={50} tone="success" />)
    expect(container.querySelector('.asb-progress-bar')).toHaveClass('bg-success')
  })
})

describe('ProgressBar (indeterminate)', () => {
  it('renders a sliding segment with no aria-valuenow', () => {
    const { container } = render(<ProgressBar indeterminate />)
    const bar = screen.getByRole('progressbar')
    expect(bar).not.toHaveAttribute('aria-valuenow')
    expect(
      container.querySelector('.asb-progress-indeterminate'),
    ).toBeInTheDocument()
  })

  it('hides the percent text while indeterminate', () => {
    render(<ProgressBar value={50} indeterminate showPercent />)
    expect(screen.queryByText('50%')).not.toBeInTheDocument()
  })
})

describe('RouteProgressBar', () => {
  it('renders a top loading bar', () => {
    render(<RouteProgressBar />)
    expect(
      screen.getByRole('progressbar', { name: 'Loading page' }),
    ).toBeInTheDocument()
  })
})

describe('skeletons', () => {
  it('TableSkeleton renders the requested rows and columns', () => {
    const { container } = render(<TableSkeleton rows={3} columns={2} />)
    expect(
      screen.getByRole('status', { name: 'Loading table' }),
    ).toBeInTheDocument()
    expect(container.querySelectorAll('.asb-skeleton')).toHaveLength(3 * 2)
  })

  it('CardSkeleton, ChartSkeleton and PageSkeleton render with status roles', () => {
    const { unmount } = render(
      <>
        <CardSkeleton />
        <ChartSkeleton />
      </>,
    )
    expect(
      screen.getByRole('status', { name: 'Loading card' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('status', { name: 'Loading chart' }),
    ).toBeInTheDocument()
    unmount()
    // A whole-page skeleton embeds four card skeletons plus a chart.
    render(<PageSkeleton />)
    expect(
      screen.getByRole('status', { name: 'Loading page' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('status', { name: 'Loading card' })).toHaveLength(4)
    expect(
      screen.getByRole('status', { name: 'Loading chart' }),
    ).toBeInTheDocument()
  })
})
