import { useState } from 'react'
import { talks } from '../data/content'
import Reveal from './Reveal'

const base = import.meta.env.BASE_URL

/** Talks with a photo grid each, and a simple full-screen viewer. */
export default function TalkGallery() {
  const [open, setOpen] = useState<{ src: string; alt: string } | null>(null)
  return (
    <div className="talks">
      {talks.map(t => (
        <Reveal key={t.slug} className="talk">
          <div className="talk-head">
            <span>{t.when}</span>
            <h3>{t.what}</h3>
            <p><b>{t.where}</b><br />{t.role}</p>
          </div>
          <div className={`talk-photos n${Math.min(t.photos.length, 4)}`}>
            {t.photos.map(p => (
              <button key={p.src} onClick={() => setOpen(p)} aria-label={`Enlarge: ${p.alt}`}>
                <img src={base + p.src} alt={p.alt} width={p.w} height={p.h} loading="lazy" />
              </button>
            ))}
          </div>
        </Reveal>
      ))}
      {open && (
        <div className="lightbox" role="dialog" aria-label={open.alt} onClick={() => setOpen(null)}>
          <img src={base + open.src} alt={open.alt} />
          <button className="lb-close" aria-label="Close">Close</button>
        </div>
      )}
    </div>
  )
}
