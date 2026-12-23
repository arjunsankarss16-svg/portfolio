import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // GitHub Pages serves the site under /<repo>/, so the workflow sets BASE_PATH.
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
  // Changes on every build so browsers fetch replaced images instead of cached copies.
  define: { __BUILD__: JSON.stringify(Date.now().toString(36)) },
  server: { proxy: { '/api': 'http://localhost:8080' } },
  build: { chunkSizeWarningLimit: 1500 }
})
