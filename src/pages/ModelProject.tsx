import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Reveal from '../components/Reveal'
import ModelViewer from '../components/ModelViewer'
import { models } from '../data/families'

const base = import.meta.env.BASE_URL

export default function ModelProject() {
  const { slug } = useParams()
  const m = models.find(x => x.slug === slug)
  const [shot, setShot] = useState<number | null>(null)
  const all = m ? [{ src: m.cover, caption: m.title }, ...m.images.filter(i => i.src !== m.cover)] : []
  useEffect(() => {
    if (m) document.title = `${m.title} · Arjun Sankar S S`
  }, [m])
  useEffect(() => {
    if (shot === null) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShot(null)
      if (e.key === 'ArrowRight') setShot(s => (s! + 1) % all.length)
      if (e.key === 'ArrowLeft') setShot(s => (s! - 1 + all.length) % all.length)
    }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [shot, all.length])
  if (!m) return <section className="wrap page"><h1 className="title">Project not found</h1><Link className="btn" to="/modelling">Back to models</Link></section>
  const rest = all.slice(1)
  return (
    <section className="wrap page mp">
      <Link to="/modelling" className="mp-back">← Modelling &amp; families</Link>
      <p className="label">BIM model</p>
      <h1 className="title">{m.title}</h1>
      {m.about && <p className="lead fam-lead">{m.about}</p>}
      <button className="mp-hero" onClick={() => setShot(0)}><img src={base + m.cover} alt={m.title} /></button>

      {m.viewer && (
        <Reveal className="mp-model">
          <h2 className="mdl-h">Revit model, <em>in 3D</em></h2>
          <p className="mp-note">Rotate, zoom and switch layers. Streamed from the same Revit models used for the digital twin.</p>
          <ModelViewer model={m.viewer} />
        </Reveal>
      )}

      {rest.length > 0 && (
        <>
          <h2 className="mdl-h">Gallery</h2>
          <div className={`mp-grid n${Math.min(rest.length, 3)}`}>
            {rest.map((img, i) => (
              <Reveal key={img.src} delay={(i % 3) * 0.06}>
                <button className="mp-img" onClick={() => setShot(i + 1)}>
                  <img src={base + img.src} alt={`${m.title}, ${img.caption}`} loading="lazy" />
                  <span>{img.caption}</span>
                </button>
              </Reveal>
            ))}
          </div>
        </>
      )}

      {m.link && <p className="mp-more"><Link className="btn" to={m.link}>Read the case study</Link></p>}

      {shot !== null && (
        <div className="fam-modal shot-box" onClick={() => setShot(null)}>
          <img src={base + all[shot].src} alt={all[shot].caption} onClick={e => { e.stopPropagation(); setShot((shot + 1) % all.length) }} />
          <p>{all[shot].caption} {all.length > 1 && <span>{shot + 1} / {all.length}</span>}</p>
          {all.length > 1 && <>
            <button className="shot-nav prev" onClick={e => { e.stopPropagation(); setShot((shot - 1 + all.length) % all.length) }} aria-label="Previous">‹</button>
            <button className="shot-nav next" onClick={e => { e.stopPropagation(); setShot((shot + 1) % all.length) }} aria-label="Next">›</button>
          </>}
          <button className="fam-x" onClick={() => setShot(null)} aria-label="Close">×</button>
        </div>
      )}
    </section>
  )
}
