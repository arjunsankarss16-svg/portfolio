import { Exploded, Format, Riffle, Settle } from '@lucasmarkes/hairline/react'
import { useState } from 'react'
import { services } from '../data/content'

// What I do: the services as a list beside one line figure that answers the
// pointer. The figure changes with the service you point at or tap.
const figures = [
  { C: Format, label: 'Crooked lines snapping square as a tool runs down them: production work, automated' },
  { C: Exploded, label: 'A model in four layers that open apart: federated architecture, structure, MEP and data' },
  { C: Riffle, label: 'A tray of cards, one standing up: a library of families' },
  { C: Settle, label: 'Loose tiles settling into a tree: ideas taking structure' }
]

export default function Services() {
  const [on, setOn] = useState(0)
  const F = figures[on]
  return (
    <section className="wrap section svx">
      <h2 className="sec-h">What I do</h2>
      <div className="svx-body">
        <ol className="svx-list">
          {services.map((s, i) => (
            <li key={s.h} className={i === on ? 'on' : ''}>
              <button type="button" onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)} aria-pressed={i === on}>
                <h3>{s.h}</h3>
                <p>{s.d}</p>
                <small>{s.tags.join(', ')}</small>
              </button>
            </li>
          ))}
        </ol>
        <div className="svx-fig">
          <F.C key={on} intensity={0.65} play aria-label={F.label} />
        </div>
      </div>
    </section>
  )
}
