import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SplitPane } from '@/components/ui/splitPane'
import { Carousel } from '@/components/ui/carousel'
import { ChartCard, Sparkline } from '@/components/ui/charts'
import { Ticker } from '@/components/ui/motion'
import { Comment } from '@/components/ui/collections'

// ApexCharts needs a real layout engine; the chart components are covered
// here through the shared ApexChart wrapper boundary instead.
vi.mock('@/components/ui/ApexChart', () => ({
  ApexChart: ({ type, height }: { type: string; height?: number | string }) => (
    <div data-testid="apex-chart-mock" data-type={type} data-height={String(height)} />
  ),
}))

afterEach(() => {
  vi.useRealTimers()
})

describe('SplitPane', () => {
  it('renders both panes with a divider between them', () => {
    render(
      <SplitPane left={<div>Left pane</div>} right={<div>Right pane</div>} />,
    )
    expect(screen.getByText('Left pane')).toBeInTheDocument()
    expect(screen.getByText('Right pane')).toBeInTheDocument()
    expect(screen.getByRole('separator', { name: 'Resize panes' })).toBeInTheDocument()
  })

  it('sizes the left pane from initialSplit', () => {
    render(
      <SplitPane left={<div>Left</div>} right={<div>Right</div>} initialSplit={30} />,
    )
    expect(screen.getByTestId('split-pane-left')).toHaveStyle({ flexBasis: '30%' })
  })

  it('clamps initialSplit to max', () => {
    render(
      <SplitPane left={<div>Left</div>} right={<div>Right</div>} initialSplit={95} />,
    )
    expect(screen.getByTestId('split-pane-left')).toHaveStyle({ flexBasis: '80%' })
  })

  it('moves the split with arrow keys', () => {
    render(
      <SplitPane left={<div>Left</div>} right={<div>Right</div>} initialSplit={50} />,
    )
    const divider = screen.getByRole('separator')
    fireEvent.keyDown(divider, { key: 'ArrowRight' })
    expect(screen.getByTestId('split-pane-left')).toHaveStyle({ flexBasis: '51%' })
    fireEvent.keyDown(divider, { key: 'ArrowLeft' })
    fireEvent.keyDown(divider, { key: 'ArrowLeft' })
    expect(screen.getByTestId('split-pane-left')).toHaveStyle({ flexBasis: '49%' })
  })
})

describe('Carousel', () => {
  const slides = [<div key="1">Slide one</div>, <div key="2">Slide two</div>, <div key="3">Slide three</div>]

  const activeSlide = (container: HTMLElement) =>
    Array.from(container.querySelectorAll('.asb-carousel-slide')).findIndex(
      (slide) => slide.getAttribute('data-active') === 'true',
    )

  it('shows the first slide active', () => {
    const { container } = render(<Carousel slides={slides} />)
    expect(activeSlide(container)).toBe(0)
    expect(screen.getByText('Slide one')).toBeInTheDocument()
  })

  it('advances with the next button and wraps with the previous button', () => {
    const { container } = render(<Carousel slides={slides} />)
    fireEvent.click(screen.getByRole('button', { name: 'Next slide' }))
    expect(activeSlide(container)).toBe(1)
    fireEvent.click(screen.getByRole('button', { name: 'Previous slide' }))
    expect(activeSlide(container)).toBe(0)
    fireEvent.click(screen.getByRole('button', { name: 'Previous slide' }))
    expect(activeSlide(container)).toBe(2)
  })

  it('jumps to a slide from its dot', () => {
    const { container } = render(<Carousel slides={slides} />)
    fireEvent.click(screen.getByRole('button', { name: 'Go to slide 3' }))
    expect(activeSlide(container)).toBe(2)
  })

  it('hides arrows and dots when disabled', () => {
    render(<Carousel slides={slides} showArrows={false} showDots={false} />)
    expect(screen.queryByRole('button', { name: 'Next slide' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Go to slide 2' })).not.toBeInTheDocument()
  })

  it('renders nothing with no slides', () => {
    const { container } = render(<Carousel slides={[]} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('autoplays on an interval and pauses on hover', () => {
    vi.useFakeTimers()
    const { container } = render(<Carousel slides={slides} autoMs={1000} />)
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(activeSlide(container)).toBe(1)
    fireEvent.mouseEnter(screen.getByRole('region', { name: 'Carousel' }))
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(activeSlide(container)).toBe(1)
  })
})

describe('Ticker', () => {
  it('renders each item (duplicated for the seamless loop)', () => {
    render(<Ticker items={['Alpha', 'Beta']} />)
    expect(screen.getAllByText('Alpha')).toHaveLength(2)
    expect(screen.getAllByText('Beta')).toHaveLength(2)
  })

  it('renders a custom separator', () => {
    render(<Ticker items={['Alpha', 'Beta']} separator={<span>|</span>} />)
    // The loop duplicates every item for the seamless scroll, so each
    // separator renders twice visibly and twice inside the aria-hidden copy.
    expect(screen.getAllByText('|')).toHaveLength(4)
  })

  it('renders nothing with no items', () => {
    const { container } = render(<Ticker items={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('Comment', () => {
  it('renders author, time and body', () => {
    render(<Comment author="Ada Lovelace" time="2h ago" body="Looks good to me." />)
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument()
    expect(screen.getByText('2h ago')).toBeInTheDocument()
    expect(screen.getByText('Looks good to me.')).toBeInTheDocument()
  })

  it('renders actions and nested replies', () => {
    render(
      <Comment
        author="Ada Lovelace"
        time="2h ago"
        body="Looks good to me."
        actions={<button type="button">Reply</button>}
        replies={<Comment author="Grace Hopper" time="1h ago" body="Agreed." />}
      />,
    )
    expect(screen.getByRole('button', { name: 'Reply' })).toBeInTheDocument()
    expect(screen.getByText('Grace Hopper')).toBeInTheDocument()
    expect(screen.getByText('Agreed.')).toBeInTheDocument()
  })
})

describe('Sparkline', () => {
  it('renders its container with a minimal area chart', () => {
    render(<Sparkline data={[4, 8, 5, 12, 9]} />)
    expect(screen.getByTestId('sparkline')).toBeInTheDocument()
    const chart = screen.getByTestId('apex-chart-mock')
    expect(chart).toHaveAttribute('data-type', 'area')
    expect(chart).toHaveAttribute('data-height', '48')
  })

  it('respects a custom height', () => {
    render(<Sparkline data={[1, 2, 3]} height={64} />)
    expect(screen.getByTestId('apex-chart-mock')).toHaveAttribute('data-height', '64')
  })
})

describe('ChartCard new kinds', () => {
  it('renders a radar chart with categories', () => {
    render(
      <ChartCard
        title="Skills radar"
        kind="radar"
        categories={['Speed', 'Quality', 'Cost']}
        series={[{ name: 'Team', data: [80, 65, 90] }]}
      />,
    )
    expect(screen.getByText('Skills radar')).toBeInTheDocument()
    expect(screen.getByTestId('apex-chart-mock')).toHaveAttribute('data-type', 'radar')
  })

  it('renders a heatmap chart with {x, y} points', () => {
    render(
      <ChartCard
        title="Activity heatmap"
        kind="heatmap"
        series={[
          { name: 'Mon', data: [{ x: '09:00', y: 4 }, { x: '10:00', y: 7 }] },
          { name: 'Tue', data: [{ x: '09:00', y: 2 }, { x: '10:00', y: 9 }] },
        ]}
      />,
    )
    expect(screen.getByText('Activity heatmap')).toBeInTheDocument()
    expect(screen.getByTestId('apex-chart-mock')).toHaveAttribute('data-type', 'heatmap')
  })

  it('keeps the existing line kind working', () => {
    render(
      <ChartCard
        title="Revenue"
        kind="line"
        categories={['Jan', 'Feb']}
        series={[{ name: 'Revenue', data: [4200, 5100] }]}
      />,
    )
    expect(screen.getByText('Revenue')).toBeInTheDocument()
    expect(screen.getByTestId('apex-chart-mock')).toHaveAttribute('data-type', 'line')
  })
})
