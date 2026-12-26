import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase, type Review } from '../lib/supabase'
import { Stars } from '../components/Reviews'

const base = import.meta.env.BASE_URL
type Tab = 'pending' | 'approved' | 'hidden'
const ADMIN = 'arjunsankarss16@gmail.com'

// Private review moderation. Sign-in is a magic link to the admin email; the database
// itself only lets that email read pending reviews or change anything.
export default function Admin() {
  const [session, setSession] = useState<Session | null>(null)
  const [email, setEmail] = useState(''), [sent, setSent] = useState(false), [msg, setMsg] = useState('')
  const [list, setList] = useState<Review[]>([]), [tab, setTab] = useState<Tab>('approved'), [edit, setEdit] = useState<string | null>(null)

  useEffect(() => {
    document.querySelector('meta[name=robots]')?.remove()
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m)
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => { data.subscription.unsubscribe(); m.remove() }
  }, [])
  const load = () => supabase.from('reviews').select('*').order('created_at', { ascending: false }).then(({ data }) => setList((data as Review[]) || []))
  useEffect(() => { if (session) load() }, [session])

  const login = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg('')
    if (email.trim().toLowerCase() !== ADMIN) { setMsg('This page is for the site owner only.'); return }
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: `${location.origin}${base}admin/`, shouldCreateUser: true } })
    error ? setMsg(error.message) : setSent(true)
  }
  const patch = async (id: string, v: Partial<Review>) => { const { error } = await supabase.from('reviews').update(v).eq('id', id); if (error) setMsg(error.message); load() }
  const del = async (id: string) => { if (!window.confirm('Delete this review permanently?')) return; await supabase.from('reviews').delete().eq('id', id); load() }

  if (session && session.user.email !== ADMIN) { supabase.auth.signOut(); return null }
  if (!session) return (
    <section className="page wrap adm">
      <p className="label">Admin</p><h1 className="title">Review <em>moderation</em></h1>
      {sent ? <p className="lead-s">Check your inbox for a sign-in link, then open it in this browser.</p> : (
        <form className="adm-login" onSubmit={login}>
          <label>Admin email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>
          <button className="btn pri">Send sign-in link</button>
        </form>
      )}
      {msg && <p className="rv-err">{msg}</p>}
    </section>
  )

  const shown = list.filter(r => r.status === tab)
  const n = (t: Tab) => list.filter(r => r.status === t).length
  return (
    <section className="page wrap adm">
      <div className="adm-top"><div><p className="label">Admin · {session.user.email}</p><h1 className="title">Review <em>moderation</em></h1></div>
        <button className="btn" onClick={() => supabase.auth.signOut()}>Sign out</button></div>
      <div className="adm-tabs">{(['approved', 'hidden', 'pending'] as Tab[]).map(t => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t === 'approved' ? 'Live' : t[0].toUpperCase() + t.slice(1)} <b>{n(t)}</b></button>)}</div>
      {msg && <p className="rv-err">{msg}</p>}
      {shown.length === 0 && <p className="rv-empty">Nothing here.</p>}
      <ul className="adm-list">{shown.map(r => (
        <li key={r.id}>
          <div className="adm-h"><b>{r.name}</b><small>{[r.role, r.company, r.plugin].filter(Boolean).join(' · ')}</small><Stars n={r.rating} /><time>{new Date(r.created_at).toLocaleDateString()}</time>{r.featured && <em>Featured</em>}</div>
          {edit === r.id ? (
            <form onSubmit={e => { e.preventDefault(); const v = new FormData(e.currentTarget).get('b') as string; patch(r.id, { body: v.trim() }); setEdit(null) }}>
              <textarea name="b" defaultValue={r.body} rows={4} maxLength={1500} /><div className="adm-act"><button className="btn pri">Save</button><button type="button" className="btn" onClick={() => setEdit(null)}>Cancel</button></div>
            </form>
          ) : <p>{r.body}</p>}
          <div className="adm-act">
            {r.status !== 'approved' && <button className="btn pri" onClick={() => patch(r.id, { status: 'approved' })}>Approve</button>}
            {r.status !== 'hidden' && <button className="btn" onClick={() => patch(r.id, { status: 'hidden', featured: false })}>Hide</button>}
            {r.status === 'approved' && <button className="btn" onClick={() => patch(r.id, { featured: !r.featured })}>{r.featured ? 'Unfeature' : 'Feature'}</button>}
            <button className="btn" onClick={() => setEdit(r.id)}>Edit text</button>
            <button className="btn danger" onClick={() => del(r.id)}>Delete</button>
          </div>
        </li>
      ))}</ul>
    </section>
  )
}
