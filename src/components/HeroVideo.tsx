import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

const base = import.meta.env.BASE_URL
const REVEAL_AT = 4.8 // seconds: he has turned and is standing up

/** Full-bleed hero film. Plays once, then holds on the last frame (the wave).
 *  Calls onReveal when the headline should appear, or straight away if the
 *  video can't play (reduced motion, autoplay blocked, slow network). */
export default function HeroVideo({ onReveal }: { onReveal: () => void }) {
  const still = useReducedMotion()
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (still) { onReveal(); return }
    const v = ref.current
    if (!v) return
    let done = false
    const reveal = () => { if (!done) { done = true; onReveal() } }
    const onTime = () => { if (v.currentTime >= REVEAL_AT) reveal() }
    const fallback = window.setTimeout(reveal, 6500)
    v.addEventListener('timeupdate', onTime)
    v.addEventListener('error', reveal)
    v.play().catch(reveal)
    return () => { window.clearTimeout(fallback); v.removeEventListener('timeupdate', onTime); v.removeEventListener('error', reveal) }
  }, [still, onReveal])

  if (still) return <img className="hv-media" src={`${base}video/hero-last.webp`} alt="" aria-hidden="true" />
  return (
    <video ref={ref} className="hv-media" muted playsInline preload="auto" poster={`${base}video/hero-first.webp`} aria-hidden="true">
      <source src={`${base}video/hero.webm`} type="video/webm" />
      <source src={`${base}video/hero.mp4`} type="video/mp4" />
    </video>
  )
}
