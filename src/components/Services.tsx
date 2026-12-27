import { useState } from 'react'
import { services } from '../data/content'

const base = import.meta.env.BASE_URL

// What I do: four numbered rows beside one studio render that crossfades to
// match the active row. Renders sit on the page's linen colour and blend in.
const shots = [
  { img: 'mep', cap: 'Ducts, pipework and trays on shared supports, the runs Hanger Manager fills with hangers' },
  { img: 'building', cap: 'Illustrative cutaway: the services a twin follows through a building' },
  { img: 'ahu2', cap: 'Exploded air handling unit, modelled part by part as a family' },
  { img: 'panel', cap: 'Exploded distribution board, every component a named part' }
]

export default function Services() {
  const [on, setOn] = useState(0)
  return (
    <section className="wrap section svx2">
      <h2 className="sec-h">What I do</h2>
      <div className="svx2-body">
        <ol className="svx2-list">
          {services.map((x, i) => (
            <li key={x.h} className={i === on ? 'on' : ''}>
              <button type="button" onPointerEnter={e => e.pointerType === 'mouse' && setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)} aria-pressed={i === on}>
                <span className="svx2-n">{String(i + 1).padStart(2, '0')} /</span>
                <span className="svx2-t"><h3>{x.h}</h3><p>{x.d}</p></span>
              </button>
            </li>
          ))}
        </ol>
        <figure className="svx2-fig">
          <div className="svx2-stage">
            {shots.map((s, i) => (
              <img key={s.img} className={i === on ? 'on' : ''} src={`${base}img/ed/${s.img}-fit.webp`} alt={i === on ? s.cap : ''} aria-hidden={i !== on} width={1000} height={800} loading="lazy" />
            ))}
          </div>
          <figcaption key={on}>{shots[on].cap}</figcaption>
        </figure>
      </div>
    </section>
  )
}
