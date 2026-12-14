/**
 * ONE shared background animation for the whole starter.
 * Auth pages only: a faint neutral dot grid drifting slowly plus a few
 * small floating dots (mostly grey, two with a faint teal hint).
 * Transform/opacity only, slow, barely noticeable — the card stays the
 * focus. No image, no photo, no large colour washes.
 * `variant="app"` renders nothing: the dashboard and all app pages are
 * plain by design. Respects prefers-reduced-motion (see app.scss).
 */
const DOTS: { left: string; top: string; size: number; teal: boolean; duration: number; delay: number }[] = [
  { left: '6%', top: '18%', size: 8, teal: false, duration: 22, delay: -4 },
  { left: '12%', top: '72%', size: 6, teal: false, duration: 26, delay: -11 },
  { left: '22%', top: '8%', size: 7, teal: false, duration: 19, delay: -7 },
  { left: '38%', top: '84%', size: 9, teal: true, duration: 28, delay: -2 },
  { left: '68%', top: '88%', size: 6, teal: false, duration: 24, delay: -15 },
  { left: '78%', top: '12%', size: 8, teal: false, duration: 21, delay: -9 },
  { left: '85%', top: '30%', size: 7, teal: true, duration: 30, delay: -6 },
  { left: '88%', top: '68%', size: 10, teal: false, duration: 25, delay: -13 },
]

export function BackgroundAnimation({ variant = 'auth' }: { variant?: 'auth' | 'app' }) {
  if (variant === 'app') return null
  return (
    <div className="asb-bg-anim asb-bg-anim--auth" aria-hidden="true">
      <div className="asb-bg-dotgrid" />
      {DOTS.map((dot, index) => (
        <span
          key={index}
          className="asb-bg-dot"
          style={{
            left: dot.left,
            top: dot.top,
            width: dot.size,
            height: dot.size,
            background: dot.teal ? 'rgb(13 148 136 / 0.28)' : 'rgb(100 116 139 / 0.32)',
            animationDuration: `${dot.duration}s`,
            animationDelay: `${dot.delay}s`,
          }}
        />
      ))}
    </div>
  )
}
