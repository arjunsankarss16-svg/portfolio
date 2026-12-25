import { Link, useParams } from 'react-router-dom'
import ModelViewer from '../components/ModelViewer'
import Reveal from '../components/Reveal'
import Magnetic from '../components/Magnetic'
import Cover from '../components/Cover'
import { lazy, Suspense } from 'react'

const demos: Record<string, ReturnType<typeof lazy>> = {
  'hanger-placer': lazy(() => import('../components/HangerDemo')),
  'sleeve-opening': lazy(() => import('../components/demos/WallOpenings')),
  'airflow-arrows': lazy(() => import('../components/demos/AirflowArrows')),
  'tag-align': lazy(() => import('../components/demos/TagAlign')),
  'smart-annotate': lazy(() => import('../components/demos/SmartAnnotate')),
  'view-purger': lazy(() => import('../components/demos/ViewPurger')),
  'unplaced-views': lazy(() => import('../components/demos/UnplacedViews')),
  'unplaced-legends': lazy(() => import('../components/demos/UnplacedLegends'))
}
import { projects } from '../data/content'

export default function Project() {
  const { slug } = useParams()
  const i = projects.findIndex(p => p.slug === slug)
  const p = projects[i]
  if (!p) return <section className="wrap page"><h1 className="title">Project not found</h1><Link to="/work" className="btn">Back to work</Link></section>
  const pool = p && p.kind.includes('add-in') ? projects.filter(x => x.kind.includes('add-in')) : projects
  const j = pool.findIndex(x => x.slug === slug)
  const next = pool[(j + 1) % pool.length]
  const has3d = p.model || p.demo
  const Demo = demos[p.slug]
  const base = import.meta.env.BASE_URL
  return (
    <article className="page">
      <div className="wrap">
        <p className="label">{p.kind}</p>
        <h1 className="title">{p.title}</h1>
        <div className="meta">
          <div><small>{p.version ? 'Version' : 'Year'}</small>{p.version ? `v${p.version} · ${p.year}` : p.year}</div>
          {p.revit ? <div><small>Revit</small>{p.revit}</div> : <div><small>Role</small>{p.kind.includes('add-in') || p.app ? 'Developer' : 'Engineer'}</div>}
          <div><small>Tools</small>{p.stack.slice(0, 3).join(', ')}</div>
          {p.link && <div className="meta-cta"><Magnetic><a href={p.link.href} target="_blank" rel="noopener" className="btn">{p.link.label} ↗</a></Magnetic></div>}
        </div>
      </div>
      {Demo ? (
        <div className="wrap">
          <div className="proj-demo">
            <p className="demo-label">Live demo · try it like the real add-in</p>
            <Suspense fallback={<div className="viewer-wait">Loading demo</div>}><Demo /></Suspense>
          </div>
        </div>
      ) : p.app ? (
        <div className="wrap-wide">
          <a className="app-launch" href={p.app} target="_blank" rel="noopener">
            <Cover slug={p.slug} alt={p.title} eager />
            <span className="feature-cta">Explore the building ↗</span>
          </a>
        </div>
      ) : (
        <div className="wrap-wide">
          <div className="proj-media">
            {has3d ? <ModelViewer model={p.model} layers={p.layers} demo={p.demo} /> : <div className="proj-art"><Cover slug={p.slug} alt={p.title} eager /></div>}
          </div>
        </div>
      )}
      <div className="wrap">
        <Reveal className="lead"><p>{p.summary}</p></Reveal>
        {p.repo && <p className="app-credit"><a href={p.repo} target="_blank" rel="noopener">View the source on GitHub ↗</a></p>}
        <div className="case">
          <Reveal><h2>Problem</h2><p>{p.problem}</p></Reveal>
          {p.objective ? <Reveal delay={0.06}><h2>Objective</h2><p>{p.objective}</p></Reveal> : <Reveal delay={0.06}><h2>What I built</h2><ul>{p.built.map(b => <li key={b}>{b}</li>)}</ul></Reveal>}
          {p.scope ? <Reveal delay={0.12}><h2>Scope</h2><p>{p.scope}</p></Reveal> : <Reveal delay={0.12}><h2>Result</h2><ul className="res">{p.outcome.map(b => <li key={b}>{b}</li>)}</ul></Reveal>}
        </div>
        {p.kind.includes('add-in') && (
          <Reveal className="pvid">
            <h2 className="pvid-h">See it <em>in Revit</em></h2>
            {p.video
              ? (p.video.startsWith('http')
                ? <iframe src={p.video} title={`${p.title} walkthrough`} allow="fullscreen; picture-in-picture" loading="lazy" />
                : <video src={import.meta.env.BASE_URL + p.video} controls preload="metadata" playsInline poster={`${import.meta.env.BASE_URL}img/work/${p.slug}.webp`} />)
              : <div className="pvid-soon"><span>▶</span><p>Walkthrough video of {p.title} in Revit, coming soon</p></div>}
          </Reveal>
        )}
        {p.objective && <div className="case two">
          <Reveal><h2>What it does</h2><ul>{p.built.map(b => <li key={b}>{b}</li>)}</ul></Reveal>
          <Reveal delay={0.06}><h2>Status</h2><ul className="res">{[p.status, ...p.outcome].filter(Boolean).map(b => <li key={b}>{b}</li>)}</ul></Reveal>
        </div>}
        {p.shots && <div className="app-shots">
          {p.shots.map((s, n) => <Reveal key={s.src} delay={n * 0.06}><figure><img src={base + s.src} alt={s.caption} width="1400" height="788" loading="lazy" /><figcaption>{s.caption}</figcaption></figure></Reveal>)}
        </div>}
        {p.credit && <p className="app-credit">{p.credit}</p>}
        <div className="tags">{p.stack.map(s => <span key={s}>{s}</span>)}</div>
      </div>
      <Link to={`/work/${next.slug}`} className="next">
        <small>Next case</small>
        <b>{next.title}</b>
      </Link>
    </article>
  )
}
