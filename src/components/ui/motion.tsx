import { motion, useReducedMotion, type Variants } from 'framer-motion'
import type { ReactNode } from 'react'

const EASE = 'easeOut'
const DURATION = 0.25

export function PageTransition({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  if (reduce) return <>{children}</>
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: DURATION, ease: EASE }}>
      {children}
    </motion.div>
  )
}

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: DURATION, ease: EASE } },
}

export function StaggerList({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  if (reduce) return <>{children}</>
  return (
    <motion.div variants={listVariants} initial="hidden" animate="show">
      {children}
    </motion.div>
  )
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion()
  if (reduce) return <div className={className}>{children}</div>
  return (
    <motion.div className={className} variants={itemVariants}>
      {children}
    </motion.div>
  )
}

export function HoverLift({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  if (reduce) return <>{children}</>
  return <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.2, ease: EASE }}>{children}</motion.div>
}

export function Ticker({ items, separator }: { items: string[]; separator?: ReactNode }) {
  if (items.length === 0) return null
  const doubled = [...items, ...items]
  return (
    <div className="asb-ticker" aria-label="Ticker">
      <div className="asb-ticker-track">
        {doubled.map((item, i) => (
          <span key={i} className="d-inline-flex align-items-center gap-2" aria-hidden={i >= items.length || undefined}>
            <span>{item}</span>
            {separator ?? (
              <span aria-hidden="true" className="text-muted">
                •
              </span>
            )}
          </span>
        ))}
      </div>
    </div>
  )
}
