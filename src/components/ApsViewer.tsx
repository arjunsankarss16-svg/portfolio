import { useEffect, useRef, useState } from 'react'
import { TOKEN_URL } from '../api'
import type { Layer } from './useConfig'

declare global { interface Window { Autodesk: any } }

const BASE = 'https://developer.api.autodesk.com/modelderivative/v2/viewers/7.*'
let loader: Promise<void> | null = null

function loadViewer() {
  loader ??= new Promise((resolve, reject) => {
    const css = document.createElement('link')
    css.rel = 'stylesheet'; css.href = `${BASE}/style.min.css`
    document.head.appendChild(css)
    const s = document.createElement('script')
    s.src = `${BASE}/viewer3D.min.js`
    s.onload = () => resolve(); s.onerror = () => reject(new Error('Viewer script failed'))
    document.head.appendChild(s)
  })
  return loader
}

// Federates the models the same way the KTU dashboard does: every model uses the
// first model's globalOffset (keepCurrentModels), so arch, structure and MEP line up.
function loadLayer(A: any, viewer: any, urn: string, offset: any): Promise<any> {
  return new Promise((resolve, reject) => {
    A.Viewing.Document.load(`urn:${urn}`, (doc: any) => {
      const node = doc.getRoot().getDefaultGeometry()
      viewer.loadDocumentNode(doc, node, { keepCurrentModels: true, globalOffset: offset }).then(resolve, reject)
    }, reject)
  })
}

type Props = {
  layers: Layer[]
  visible: string[]
  colors?: Record<number, string>
  onSelect?: (dbId: number | null) => void
  onFail: () => void
}

// Streams several Revit models (arch, structure, MEP) into one APS viewer and toggles them as layers.
export default function ApsViewer({ layers, visible, colors, onSelect, onFail }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const viewer = useRef<any>(null)
  const loaded = useRef<Record<string, any>>({})
  const [state, setState] = useState('Streaming model from Autodesk Platform Services')

  useEffect(() => {
    let dead = false
    loadViewer().then(() => {
      const A = window.Autodesk
      A.Viewing.Initializer({
        env: 'AutodeskProduction2', api: 'streamingV2',
        getAccessToken: (cb: (t: string, e: number) => void) =>
          fetch(TOKEN_URL).then(r => r.json()).then(j => cb(j.access_token, j.expires_in)).catch(onFail)
      }, async () => {
        if (dead || !box.current) return
        const v = new A.Viewing.GuiViewer3D(box.current, { theme: 'dark-theme' })
        v.start(); viewer.current = v
        v.setTheme('dark-theme')
        v.setLightPreset(0)
        v.setEnvMapBackground(false)
        v.setBackgroundColor(244, 246, 249, 226, 231, 238)
        v.setGhosting(true)
        v.setQualityLevel(false, true)
        v.addEventListener(A.Viewing.SELECTION_CHANGED_EVENT, (e: any) => onSelect?.(e.dbIdArray?.[0] ?? null))
        try {
          let offset: any = undefined
          for (const l of layers) {
            if (dead) return
            const m = await loadLayer(A, v, l.urn, offset)
            loaded.current[l.id] = m
            if (!offset) { const d = m.getData(); offset = d.globalOffset || d.metadata?.globalOffset }
          }
          v.fitToView(); setState('')
        } catch {
          if (!Object.keys(loaded.current).length) { setState('Model could not load'); onFail() } else setState('')
        }
      })
    }).catch(onFail)
    return () => { dead = true; viewer.current?.finish(); viewer.current = null; loaded.current = {} }
  }, [layers.map(l => l.urn).join()])

  useEffect(() => {
    const v = viewer.current
    if (!v) return
    for (const [id, m] of Object.entries(loaded.current)) {
      if (visible.includes(id)) v.showModel(m.id, true); else v.hideModel(m.id)
    }
  }, [visible, state])

  useEffect(() => {
    const v = viewer.current, A = window.Autodesk, mep = loaded.current.mep
    if (!v || !mep || !colors) return
    v.clearThemingColors(mep)
    for (const [id, hex] of Object.entries(colors)) {
      const c = parseInt(hex.slice(1), 16)
      v.setThemingColor(+id, new A.THREE.Vector4((c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255, 1), mep)
    }
  }, [colors, state])

  return (
    <div className="aps">
      <div ref={box} className="aps-box" />
      {state && <div className="aps-state">{state}</div>}
    </div>
  )
}
