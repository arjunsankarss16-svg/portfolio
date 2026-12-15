// Two-legged APS token, viewer scope only, cached until shortly before expiry.
const TOKEN_URL = 'https://developer.api.autodesk.com/authentication/v2/token'
let cache = { token: null, expiresAt: 0 }

export function apsConfigured() {
  return Boolean(process.env.APS_CLIENT_ID && process.env.APS_CLIENT_SECRET)
}

export async function getViewerToken() {
  if (cache.token && Date.now() < cache.expiresAt - 60_000) return cache
  const basic = Buffer.from(`${process.env.APS_CLIENT_ID}:${process.env.APS_CLIENT_SECRET}`).toString('base64')
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { Authorization: `Basic ${basic}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'client_credentials', scope: 'viewables:read' })
  })
  if (!res.ok) throw new Error(`APS auth failed: ${res.status}`)
  const json = await res.json()
  cache = { token: json.access_token, expiresAt: Date.now() + json.expires_in * 1000 }
  return cache
}
