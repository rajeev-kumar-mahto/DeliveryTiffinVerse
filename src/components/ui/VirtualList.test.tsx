import { beforeAll, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { VirtualList } from '@/components/ui/VirtualList'
import { InfiniteList } from '@/components/ui/InfiniteList'

// jsdom has no layout: give elements real sizes, and stub the observers.
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, get: () => 200 })
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => 600 })
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get: () => 50 })
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { configurable: true, get: () => 600 })
  globalThis.ResizeObserver = class {
    private callback: ResizeObserverCallback
    constructor(callback: ResizeObserverCallback) {
      this.callback = callback
    }
    observe(target: Element): void {
      this.callback(
        [
          {
            target,
            contentRect: { x: 0, y: 0, width: 600, height: 200, top: 0, left: 0, right: 600, bottom: 200, toJSON: () => ({}) },
          } as unknown as ResizeObserverEntry,
        ],
        this as unknown as ResizeObserver,
      )
    }
    unobserve(): void {}
    disconnect(): void {}
  }
  globalThis.IntersectionObserver = class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  } as unknown as typeof IntersectionObserver
})

describe('VirtualList', () => {
  it('renders only the visible rows of a large list', async () => {
    const items = Array.from({ length: 1000 }, (_, i) => `Row ${i + 1}`)
    render(<VirtualList items={items} height={200} estimateSize={50} renderItem={(item) => <div>{item}</div>} />)
    // The virtualizer measures the scroll container asynchronously; wait for rows.
    expect(await screen.findByText('Row 1')).toBeInTheDocument()
    expect(screen.queryByText('Row 900')).not.toBeInTheDocument()
    expect(screen.getByText(/rows — only the visible ones are in the DOM/)).toBeInTheDocument()
  })
})

describe('InfiniteList', () => {
  it('renders the loaded items and the end-of-list note', () => {
    render(<InfiniteList items={['Alpha', 'Beta']} hasMore={false} isLoading={false} onLoadMore={() => undefined} renderItem={(item) => <div>{item}</div>} />)
    expect(screen.getByText('Alpha')).toBeInTheDocument()
    expect(screen.getByText('Beta')).toBeInTheDocument()
    expect(screen.getByText(/End of list — 2 items loaded/)).toBeInTheDocument()
  })

  it('shows the loading indicator while loading more', () => {
    render(<InfiniteList items={['Alpha']} hasMore isLoading onLoadMore={() => undefined} renderItem={(item) => <div>{item}</div>} />)
    expect(screen.getByText('Loading more…')).toBeInTheDocument()
  })
})
