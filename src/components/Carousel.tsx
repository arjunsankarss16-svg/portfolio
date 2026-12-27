import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import Cover from './Cover'
import type { Project } from '../data/content'

// Cover-flow style project carousel. Drag, swipe or use the arrows.
export default function Carousel({ items }: { items: Project[] }) {
  const [i, setI] = useState(0)
  const still = useReducedMotion()
  const go = (d: number) => setI(v => (v + d + items.length) % items.length)
  return (
    <div className="cf" role="region" aria-roledescription="carousel" aria-label="Selected work"
      onKeyDown={e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}>
      <motion.div className="cf-track" drag={still ? false : 'x'} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.2}
        onDragEnd={(_, info) => { if (info.offset.x < -60) go(1); else if (info.offset.x > 60) go(-1) }}>
        {items.map((p, k) => {
          let d = k - i
          if (d > items.length / 2) d -= items.length
          if (d < -items.length / 2) d += items.length
          const a = Math.abs(d)
          return (
            <motion.div key={p.slug} className={`cf-card ${d === 0 ? 'on' : ''}`} aria-hidden={d !== 0}
              animate={{ x: `${d * 62}%`, rotateY: d * -28, scale: 1 - Math.min(a, 2) * 0.14, opacity: a > 2 ? 0 : 1 - a * 0.3, zIndex: 10 - a }}
              transition={{ type: 'spring', stiffness: 160, damping: 24 }}
              onClick={() => d !== 0 && setI(k)}>
              <Link to={`/work/${p.slug}`} tabIndex={d === 0 ? 0 : -1} onClick={e => { if (d !== 0) e.preventDefault() }} draggable={false}>
                <div className="cf-art"><Cover slug={p.slug} alt={p.title} eager={Math.abs(d) < 2} /><span className="cf-view" aria-hidden="true">View</span></div>
                <div className="cf-meta"><span>{p.kind}</span><h3>{p.title}</h3><p>{p.summary}</p></div>
              </Link>
            </motion.div>
          )
        })}
      </motion.div>
      <div className="cf-nav">
        <button onClick={() => go(-1)} aria-label="Previous project">←</button>
        <span>{String(i + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
        <button onClick={() => go(1)} aria-label="Next project">→</button>
      </div>
    </div>
  )
}
