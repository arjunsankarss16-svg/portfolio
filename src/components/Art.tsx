// Line drawings used as project thumbnails, in the site's ink-and-blue style.
const S = { fill: 'none', stroke: '#1b1b1b', strokeWidth: 2 } as const
const B = { fill: 'none', stroke: '#2f4bff', strokeWidth: 3 } as const

export default function Art({ slug }: { slug: string }) {
  const body = (() => {
    switch (slug) {
      case 'ktu-digital-twin': return <>
        <polyline points="30,200 90,190 150,196 210,168 270,174 330,130 390,104 450,70" {...B} />
        <line x1="30" y1="104" x2="450" y2="104" stroke="#ff6a00" strokeDasharray="7 6" strokeWidth="2" />
        <circle cx="398" cy="104" r="9" fill="#ff6a00" />
        <path d="M30 240H450" {...S} />
      </>
      case 'hanger-placer': return <>
        <path d="M20 60H460" stroke="#1b1b1b" strokeWidth="8" />
        <rect x="40" y="150" width="400" height="46" rx="23" {...B} />
        {[90, 180, 270, 360].map(x => <g key={x}><path d={`M${x} 64V214M${x - 26} 214H${x + 26}`} stroke="#ff6a00" strokeWidth="4" fill="none" /></g>)}
      </>
      case 'sleeve-opening': return <>
        <rect x="200" y="30" width="80" height="220" {...S} fill="#ecebe6" />
        <path d="M20 110H460" stroke="#2f4bff" strokeWidth="14" strokeLinecap="round" />
        <path d="M20 180H460" stroke="#2f4bff" strokeWidth="8" strokeLinecap="round" />
        <rect x="192" y="92" width="96" height="36" stroke="#ff6a00" strokeWidth="3" strokeDasharray="6 5" fill="none" />
        <rect x="192" y="166" width="96" height="28" stroke="#ff6a00" strokeWidth="3" strokeDasharray="6 5" fill="none" />
      </>
      case 'view-purger': return <>
        {[0, 1, 2, 3, 4, 5].map(i => {
          const x = 50 + (i % 3) * 135, y = 40 + Math.floor(i / 3) * 110, keep = i === 0 || i === 4
          return <g key={i}><rect x={x} y={y} width="110" height="84" rx="6" {...(keep ? B : S)} strokeDasharray={keep ? undefined : '6 5'} />
            {!keep && <path d={`M${x + 35} ${y + 22}l40 40M${x + 75} ${y + 22}l-40 40`} stroke="#ff6a00" strokeWidth="3" />}</g>
        })}
      </>
      case 'ktu-cad-to-bim': return <>
        <g {...S}><rect x="30" y="60" width="150" height="150" /><path d="M30 135H180M105 60V210" /></g>
        <path d="M200 135H260" stroke="#ff6a00" strokeWidth="3" strokeDasharray="8 6" />
        <path d="M290 100l80-40 80 40-80 40z M290 100v90l80 40v-90 M450 100v90l-80 40" {...B} />
      </>
      case 'kiifb-road-corridor': return <>
        <path d="M40 240C140 200 180 120 260 100S420 60 460 30" {...S} strokeWidth="44" stroke="#ecebe6" />
        <path d="M40 240C140 200 180 120 260 100S420 60 460 30" {...S} />
        <path d="M40 240C140 200 180 120 260 100S420 60 460 30" stroke="#2f4bff" strokeWidth="2" strokeDasharray="12 10" fill="none" />
      </>
      default: return <>
        <path d="M30 110H450" {...S} />
        {[60, 140, 220, 300, 380].map((x, i) => <circle key={x} cx={x + 20} cy={170 + (i % 2) * 30} r={10 + i * 3} {...S} />)}
        <path d="M30 140H450" stroke="#2f4bff" strokeWidth="4" strokeDasharray="14 8" />
      </>
    }
  })()
  return <svg viewBox="0 0 480 270" role="img" aria-hidden="true">{body}</svg>
}
