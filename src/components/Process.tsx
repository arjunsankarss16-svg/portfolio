const base = import.meta.env.BASE_URL

// From model to building: where each piece of work sits in a project's life.
// A real sequence, so the steps are numbered.
const steps = [
  { img: 'model', h: 'Model', d: 'Coordinated Revit models and families, built to the project’s standards.' },
  { img: 'coordinate', h: 'Coordinate', d: 'Ducts, pipes and trays checked against the structure before anything reaches site.' },
  { img: 'automate', h: 'Automate', d: 'Add-ins place supports, openings and tags in minutes instead of days.' },
  { img: 'operate', h: 'Operate', d: 'The model goes live as a twin, with sensors, asset data and maintenance.' }
]

export default function Process() {
  return (
    <section className="wrap section proc">
      <div className="proc-head">
        <h2>From model to building</h2>
        <p>Where each tool fits in the life of a project.</p>
      </div>
      <ol className="proc-list">
        {steps.map((s, i) => (
          <li key={s.h}>
            <figure className="arch"><img src={`${base}img/world/${s.img}.webp`} alt="" loading="lazy" width="700" height="933" /></figure>
            <span className="proc-n">{String(i + 1).padStart(2, '0')}</span>
            <h3>{s.h}</h3>
            <p>{s.d}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
