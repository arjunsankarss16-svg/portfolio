// Where the Node API lives. Empty means same origin (Render, or local dev through Vite's proxy).
// For a static host such as GitHub Pages, set VITE_API_BASE to the API's URL at build time.
export const API = (import.meta.env.VITE_API_BASE ?? '').replace(/\/$/, '')
