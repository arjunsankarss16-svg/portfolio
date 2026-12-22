import { NavLink, Link, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Lenis from 'lenis'
import Magnetic from './Magnetic'
import Clock from './Clock'
import { companies, profile } from '../data/content'

const links: [string, string][] = [['/work', 'Work'], ['/twin', 'Digital twin'], ['/about', 'About'], ['/contact', 'Contact']]
const names: Record<string, string> = { '/': 'Home', '/work': 'Work', '/twin': 'Digital twin', '/about': 'About', '/contact': 'Contact' }
let lenis: Lenis | null = null

export default function Layout() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const still = useReducedMotion()

  useEffect(() => {
    if (still) return
    lenis = new Lenis({ lerp: 0.1 })
    let id = 0
    const raf = (t: number) => { lenis?.raf(t); id = requestAnimationFrame(raf) }
    id = requestAnimationFrame(raf)
    return () => { cancelAnimationFrame(id); lenis?.destroy(); lenis = null }
  }, [still])

  useEffect(() => { lenis ? lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0); setOpen(false) }, [pathname])

  const label = names[pathname] ?? (pathname.startsWith('/work/') ? 'Case study' : '')
  const dark = pathname === '/'
  return (
    <>
      <AnimatePresence>
        {!still && (
          <motion.div key={pathname} className="curtain" initial={{ y: 0 }} animate={{ y: '-100%' }}
            transition={{ duration: 0.9, delay: 0.25, ease: [0.76, 0, 0.24, 1] }}>
            <span>{label}</span>
          </motion.div>
        )}
      </AnimatePresence>
      <header className={`nav ${dark ? 'on-hero' : ''}`}>
        <Link to="/" className="brand"><b>Arjun Sankar SS</b><span>{profile.role}</span></Link>
        <nav className={open ? 'open' : ''}>
          {links.map(([to, l]) => <Magnetic key={to} strength={0.25}><NavLink to={to}>{l}</NavLink></Magnetic>)}
        </nav>
        <button className="menu" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><i /><i /></button>
      </header>
      <main><Outlet /></main>
      <footer className="foot">
        <div className="foot-in">
          <div className="foot-head">
            <img src={`${import.meta.env.BASE_URL}img/arjun-portrait.webp`} alt="" width="72" height="72" />
            <h2>Have a workflow<br /><em>worth automating?</em></h2>
          </div>
          <div className="foot-mid">
            <span className="rule" />
            <Magnetic><Link to="/contact" className="orb">Say hello</Link></Magnetic>
          </div>
          <div className="pills">
            <a className="pill" href={`mailto:${profile.email}`}>{profile.email}</a>
            <a className="pill" href={profile.linkedin} target="_blank" rel="noopener">LinkedIn</a>
          </div>
          <div className="foot-row">
            <div><small>Based in</small>Thiruvananthapuram, India</div>
            <div><small>Local time</small><Clock /></div>
            <div><small>Currently</small>{companies.map((c, i) => <span key={c.name}>{i > 0 && ' · '}<a href={c.url} target="_blank" rel="noopener" className="ul">{c.name}</a></span>)}</div>
            <div className="right">© 2026 {profile.name}</div>
          </div>
        </div>
      </footer>
    </>
  )
}
