import { Link } from 'react-router-dom'
import { useRef, useState } from 'react'
import Cover from './Cover'
import type { Project } from '../data/content'

// Index-style project list. On desktop a preview card follows the pointer.
export default function WorkList({ items }: { items: Project[] }) {
  const [hover, setHover] = useState<string | null>(null)
  const card = useRef<HTMLDivElement>(null)
  const move = (e: React.PointerEvent) => {
    if (card.current) card.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`
  }
  return (
    <div className="worklist" onPointerMove={move} onPointerLeave={() => setHover(null)}>
      <div className="wl-head"><span>Project</span><span>Type</span><span>Year</span></div>
      {items.map(p => (
        <Link key={p.slug} to={`/work/${p.slug}`} className="wl-row" onPointerEnter={() => setHover(p.slug)}>
          <span className="wl-title">{p.title}</span>
          <span className="wl-kind">{p.kind}</span>
          <span className="wl-year">{p.year}</span>
        </Link>
      ))}
      <div ref={card} className={`wl-preview ${hover ? 'show' : ''}`} aria-hidden="true">
        <div className="wl-strip" style={{ transform: `translateY(-${Math.max(0, items.findIndex(p => p.slug === hover)) * 100}%)` }}>
          {items.map(p => <div key={p.slug} className="wl-slide"><Cover slug={p.slug} /></div>)}
        </div>
        <span className="wl-view">View</span>
      </div>
    </div>
  )
}
