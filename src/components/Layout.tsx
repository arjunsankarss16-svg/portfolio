import { NavLink, Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Lenis from 'lenis'
import Magnetic from './Magnetic'
import Clock from './Clock'
import Cursor from './Cursor'
import ThemeToggle from './ThemeToggle'
import { Icon, SocialRail, socials } from './Social'
import { companies, profile, projects } from '../data/content'

const links: [string, string][] = [['/work', 'Revit add-ins'], ['/twin', 'Digital twin'], ['/modelling', 'Modelling'], ['/about', 'About'], ['/contact', 'Contact']]
const names: Record<string, string> = { '/': 'Home', '/work': 'Revit add-ins', '/modelling': 'Modelling', '/twin': 'Digital twin', '/about': 'About', '/contact': 'Contact', '/reviews': 'Reviews' }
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

  // One URL style everywhere: /work/, /twin/, /about/ (matches the canonical links and sitemap).
  const navigate = useNavigate()
  const { search, hash } = useLocation()
  useEffect(() => { if (pathname !== '/' && !pathname.endsWith('/')) navigate(pathname + '/' + search + hash, { replace: true }) }, [pathname, search, hash, navigate])
  const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname

  const label = names[path] ?? (path.startsWith('/work/') ? 'Case study' : '')
  useEffect(() => {
    const slug = path.match(/\/work\/([^/]+)/)?.[1]
    const page = slug ? projects.find(p => p.slug === slug)?.title : label && label !== 'Home' ? label : ''
    document.title = page ? `${page}, Arjun Sankar S S` : 'Arjun Sankar S S, BIM Developer and Digital Twin Engineer'
  }, [pathname, label])
  const dark = path === '/' || path === '/about'
  return (
    <>
      <AnimatePresence>
        {!still && (
          <motion.div key={path} className="wipe" initial={{ opacity: 1 }} animate={{ opacity: 1 }}>
            <motion.i className="wipe-a" initial={{ y: 0 }} animate={{ y: '-100%' }} transition={{ duration: 0.8, delay: 0.32, ease: [0.76, 0, 0.24, 1] }} />
            <motion.div className="curtain" initial={{ y: 0 }} animate={{ y: '-100%' }} transition={{ duration: 0.8, delay: 0.2, ease: [0.76, 0, 0.24, 1] }}>
              <motion.span initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>{label}</motion.span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <header className={`nav ${dark ? 'on-hero' : ''}`}>
        <Link to="/" className="brand"><b>Arjun Sankar S S</b><span>{profile.role}</span></Link>
        <nav className={open ? 'open' : ''}>
          {links.map(([to, l]) => <Magnetic key={to} strength={0.25}><NavLink to={to}>{l}</NavLink></Magnetic>)}
        </nav>
        <ThemeToggle />
        <button className="menu" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><i /><i /></button>
      </header>
      <SocialRail />
      <Cursor />
      <main data-route={pathname.split('/')[1] || 'home'}><Outlet /></main>
      <footer className="foot">
        <div className="foot-in">
          <div className="fx">
            <div className="fx-copy">
              <h2>Have a workflow<br /><em>worth automating?</em></h2>
              <p className="foot-sub">Revit automation, digital twins, AI for AEC or a training programme. Tell me what slows your team down, and I’ll reply within two working days.</p>
              <div className="foot-actions">
                <Link to="/contact" className="btn pri">Start a project</Link>
                <a className="btn" href={`mailto:${profile.email}`}>Write an email</a>
              </div>
              <ul className="fx-list">
                {socials.map(s => (
                  <li key={s.k}>
                    <a href={s.href} target={s.k === 'mail' ? undefined : '_blank'} rel="noopener">
                      <span className="fi"><Icon k={s.k} /></span>
                      <small>{s.label}</small>
                      <b>{s.value}</b>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <figure className="fx-map">
              <div className="fx-map-frame">
                <iframe title="Map of BIM Studio, Technopark Road, Trivandrum" src="https://www.google.com/maps?q=BIM+Studio,+Technopark+Road,+Trivandrum,+Kerala+695582&z=14&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
                <i className="fx-pin" aria-hidden="true" />
              </div>
              <figcaption>
                <div><small>Based at</small><b>BIM Studio</b><span>Technopark Road, Trivandrum, Kerala 695582</span></div>
                <div><small>Local time</small><b><Clock /></b><span>Indian Standard Time</span></div>
                <a className="fx-open" href="https://maps.google.com/?q=BIM+Studio,+Technopark+Road,+Trivandrum,+Kerala+695582" target="_blank" rel="noopener">Open in Google Maps</a>
              </figcaption>
            </figure>
          </div>
          <div className="foot-row">
            <div><small>Currently</small>{companies.map((c, i) => <span key={c.name}>{i > 0 && ' and '}<a href={c.url} target="_blank" rel="noopener" className="ul">{c.name}</a></span>)}</div>
            <div className="right">© {new Date().getFullYear()} {profile.name}</div>
          </div>
        </div>
      </footer>
    </>
  )
}
