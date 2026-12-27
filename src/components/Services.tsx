import { useRef, useState } from 'react'
import { services } from '../data/content'

const base = import.meta.env.BASE_URL

// What I do: the services as a list beside one real image. Picking a service
// draws its line drawing first, then lifts the drawing away to show the real
// thing, like a model becoming a building. On a mouse, a lens over the image
// shows the drawing underneath again.
const shots = [
  { img: 'automation', cap: 'Hanger Manager placing supports along ducts and trays in Revit' },
  { img: 'twins', cap: 'KTU Translational Research Centre, the building behind the live twin' },
  { img: 'modelling', cap: 'Residence model in Revit, with roof, glazing and solar layout' },
  { img: 'training', cap: 'Autodesk walkthrough session at NIT Calicut' }
]

export default function Services() {
  const [on, setOn] = useState(0)
  const fig = useRef<HTMLDivElement>(null)
  const s = shots[on]

  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !fig.current) return
    const r = fig.current.getBoundingClientRect()
    fig.current.style.setProperty('--mx', `${e.clientX - r.left}px`)
    fig.current.style.setProperty('--my', `${e.clientY - r.top}px`)
  }

  return (
    <section className="wrap section svx">
      <h2 className="sec-h">What I do</h2>
      <div className="svx-body">
        <ol className="svx-list">
          {services.map((x, i) => (
            <li key={x.h} className={i === on ? 'on' : ''}>
              <button type="button" onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)} aria-pressed={i === on}>
                <h3>{x.h}</h3>
                <p>{x.d}</p>
                <small>{x.tags.join(', ')}</small>
              </button>
            </li>
          ))}
        </ol>
        <figure className="svx-fig">
          <div ref={fig} className="svx-shot arch" onPointerMove={move} key={on}>
            <img className="svx-photo" src={`${base}img/svc/${s.img}.webp`} alt={s.cap} width="960" height="1200" />
            <img className="svx-line" src={`${base}img/svc/${s.img}-line.webp`} alt="" aria-hidden="true" width="960" height="1200" />
            <i className="svx-scan" aria-hidden="true" />
          </div>
          <figcaption>{s.cap}</figcaption>
        </figure>
      </div>
      {/* warm the cache so switching is instant */}
      <div hidden>{shots.map(x => <img key={x.img} src={`${base}img/svc/${x.img}.webp`} alt="" loading="lazy" />)}</div>
    </section>
  )
}
