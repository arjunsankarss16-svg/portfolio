import type { ReactNode } from 'react'

// Content is shown as it is: no fade-in on scroll. The hero keeps the page's one
// orchestrated entrance. Kept as a component so the markup stays unchanged.
export default function Reveal({ children, className }: { children: ReactNode; delay?: number; className?: string }) {
  return <div className={className}>{children}</div>
}
