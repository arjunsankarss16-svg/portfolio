import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useSensors, healthColor } from './useSensors'
import { projects } from '../data/content'

const ease = [0.16, 1, 0.3, 1] as const
const plugins = projects.filter(p => p.version)
const code = [
  ['k', 'var '], ['v', 'runs'], ['p', ' = '], ['f', 'Collect'], ['p', '<MEPCurve>(view);'], ['n', ''],
  ['k', 'foreach '], ['p', '(var r '], ['k', 'in '], ['v', 'runs'], ['p', ')'], ['n', ''],
  ['p', '  '], ['f', 'PlaceSupports'], ['p', '(r, rules.'], ['f', 'For'], ['p', '(r.Size));']
] as const

// The hero's right side: what Arjun builds, shown as live product panels
// (digital twin feed, the add-in suite, a line of Revit API code). Gentle pointer parallax.
export default function HeroConsole() {
  const still = useReducedMotion()
  const { data } = useSensors()
  const mx = useMotionValue(0), my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 50, damping: 18 }), sy = useSpring(my, { stiffness: 50, damping: 18 })
  const a = { x: useTransform(sx, v => v * 14), y: useTransform(sy, v => v * 10) }
  const b = { x: useTransform(sx, v => v * -22), y: useTransform(sy, v => v * -14) }
  const c = { x: useTransform(sx, v => v * 28), y: useTransform(sy, v => v * 18) }
  useEffect(() => {
    if (still) return
    const f = (e: PointerEvent) => { mx.set(e.clientX / innerWidth - 0.5); my.set(e.clientY / innerHeight - 0.5) }
    addEventListener('pointermove', f); return () => removeEventListener('pointermove', f)
  }, [still, mx, my])
  const enter = (d: number) => (still ? {} : { initial: { opacity: 0, y: 30, filter: 'blur(8px)' }, animate: { opacity: 1, y: 0, filter: 'blur(0px)' }, transition: { delay: d, duration: 1.2, ease } })
  const warn = data.filter(r => r.health <= 80).length

  return (
    <div className="hc">
      <div className="hc-glow" aria-hidden="true" />
      <motion.div className="hc-p hc-twin" style={a} {...enter(0.5)}>
        <div className="hc-h"><span><i className="dot live" />Digital twin · KTU Research Centre</span><small>HVAC feed</small></div>
        <ul>
          {data.map(r => (
            <li key={r.id}>
              <div><b>{r.name}</b><small>{r.zone}</small></div>
              <span className="hc-v">{r.supply.toFixed(1)}°C</span>
              <span className="hc-bar"><i style={{ width: `${r.health}%`, background: healthColor(r.health) }} /></span>
              <span className="hc-s" style={{ color: healthColor(r.health) }}>{r.status}</span>
            </li>
          ))}
        </ul>
        <div className="hc-f"><span>{warn ? `${warn} asset${warn > 1 ? 's' : ''} flagged by the ML model` : 'All assets healthy'}</span><Link to="/twin">Open twin ↗</Link></div>
      </motion.div>

      <motion.div className="hc-p hc-suite" style={b} {...enter(0.8)}>
        <div className="hc-h"><span>Revit add-in suite</span><small>{plugins.length} tools</small></div>
        <ul>
          {plugins.slice(0, 4).map(p => (
            <li key={p.slug}><Link to={`/work/${p.slug}`}><b>{p.title}</b><em>v{p.version?.split(' ')[0]}</em></Link></li>
          ))}
        </ul>
      </motion.div>

      <motion.pre className="hc-p hc-code" style={c} {...enter(1.1)} aria-hidden="true">
        <span className="hc-tag">C# · Revit API</span>
        {code.map(([t, s], i) => t === 'n' ? <br key={i} /> : <span key={i} className={`c-${t}`}>{s}</span>)}
      </motion.pre>
    </div>
  )
}
