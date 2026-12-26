import { useRef } from 'react'
import { talks } from '../data/content'

const base = import.meta.env.BASE_URL

/** Horizontal, drag-to-scroll strip of photos from sessions Arjun delivered (not ones he attended). */
export default function Stage() {
  const ref = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; left: number } | null>(null)

  const cards = talks.filter(t => t.slug !== 'nitw').flatMap(t => t.photos.slice(0, 2).map(p => ({ ...p, t })))

  return (
    <div
      className="stage"
      ref={ref}
      onPointerDown={e => { if (e.pointerType === 'mouse' && ref.current) drag.current = { x: e.clientX, left: ref.current.scrollLeft } }}
      onPointerMove={e => { if (drag.current && ref.current) ref.current.scrollLeft = drag.current.left - (e.clientX - drag.current.x) }}
      onPointerUp={() => { drag.current = null }}
      onPointerLeave={() => { drag.current = null }}
    >
      {cards.map(c => (
        <figure key={c.src} className={c.h > c.w ? 'tall' : ''}>
          <img src={base + c.src} alt={c.alt} width={c.w} height={c.h} loading="lazy" draggable={false} />
          <figcaption><b>{c.t.where}</b><span>{c.t.what} · {c.t.when}</span></figcaption>
        </figure>
      ))}
    </div>
  )
}
