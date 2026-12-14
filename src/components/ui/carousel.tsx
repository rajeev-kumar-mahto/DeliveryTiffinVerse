import { useEffect, useState, type ReactNode } from 'react'
import { useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export function Carousel({ slides, autoMs = 0, showDots = true, showArrows = true }: { slides: ReactNode[]; autoMs?: number; showDots?: boolean; showArrows?: boolean }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const reduce = useReducedMotion()
  const count = slides.length

  const goTo = (next: number) => {
    if (count === 0) return
    setIndex(((next % count) + count) % count)
  }

  useEffect(() => {
    if (autoMs <= 0 || reduce || paused || count <= 1) return
    const timer = window.setInterval(() => setIndex((prev) => (prev + 1) % count), autoMs)
    return () => window.clearInterval(timer)
  }, [autoMs, reduce, paused, count])

  if (count === 0) return null

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="position-relative">
        {slides.map((slide, i) => (
          <div key={i} className="asb-carousel-slide" data-active={i === index} aria-hidden={i !== index}>
            {slide}
          </div>
        ))}
        {showArrows && count > 1 && (
          <>
            <button type="button" className="btn btn-sm btn-light position-absolute top-50 start-0 translate-middle-y ms-2 shadow-sm" aria-label="Previous slide" onClick={() => goTo(index - 1)}>
              <ChevronLeft size={16} />
            </button>
            <button type="button" className="btn btn-sm btn-light position-absolute top-50 end-0 translate-middle-y me-2 shadow-sm" aria-label="Next slide" onClick={() => goTo(index + 1)}>
              <ChevronRight size={16} />
            </button>
          </>
        )}
      </div>
      {showDots && count > 1 && (
        <div className="d-flex justify-content-center gap-2 mt-2" aria-label="Choose slide">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              className="asb-carousel-dot"
              data-active={i === index}
              aria-label={`Go to slide ${i + 1}`}
              aria-selected={i === index}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
