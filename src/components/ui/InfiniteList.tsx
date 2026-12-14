import { useEffect, useRef, type ReactNode } from 'react'

export function InfiniteList({ items, hasMore, isLoading, onLoadMore, renderItem }: { items: string[]; hasMore: boolean; isLoading: boolean; onLoadMore: () => void; renderItem: (item: string, index: number) => ReactNode }) {
  const sentinelRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasMore && !isLoading) onLoadMore()
      },
      { rootMargin: '200px' },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, isLoading, onLoadMore])
  return (
    <div>
      {items.map((item, index) => (
        <div key={`${item}-${index}`} className="border-bottom py-2 px-1">
          {renderItem(item, index)}
        </div>
      ))}
      <div ref={sentinelRef} aria-hidden="true" />
      {isLoading && (
        <div className="d-flex justify-content-center py-3">
          <span className="spinner-border spinner-border-sm" aria-hidden="true" />
          <span className="ms-2 text-muted small">Loading more…</span>
        </div>
      )}
      {!hasMore && items.length > 0 && <p className="text-muted small text-center py-2 mb-0">End of list — {items.length} items loaded.</p>}
    </div>
  )
}
