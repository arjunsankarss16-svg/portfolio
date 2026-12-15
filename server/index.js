import 'dotenv/config'
import express from 'express'
import compression from 'compression'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { apsConfigured, getViewerToken } from './aps.js'
import { models } from './models.js'
import { readings } from './sensors.js'

const app = express()
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist')
app.use(compression())

// Lets a front end on another host (for example GitHub Pages) call this API.
const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean)
app.use('/api', (req, res, next) => {
  if (allowed.includes(req.headers.origin)) res.set({ 'Access-Control-Allow-Origin': req.headers.origin, Vary: 'Origin' })
  next()
})

// Which models can load from APS right now. URNs are safe to share with a viewer token.
app.get('/api/config', (_req, res) => {
  const ready = apsConfigured()
  res.json({
    aps: ready,
    models: ready ? models : {}
  })
})

app.get('/api/token', async (_req, res) => {
  if (!apsConfigured()) return res.status(503).json({ error: 'APS not configured' })
  try {
    const { token, expiresAt } = await getViewerToken()
    res.set('Cache-Control', 'no-store').json({ access_token: token, expires_in: Math.floor((expiresAt - Date.now()) / 1000) })
  } catch (e) {
    console.error(e)
    res.status(502).json({ error: 'Token request failed' })
  }
})

app.get('/api/sensors', (_req, res) => res.json(readings()))

// Server-sent events: one batch of readings every 2 seconds.
app.get('/api/sensors/stream', (req, res) => {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' })
  res.flushHeaders()
  const send = () => { res.write(`data: ${JSON.stringify(readings())}\n\n`); res.flush?.() }
  send()
  const timer = setInterval(send, 2000)
  req.on('close', () => clearInterval(timer))
})

app.use(express.static(dist, { maxAge: '1h', index: false }))
app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')))

const port = process.env.PORT || 8080
app.listen(port, () => console.log(`Portfolio running on http://localhost:${port} (APS ${apsConfigured() ? 'on' : 'off'})`))
