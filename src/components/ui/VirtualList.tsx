import { useRef, type ReactNode } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'

export function VirtualList<T>({ items, height = 400, estimateSize = 52, renderItem }: { items: T[]; height?: number; estimateSize?: number; renderItem: (item: T, index: number) => ReactNode }) {
  const parentRef = useRef<HTMLDivElement>(null)
  const virtualizer = useVirtualizer({ count: items.length, getScrollElement: () => parentRef.current, estimateSize: () => estimateSize, overscan: 5 })
  return (
    <div>
      <p className="text-muted small">
        {items.length.toLocaleString()} rows — only the visible ones are in the DOM ({virtualizer.getVirtualItems().length} mounted).
      </p>
      <div ref={parentRef} className="border rounded overflow-auto" style={{ height }} tabIndex={0} aria-label="Virtual list">
        <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
          {virtualizer.getVirtualItems().map((virtualRow) => (
            <div key={virtualRow.key} className="border-bottom px-3 d-flex align-items-center" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: virtualRow.size, transform: `translateY(${virtualRow.start}px)` }}>
              {renderItem(items[virtualRow.index]!, virtualRow.index)}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
