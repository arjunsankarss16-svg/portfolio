import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, MemoryRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Work from './pages/Work'
import Project from './pages/Project'
import Twin from './pages/Twin'
import Modelling from './pages/Modelling'
import ModelProject from './pages/ModelProject'
import About from './pages/About'
import Contact from './pages/Contact'
import ReviewsPage from './pages/ReviewsPage'
const Admin = lazy(() => import('./pages/Admin'))
import './styles.css'
import './premium.css'

// Dev-only renderer for project cover images (npm run dev, then /__covers/<slug>).
const Covers = import.meta.env.DEV ? lazy(() => import('./covers/Covers')) : null

// The preview build runs inside a sandboxed frame, so it routes in memory.
const preview = import.meta.env.MODE === 'preview'
const Router = preview ? MemoryRouter : BrowserRouter
const basename = preview ? undefined : import.meta.env.BASE_URL.replace(/\/$/, '') || undefined

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router basename={basename}>
      <Routes>
        {Covers && <Route path="__covers/:slug" element={<Suspense fallback={null}><Covers /></Suspense>} />}
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="work" element={<Work />} />
          <Route path="work/:slug" element={<Project />} />
          <Route path="modelling" element={<Modelling />} />
          <Route path="modelling/:slug" element={<ModelProject />} />
          <Route path="families" element={<Navigate to="/modelling" replace />} />
          <Route path="twin" element={<Twin />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="reviews" element={<ReviewsPage />} />
          <Route path="admin" element={<Suspense fallback={null}><Admin /></Suspense>} />
          <Route path="*" element={<Home />} />
        </Route>
      </Routes>
    </Router>
  </StrictMode>
)
