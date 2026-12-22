// Where the Node API lives. Empty means same origin (Render, or local dev through Vite's proxy).
// For a static host such as GitHub Pages, set VITE_API_BASE to the API's URL at build time.
export const API = (import.meta.env.VITE_API_BASE ?? '').replace(/\/$/, '')

// Where the APS viewer token comes from. On GitHub Pages this points at the KTU
// dashboard's /auth/token (it holds the APS keys); otherwise the bundled API serves it.
export const TOKEN_URL = (import.meta.env.VITE_TOKEN_URL ?? '') || `${API}/api/token`
export const STATIC_APS = !!import.meta.env.VITE_TOKEN_URL
