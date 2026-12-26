import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { supabase, type Review } from '../lib/supabase'
import { projects } from '../data/content'
import Reveal from './Reveal'

export function Stars({ n, size = 16 }: { n: number; size?: number }) {
  return (
    <span className="stars" aria-label={`${n} out of 5 stars`} style={{ fontSize: size }}>
      {[1, 2, 3, 4, 5].map(i => <i key={i} className={i <= Math.round(n) ? 'on' : ''}>★</i>)}
    </span>
  )
}

const initials = (s: string) => s.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]!.toUpperCase()).join('')
const ago = (d: string) => {
  const days = Math.floor((Date.now() - new Date(d).getTime()) / 864e5)
  return days < 1 ? 'today' : days < 30 ? `${days} day${days > 1 ? 's' : ''} ago` : days < 365 ? `${Math.floor(days / 30)} month${days >= 60 ? 's' : ''} ago` : `${Math.floor(days / 365)} year${days >= 730 ? 's' : ''} ago`
}

export function ReviewCard({ r, plugin }: { r: Review; plugin?: string }) {
  const [open, setOpen] = useState(false)
  const long = r.body.length > 220
  return (
    <article className="rv-card">
      <header>
        <span className="rv-av" aria-hidden>{initials(r.name)}</span>
        <div><b>{r.name}</b><small>{[r.role, r.company].filter(Boolean).join(' · ') || 'Revit user'}</small></div>
      </header>
      <div className="rv-meta"><Stars n={r.rating} /><span>{ago(r.created_at)}</span>{r.plugin && !plugin && <em>{r.plugin}</em>}</div>
      <p>{long && !open ? r.body.slice(0, 220).trimEnd() + '…' : r.body}</p>
      {long && <button className="link" onClick={() => setOpen(!open)}>{open ? 'Less' : 'More'}</button>}
    </article>
  )
}

function ReviewForm({ onClose, plugin }: { onClose: () => void; plugin?: string }) {
  const addins = projects.filter(p => p.kind.includes('add-in')).map(p => p.title)
  const [rating, setRating] = useState(0), [hover, setHover] = useState(0)
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [err, setErr] = useState('')
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    if (f.get('website')) { setState('done'); return } // bots fill the hidden field
    if (!rating) { setErr('Please choose a star rating.'); return }
    setState('sending'); setErr('')
    const s = (k: string) => String(f.get(k) || '').trim() || null
    const { error } = await supabase.from('reviews').insert({ name: s('name'), company: s('company'), role: s('role'), plugin: s('plugin'), rating, body: s('body') })
    if (error) { setState('error'); setErr(`Could not send right now (${error.code || error.message}). Please try again in a minute.`) } else setState('done')
  }
  return (
    <motion.div className="rv-modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div className="rv-sheet" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="rvh">
        <button className="rv-x" onClick={onClose} aria-label="Close">×</button>
        {state === 'done' ? (
          <div className="rv-thanks"><span>✓</span><h3>Thank you!</h3><p>Your review is now live on the site.</p><button className="btn pri" onClick={() => { onClose(); location.reload() }}>See it</button></div>
        ) : (
          <form onSubmit={submit}>
            <h3 id="rvh">{plugin ? `Review ${plugin}` : 'Review an add-in'}</h3>
            <div className="rv-pick" onMouseLeave={() => setHover(0)}>
              {[1, 2, 3, 4, 5].map(i => (
                <button type="button" key={i} className={i <= (hover || rating) ? 'on' : ''} onMouseEnter={() => setHover(i)} onClick={() => setRating(i)} aria-label={`${i} star${i > 1 ? 's' : ''}`}>★</button>
              ))}
              <span>{['Tap to rate', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'][hover || rating]}</span>
            </div>
            <div className="rv-row">
              <label>Your name<input name="name" required minLength={2} maxLength={80} autoComplete="name" /></label>
              <label>Company<input name="company" maxLength={120} autoComplete="organization" /></label>
            </div>
            <div className="rv-row">
              <label>Role<input name="role" maxLength={120} placeholder="e.g. BIM Coordinator" /></label>
              {plugin ? <label>Add-in<input name="plugin" value={plugin} readOnly /></label>
                : <label>Add-in used<select name="plugin" defaultValue="" required><option value="" disabled>Choose an add-in</option>{addins.map(a => <option key={a}>{a}</option>)}</select></label>}
            </div>
            <label>Your review<textarea name="body" required minLength={10} maxLength={1500} rows={5} placeholder="What did the add-in help you do? How much time did it save?" /></label>
            <input name="website" tabIndex={-1} autoComplete="off" className="rv-hp" aria-hidden />
            {err && <p className="rv-err">{err}</p>}
            <button className="btn pri" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Submit review'}</button>
            <p className="rv-note">Your review appears straight away. Only your name, role and company are shown.</p>
          </form>
        )}
      </motion.div>
    </motion.div>
  )
}

export function useReviews(limit?: number, plugin?: string) {
  const [list, setList] = useState<Review[] | null>(null)
  useEffect(() => {
    const addins = projects.filter(p => p.kind.includes('add-in')).map(p => p.title)
    let q = supabase.from('reviews').select('*').eq('status', 'approved').order('featured', { ascending: false }).order('created_at', { ascending: false })
    q = plugin ? q.eq('plugin', plugin) : q.in('plugin', addins)
    if (limit) q = q.limit(limit)
    q.then(({ data }) => setList((data as Review[]) || []), () => setList([]))
  }, [limit, plugin])
  return list
}

// Home / Reviews section: Google-style summary, cards, and the write-a-review button.
export default function Reviews({ limit, title = true, plugin }: { limit?: number; title?: boolean; plugin?: string }) {
  const list = useReviews(limit, plugin)
  const [form, setForm] = useState(false)
  const avg = list?.length ? list.reduce((a, r) => a + r.rating, 0) / list.length : 0
  const counts = [5, 4, 3, 2, 1].map(s => list?.filter(r => r.rating === s).length || 0)
  return (
    <section className="wrap section reviews">
      {title && <Reveal><p className="label">{plugin ? 'Reviews' : 'Add-in reviews'}</p></Reveal>}
      <div className="rv-head">
        <Reveal><h2>{plugin ? <>What users say about <em>{plugin}</em></> : <>Add-in <em>reviews</em></>}</h2></Reveal>
        <div className="rv-sum">
          <div className="rv-score"><b>{list?.length ? avg.toFixed(1) : '–'}</b><Stars n={avg} size={20} /><small>{list === null ? 'Loading…' : `${list.length} review${list.length === 1 ? '' : 's'}`}</small></div>
          <ul className="rv-bars">{counts.map((c, i) => <li key={i}><span>{5 - i}</span><i><b style={{ width: list?.length ? `${(c / list.length) * 100}%` : 0 }} /></i></li>)}</ul>
          <button className="btn pri" onClick={() => setForm(true)}>Write a review</button>
        </div>
      </div>
      {list && list.length === 0 && <p className="rv-empty">No reviews yet. If you've used {plugin || 'one of the add-ins'}, be the first to share how it worked for you.</p>}
      <div className="rv-grid">{list?.map((r, i) => <Reveal key={r.id} delay={Math.min(i, 5) * 0.05}><ReviewCard r={r} plugin={plugin} /></Reveal>)}</div>
      <AnimatePresence>{form && <ReviewForm plugin={plugin} onClose={() => setForm(false)} />}</AnimatePresence>
    </section>
  )
}
