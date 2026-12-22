import { useState } from 'react'
import Magnetic from '../components/Magnetic'
import Clock from '../components/Clock'
import { Icon, socials } from '../components/Social'
import { profile } from '../data/content'

const reasons = ['BIM automation', 'Digital twin', 'AI for AEC', 'Training or speaking', 'Something else']

export default function Contact() {
  const [reason, setReason] = useState(reasons[0])
  const [name, setName] = useState('')
  const [msg, setMsg] = useState('')
  const [copied, setCopied] = useState(false)
  const href = `mailto:${profile.email}?subject=${encodeURIComponent(`${reason}: ${name}`)}&body=${encodeURIComponent(msg)}`
  const copy = async () => { try { await navigator.clipboard.writeText(profile.email); setCopied(true) } catch { /* blocked */ } }
  return (
    <section className="page">
      <div className="wrap">
        <p className="label">Contact</p>
        <h1 className="title">Let’s talk about<br /><em>your project</em></h1>
      </div>
      <div className="wrap contact">
        <form className="form" onSubmit={e => { e.preventDefault(); window.location.href = href }}>
          <div className="q"><span>01</span><label>What is it about?</label>
            <div className="chips">{reasons.map(r => <button type="button" key={r} className={r === reason ? 'on' : ''} onClick={() => setReason(r)}>{r}</button>)}</div>
          </div>
          <div className="q"><span>02</span><label htmlFor="c-name">Your name and company</label>
            <input id="c-name" value={name} onChange={e => setName(e.target.value)} placeholder="Name, company" required /></div>
          <div className="q"><span>03</span><label htmlFor="c-msg">Your message</label>
            <textarea id="c-msg" rows={4} value={msg} onChange={e => setMsg(e.target.value)} placeholder="Hello Arjun, can you help me with…" required /></div>
          <Magnetic><button className="orb dark">Send it</button></Magnetic>
        </form>
        <aside className="details">
          <img src={`${import.meta.env.BASE_URL}img/arjun-hero.webp`} alt="" width="160" height="339" />
          <div><small>Email</small><button type="button" onClick={copy}>{profile.email}</button>{copied && <em>Copied</em>}</div>
          <div className="soc">{socials.filter(x => x.k !== 'mail').map(x => <a key={x.k} href={x.href} target="_blank" rel="noopener" aria-label={x.label} className="soc-i"><Icon k={x.k} /></a>)}</div>
          <div><small>Location</small>{profile.location}</div>
          <div><small>Local time</small><Clock /></div>
        </aside>
      </div>
    </section>
  )
}
