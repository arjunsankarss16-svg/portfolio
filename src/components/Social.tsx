import { profile } from '../data/content'

const I = {
  mail: <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5zm1.6.2 7.4 5.6 7.4-5.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />,
  linkedin: <path d="M6.9 9.6V19M6.9 5.6v.1M11 19v-5.4c0-2.3 1.4-3.6 3.2-3.6 1.9 0 3 1.2 3 3.6V19M11 9.6V19" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />,
  instagram: <><rect x="4" y="4" width="16" height="16" rx="4.5" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="12" cy="12" r="3.8" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="16.9" cy="7.1" r="1" fill="currentColor" /></>,
  github: <path d="M9 19c-4 1.4-4-2-6-2.5M15 21v-3.4a3 3 0 0 0-.8-2.3c2.8-.3 5.8-1.4 5.8-6.3a4.9 4.9 0 0 0-1.3-3.4 4.6 4.6 0 0 0-.1-3.4s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2 5.4 2.3 5.4 2.3a4.6 4.6 0 0 0-.1 3.4A4.9 4.9 0 0 0 4 9.1c0 4.9 3 6 5.8 6.3a3 3 0 0 0-.8 2.3V21" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />,
  facebook: <path d="M13.4 20v-7h2.4l.4-2.8h-2.8V8.5c0-.8.3-1.4 1.4-1.4h1.5V4.6a19 19 0 0 0-2.2-.1c-2.2 0-3.7 1.3-3.7 3.8v1.9H8v2.8h2.4v7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
}

export const socials = [
  { k: 'mail' as const, label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
  { k: 'linkedin' as const, label: 'LinkedIn', value: 'in/arjunsankarss', href: profile.linkedin },
  { k: 'github' as const, label: 'GitHub', value: 'arjunsankarss16-svg', href: 'https://github.com/arjunsankarss16-svg' },
  { k: 'instagram' as const, label: 'Instagram', value: '@arjun_sankar_ss', href: profile.instagram },
  { k: 'facebook' as const, label: 'Facebook', value: 'Facebook', href: profile.facebook }
].filter(s => s.href)

export function Icon({ k }: { k: keyof typeof I }) {
  return <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">{I[k]}</svg>
}

// Fixed contact rail on the right edge of every page, quiet ink on paper.
export function SocialRail() {
  return (
    <nav className="rail" aria-label="Contact and social">
      {socials.map(s => (
        <a key={s.k} className={`rail-${s.k}`} href={s.href} target={s.k === 'mail' ? undefined : '_blank'} rel="noopener" aria-label={s.label} title={s.label}>
          <Icon k={s.k} />
        </a>
      ))}
    </nav>
  )
}
