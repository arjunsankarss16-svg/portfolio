import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'

// Content is always visible; it only eases up into place as it enters the viewport.
export default function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const still = useReducedMotion()
  if (still) return <div className={className}>{children}</div>
  return (
    <motion.div className={className} initial={{ y: 40 }} whileInView={{ y: 0 }}
      viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}>
      {children}
    </motion.div>
  )
}
