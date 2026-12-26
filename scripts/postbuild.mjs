// After `vite build`: give every route its own index.html (so GitHub Pages
// answers 200, not 404, and search engines index each page), and write
// sitemap.xml and robots.txt. SITE_URL is the public address of the site.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dist = 'dist'
const site = (process.env.SITE_URL || 'https://arjunsankarss16-svg.github.io/portfolio').replace(/\/$/, '')
const content = readFileSync('src/data/content.ts', 'utf8')
const slugs = [...content.matchAll(/slug: '([a-z0-9-]+)'/g)].map(m => m[1]).filter(s => !['nitc', 'vidya', 'mace', 'nitw'].includes(s))
const routes = ['', 'work', 'modelling', 'families', 'twin', 'about', 'contact', 'reviews', ...slugs.map(s => `work/${s}`), 'modelling/residence', 'modelling/ktu-trc']

for (const r of routes.filter(Boolean)) {
  mkdirSync(join(dist, r), { recursive: true })
  copyFileSync(join(dist, 'index.html'), join(dist, r, 'index.html'))
}
copyFileSync(join(dist, 'index.html'), join(dist, '404.html'))
mkdirSync(join(dist, 'admin'), { recursive: true }); copyFileSync(join(dist, 'index.html'), join(dist, 'admin', 'index.html')) // not in the sitemap

const today = new Date().toISOString().slice(0, 10)
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(r => `  <url><loc>${site}/${r ? r + '/' : ''}</loc><lastmod>${today}</lastmod><priority>${r === '' ? '1.0' : r.includes('/') ? '0.6' : '0.8'}</priority></url>`).join('\n')}
</urlset>
`)
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /portfolio/admin/\nSitemap: ${site}/sitemap.xml\n`)
console.log(`postbuild: ${routes.length} routes, sitemap.xml, robots.txt`)
