import type { ReactNode } from 'react'

// Buttons stay where they are; hover is a colour change, not a pull.
export default function Magnetic({ children }: { children: ReactNode; strength?: number }) {
  return <>{children}</>
}
