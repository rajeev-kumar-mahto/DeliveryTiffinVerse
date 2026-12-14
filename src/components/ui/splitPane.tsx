import { useEffect, useRef, useState, type ReactNode } from 'react'

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export function SplitPane({ left, right, initialSplit = 50, min = 20, max = 80 }: { left: ReactNode; right: ReactNode; initialSplit?: number; min?: number; max?: number }) {
  const [split, setSplit] = useState(() => clamp(initialSplit, min, max))
  const [dragging, setDragging] = useState(false)
  const [narrow, setNarrow] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia('(max-width: 767px)')
    const onChange = () => setNarrow(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const resizeFromClientX = (clientX: number) => {
    const el = containerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    if (rect.width <= 0) return
    setSplit(clamp(((clientX - rect.left) / rect.width) * 100, min, max))
  }

  const step = (delta: number) => setSplit((prev) => clamp(prev + delta, min, max))

  return (
    <div
      ref={containerRef}
      className="asb-split-pane"
      style={{ flexDirection: narrow ? 'column' : 'row', height: '100%' }}
    >
      <div data-testid="split-pane-left" style={{ flex: narrow ? '0 0 auto' : `0 0 ${split}%`, minWidth: 0, minHeight: 0, overflow: 'auto' }}>
        {left}
      </div>
      <div
        role="separator"
        aria-orientation={narrow ? 'horizontal' : 'vertical'}
        aria-valuenow={Math.round(split)}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-label="Resize panes"
        tabIndex={0}
        data-dragging={dragging}
        className="asb-split-divider"
        style={narrow ? { width: '100%', height: 6, cursor: 'row-resize' } : undefined}
        onPointerDown={(e) => {
          if (narrow) return
          e.preventDefault()
          setDragging(true)
          try {
            e.currentTarget.setPointerCapture(e.pointerId)
          } catch {
            // Pointer capture unavailable (e.g. jsdom); drag still works via move events.
          }
        }}
        onPointerMove={(e) => {
          if (dragging && !narrow) resizeFromClientX(e.clientX)
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onKeyDown={(e) => {
          if (narrow) return
          if (e.key === 'ArrowLeft') {
            e.preventDefault()
            step(e.shiftKey ? -5 : -1)
          } else if (e.key === 'ArrowRight') {
            e.preventDefault()
            step(e.shiftKey ? 5 : 1)
          }
        }}
      />
      <div data-testid="split-pane-right" style={{ flex: '1 1 auto', minWidth: 0, minHeight: 0, overflow: 'auto' }}>
        {right}
      </div>
    </div>
  )
}
