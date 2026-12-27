const base = import.meta.env.BASE_URL

// From model to building: where each piece of work sits in a project's life.
// A real sequence, so the steps are numbered.
const steps = [
  { img: 'design', h: 'Design', d: 'Revit models and parametric families, built to the project’s standards.', alt: 'Designer reviewing a 3D model across two monitors' },
  { img: 'coordinate', h: 'Coordinate', d: 'MEP checked against structure, then add-ins place hangers, openings and tags across the model.', alt: 'Two engineers reviewing a coloured MEP model in Revit' },
  { img: 'build', h: 'Build', d: 'Site teams set out from the same model and check what is built against it.', alt: 'Surveyor checking a model on a tablet beside a total station on site' },
  { img: 'operate', h: 'Operate', d: 'The model goes live as a twin, with sensor readings, asset data and maintenance.', alt: 'Facilities engineer reading a building twin dashboard' }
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
            <figure className="proc-img"><img src={`${base}img/world/${s.img}.webp`} alt={s.alt} loading="lazy" width="640" height="800" /></figure>
            <span className="proc-n">{String(i + 1).padStart(2, '0')}</span>
            <h3>{s.h}</h3>
            <p>{s.d}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
