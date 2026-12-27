import { NavLink, Link, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Lenis from 'lenis'
import Magnetic from './Magnetic'
import Clock from './Clock'
import Cursor from './Cursor'
import ThemeToggle from './ThemeToggle'
import { Icon, SocialRail, socials } from './Social'
import { companies, profile, projects } from '../data/content'

const links: [string, string][] = [['/work', 'Automation'], ['/modelling', 'Modelling & families'], ['/twin', 'Digital twin'], ['/about', 'About'], ['/contact', 'Contact']]
const names: Record<string, string> = { '/': 'Home', '/work': 'Automation', '/modelling': 'Modelling & families', '/twin': 'Digital twin', '/about': 'About', '/contact': 'Contact', '/reviews': 'Reviews' }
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
  useEffect(() => {
    const slug = pathname.match(/\/work\/([^/]+)/)?.[1]
    const page = slug ? projects.find(p => p.slug === slug)?.title : label && label !== 'Home' ? label : ''
    document.title = page ? `${page} · Arjun Sankar S S` : 'Arjun Sankar S S · BIM Developer & Digital Twin Engineer'
  }, [pathname, label])
  const dark = !/\/(work|modelling|families|twin|contact|reviews)(\/|$)/.test(pathname)
  return (
    <>
      <AnimatePresence>
        {!still && (
          <motion.div key={pathname} className="wipe" initial={{ opacity: 1 }} animate={{ opacity: 1 }}>
            <motion.i className="wipe-a" initial={{ y: 0 }} animate={{ y: '-100%' }} transition={{ duration: 0.8, delay: 0.32, ease: [0.76, 0, 0.24, 1] }} />
            <motion.div className="curtain" initial={{ y: 0 }} animate={{ y: '-100%' }} transition={{ duration: 0.8, delay: 0.2, ease: [0.76, 0, 0.24, 1] }}>
              <motion.span initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>{label}</motion.span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <header className={`nav ${dark ? 'on-hero' : ''}`}>
        <Link to="/" className="brand"><b>Arjun Sankar SS</b><span>{profile.role}</span></Link>
        <nav className={open ? 'open' : ''}>
          {links.map(([to, l]) => <Magnetic key={to} strength={0.25}><NavLink to={to}>{l}</NavLink></Magnetic>)}
        </nav>
        <ThemeToggle />
        <button className="menu" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><i /><i /></button>
      </header>
      <SocialRail />
      <Cursor />
      <main><Outlet /></main>
      <footer className="foot">
        <div className="foot-in">
          <div className="foot-grid">
            <div className="foot-cta">
              <p className="label">Contact</p>
              <h2>Have a workflow<br /><em>worth automating?</em></h2>
              <p className="foot-sub">Revit automation, digital twins, AI for AEC or a training programme. Tell me what slows your team down.</p>
              <div className="foot-actions">
                <Magnetic><Link to="/contact" className="btn pri">Start a project</Link></Magnetic>
                <a className="btn" href={`mailto:${profile.email}`}>{profile.email}</a>
              </div>
            </div>
            <ul className="foot-links">
              {socials.map(s => (
                <li key={s.k}>
                  <a href={s.href} target={s.k === 'mail' ? undefined : '_blank'} rel="noopener" aria-label={s.label}>
                    <span className="fi"><Icon k={s.k} /></span>
                    <span><small>{s.label}</small>{s.value}</span>
                    <span className="fa">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="foot-row">
            <div><small>Based in</small>Thiruvananthapuram, India</div>
            <div><small>Local time</small><Clock /></div>
            <div><small>Currently</small>{companies.map((c, i) => <span key={c.name}>{i > 0 && ' · '}<a href={c.url} target="_blank" rel="noopener" className="ul">{c.name}</a></span>)}</div>
            <div className="right">© {new Date().getFullYear()} {profile.name}<br /><a className="photo-credit" href="https://www.pexels.com" target="_blank" rel="noopener">Building photos from Pexels</a></div>
          </div>
        </div>
      </footer>
    </>
  )
}
