import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { projects } from '../data/content'

const base = import.meta.env.BASE_URL
const img = (n: string) => `${base}img/ed/${n}.webp`

// Subtle reveal: fades up once when the block enters the viewport.
function Rv({ children, className = '', as: Tag = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'figure' }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.classList.add('in'); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect() } }, { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  // @ts-expect-error polymorphic ref
  return <Tag ref={ref} className={`edr ${className}`}>{children}</Tag>
}

export function EdHero() {
  return (
    <section className="ed ed-hero">
      <img className="ed-bg ed-bg-left" src={img('cutaway')} alt="Cutaway of a concrete and timber building showing its services between floors" width="864" height="1152" />
      <div className="ed-copy ed-right">
        <p className="ed-eyebrow">BIM developer and digital twin engineer</p>
        <h1>Engineering precision, <em>automated.</em></h1>
        <p className="ed-sub">I build C# Revit add-ins, Dynamo workflows and digital twins on Autodesk Platform Services that turn days of manual MEP coordination into a single run.</p>
        <div className="ed-ctas">
          <Link to="/work" className="ed-btn">Explore add-ins</Link>
          <Link to="/twin" className="ed-ghost">View digital twin</Link>
        </div>
        <dl className="ed-spec">
          <div><dt>C# / .NET</dt><dd>Revit 2024–2027 API</dd></div>
          <div><dt>8 add-ins</dt><dd>Released in 2026</dd></div>
          <div><dt>APS / Tandem</dt><dd>Digital twin platforms</dd></div>
        </dl>
      </div>
    </section>
  )
}

const tools = [
  { slug: 'hanger-placer', cats: 'Ducts, pipes, cable trays, conduit' },
  { slug: 'sleeve-opening', cats: 'Walls and floors crossed by services' },
  { slug: 'tag-align', cats: 'Tags in plan views' },
  { slug: 'view-purger', cats: 'Views, schedules, legends' }
].map(t => ({ ...t, p: projects.find(p => p.slug === t.slug)! })).filter(t => t.p)

export function EdAutomation() {
  const [on, setOn] = useState(0)
  const t = tools[on]
  return (
    <Rv as="section" className="ed ed-auto">
      <img className="ed-bg ed-bg-right" src={img('mep')} alt="Suspended ductwork, copper pipework and cable trays hung from threaded rods" width="1344" height="756" loading="lazy" />
      <div className="ed-copy">
        <p className="ed-eyebrow">02 / Revit automation</p>
        <h2>Coordination, <em>engineered.</em></h2>
        <div className="ed-pills" role="tablist" aria-label="Revit add-ins">
          {tools.map((x, i) => (
            <button key={x.slug} role="tab" aria-selected={i === on} className={i === on ? 'on' : ''} onClick={() => setOn(i)}>
              <span>{String(i + 1).padStart(2, '0')}</span>{x.p.title}
            </button>
          ))}
        </div>
        <div className="ed-panel" key={t.slug} role="tabpanel">
          <p className="ed-ver">Version {t.p.version}</p>
          <p className="ed-note">{t.p.summary} {t.p.outcome?.[0] ?? ''}</p>
          <dl className="ed-spec">
            <div><dt>{t.cats}</dt><dd>Target categories</dd></div>
            <div><dt>Revit {t.p.revit}</dt><dd>API version</dd></div>
            <div><dt>{t.p.status}</dt><dd>Status</dd></div>
          </dl>
          <Link to={`/work/${t.slug}`} className="ed-ghost">See {t.p.title} working</Link>
        </div>
      </div>
    </Rv>
  )
}

export function EdTwin() {
  return (
    <Rv as="section" className="ed ed-twin">
      <figure className="ed-twin-fig">
        <img className="ed-bg ed-bg-left" src={img('ahu')} alt="Exploded air handling unit: filters, coils, fan and panels" width="1344" height="756" loading="lazy" />
        <span className="ed-badge"><i aria-hidden="true" />Campus health, simulated telemetry</span>
      </figure>
      <div className="ed-copy">
        <p className="ed-eyebrow">03 / Digital twin</p>
        <h2>A building you can ask <em>how it’s doing.</em></h2>
        <p className="ed-sub">Built on Autodesk Platform Services for KTU’s Translational Research Centre. It pairs the federated architecture, structure and MEP models with simulated HVAC readings, asset data and thermal views.</p>
        <dl className="ed-rows">
          <div><dt>Stack</dt><dd>Autodesk Platform Services, Revit, Node.js, React</dd></div>
          <div><dt>Telemetry</dt><dd>Simulated HVAC readings, ready for live sensors</dd></div>
          <div><dt>Use case</dt><dd>Fault prediction and maintenance planning</dd></div>
        </dl>
        <Link to="/twin" className="ed-btn">Open the twin</Link>
      </div>
    </Rv>
  )
}

export function EdCraft() {
  return (
    <Rv as="section" className="ed ed-craft">
      <div className="ed-copy">
        <p className="ed-eyebrow">04 / Families and detailing</p>
        <h2>Built to the <em>last bolt.</em></h2>
        <p className="ed-sub">Parametric Revit families with clean type catalogues and shared parameters: hangers, supports and fittings from the BIMLABS library, modelled to the level of detail each stage needs.</p>
        <ul className="ed-list">
          <li><b>Hangers and supports</b><span>10 BIMLABS families, sized by the add-ins</span></li>
          <li><b>Type catalogues</b><span>One family, every size, no duplicates</span></li>
          <li><b>LOD by stage</b><span>Light for design, detailed for fabrication</span></li>
        </ul>
        <Link to="/modelling" className="ed-ghost">See models and families</Link>
      </div>
      <figure className="ed-craft-fig">
        <img className="ed-bg ed-bg-right" src={img('diagrid')} alt="Exploded steel diagrid frame, mullions and glazing panels" width="1344" height="756" loading="lazy" />
      </figure>
    </Rv>
  )
}
