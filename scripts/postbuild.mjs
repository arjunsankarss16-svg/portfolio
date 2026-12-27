// After `vite build`: give every route its own index.html with its own title,
// description, canonical URL, link-preview card and readable text, so Google,
// LinkedIn and WhatsApp see the right page without running JavaScript.
// Also writes 404.html, sitemap.xml and robots.txt.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const { profile, projects } = await import('../src/data/content.ts')
const { models } = await import('../src/data/families.ts')

const dist = 'dist'
const site = (process.env.SITE_URL || 'https://arjunsankarss16-svg.github.io/portfolio').replace(/\/$/, '')
const base = new URL(site + '/').pathname // e.g. /portfolio/
const NAME = profile.name // "Arjun Sankar S S"
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const img = p => `${site}/${String(p).replace(/^\//, '')}`
const addins = projects.filter(p => /add-in/i.test(p.kind))
// Link-preview images are JPEGs in public/og/ (LinkedIn and WhatsApp handle JPEG best).
const ogFor = name => existsSync(`public/og/${name}.jpg`) ? `og/${name}.jpg` : undefined

const nav = `<p><a href="${base}">Home</a> | <a href="${base}work/">Revit add-ins</a> | <a href="${base}twin/">Digital twin</a> | <a href="${base}modelling/">Modelling and families</a> | <a href="${base}about/">About</a> | <a href="${base}contact/">Contact</a></p>`
const list = items => `<ul>${items.map(([href, t, d]) => `<li><a href="${base}${href}">${esc(t)}</a>${d ? `: ${esc(d)}` : ''}</li>`).join('')}</ul>`

const pages = [
  { r: '', title: `${NAME}, BIM Developer and Digital Twin Engineer`, desc: `${NAME} builds Revit add-ins in C#, Dynamo and AI automation, and digital twins on Autodesk Platform Services. Based in Thiruvananthapuram, Kerala.`,
    body: `<p>${esc(profile.intro)}</p><h2>Revit add-ins</h2>${list(addins.map(p => [`work/${p.slug}/`, p.title, p.summary]))}` },
  { r: 'work', title: `Revit add-ins by ${NAME}`, desc: `${addins.length} Revit add-ins for MEP and documentation teams: hangers, wall openings, airflow arrows, tag alignment, annotation and view clean-up.`,
    body: list(addins.map(p => [`work/${p.slug}/`, p.title, p.summary])) },
  ...projects.map(p => ({ r: `work/${p.slug}`, title: /add-in/i.test(p.kind) ? `${p.title}, a Revit add-in by ${NAME}` : `${p.title}, by ${NAME}`, desc: p.summary, image: ogFor(p.slug),
    body: `<p>${esc(p.summary)}</p>${p.problem ? `<h2>Problem</h2><p>${esc(p.problem)}</p>` : ''}${p.built?.length ? `<h2>What it does</h2><ul>${p.built.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}${p.stack?.length ? `<p>Built with ${esc(p.stack.join(', '))}.</p>` : ''}` })),
  { r: 'twin', title: `KTU Translational Research Centre digital twin, by ${NAME}`, desc: 'Architecture, structure and MEP Revit models of the KTU Translational Research Centre, federated in one browser viewer on Autodesk Platform Services, with live sensor points.', image: ogFor('twin'),
    body: '<p>A digital twin of the proposed Translational Research Centre at APJ Abdul Kalam Technological University, Kerala. Three Revit models load together in Autodesk Platform Services, and each sensor point opens its readings.</p>' },
  { r: 'modelling', title: `BIM models and Revit families by ${NAME}`, desc: 'Revit models and parametric hanger and support families from the BIMLABS library.', image: ogFor('modelling'),
    body: list(models.map(m => [`modelling/${m.slug}/`, m.title, m.caption])) },
  ...models.map(m => ({ r: `modelling/${m.slug}`, title: `${m.title}, BIM model by ${NAME}`, desc: m.caption, image: ogFor(m.slug === 'residence' ? 'modelling' : 'twin'), body: `<p>${esc(m.about || m.caption)}</p>` })),
  { r: 'families', title: `Revit families by ${NAME}`, desc: 'Parametric Revit families for MEP supports and hangers.', body: '' },
  { r: 'about', title: `About ${NAME}`, desc: `${NAME} is a BIM developer and digital twin engineer at BIM Studio and BIMLABS Global, and a trainer for Revit automation at engineering colleges in Kerala.`,  body: `<p>${esc(profile.intro)}</p>` },
  { r: 'contact', title: `Contact ${NAME}`, desc: `Email ${profile.email} for Revit automation, digital twins, AI for AEC or training. Based in Thiruvananthapuram, Kerala.`, body: `<p>Email <a href="mailto:${profile.email}">${profile.email}</a> or connect on <a href="${profile.linkedin}">LinkedIn</a>.</p>` },
  { r: 'reviews', title: `Add-in reviews, ${NAME}`, desc: `What engineers say about ${NAME}'s Revit add-ins.`, body: '' },
]

const shell = readFileSync(join(dist, 'index.html'), 'utf8')
const rootRe = /<div id="root">[\s\S]*?<\/div>\s*(?=<script)/

function render(p) {
  const url = `${site}/${p.r ? p.r + '/' : ''}`
  const image = img(p.image || 'og.jpg')
  let h = shell
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(p.title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(p.desc)}">`)
    .replace(/<link rel="canonical"[^>]*>\s*/g, '')
    .replace(/<meta property="og:(title|description|url|image)"[^>]*>\s*/g, '')
    .replace(/<meta name="twitter:(title|description|image)"[^>]*>\s*/g, '')
  const head = `<link rel="canonical" href="${url}">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:image" content="${image}">
<meta name="twitter:title" content="${esc(p.title)}">
<meta name="twitter:description" content="${esc(p.desc)}">
<meta name="twitter:image" content="${image}">
`
  h = h.replace('</head>', head + '</head>')
  // Readable text for crawlers and no-JS fetchers. React replaces it on load.
  h = h.replace(rootRe, `<div id="root"><main style="padding:40px;font-family:sans-serif;color:#10213f;background:#ece7df;margin:0;min-height:100vh;max-width:760px"><h1>${esc(p.title)}</h1><p>${esc(p.desc)}</p>${p.body || ''}${nav}</main></div>\n`)
  return h
}

for (const p of pages) {
  const dir = join(dist, p.r)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), render(p))
}
writeFileSync(join(dist, '404.html'), render({ ...pages[0], title: `Page not found, ${NAME}` }).replace('<head>', '<head>\n<meta name="robots" content="noindex">'))
mkdirSync(join(dist, 'admin'), { recursive: true }); writeFileSync(join(dist, 'admin', 'index.html'), shell.replace('<head>', '<head>\n<meta name="robots" content="noindex">'))

const today = new Date().toISOString().slice(0, 10)
const indexed = pages.filter(p => p.r !== 'families' && p.r !== 'reviews')
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexed.map(p => `  <url><loc>${site}/${p.r ? p.r + '/' : ''}</loc><lastmod>${today}</lastmod><priority>${p.r === '' ? '1.0' : p.r.includes('/') ? '0.6' : '0.8'}</priority></url>`).join('\n')}
</urlset>
`)
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: ${base}admin/\nSitemap: ${site}/sitemap.xml\n`)
console.log(`postbuild: ${pages.length} pages with their own meta, sitemap ${indexed.length} URLs`)
