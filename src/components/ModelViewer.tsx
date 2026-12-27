import { lazy, Suspense, useState } from 'react'
import { useConfig } from './useConfig'
import ApsViewer from './ApsViewer'
import type { FallbackProps } from './FallbackTwin'

const FallbackTwin = lazy(() => import('./FallbackTwin'))
const allLayers = [{ id: 'arch', label: 'Architecture' }, { id: 'struct', label: 'Structure' }, { id: 'mep', label: 'MEP' }]

type Props = FallbackProps & {
  model?: string
  apsColors?: Record<number, string>
  onApsSelect?: (dbId: number | null) => void
  toggles?: boolean
}

export default function ModelViewer({ model, layers, apsColors, onApsSelect, toggles = true, ...rest }: Props) {
  const cfg = useConfig()
  const [failed, setFailed] = useState(false)
  const set = model ? cfg?.models[model] : undefined
  const live = !!set && !failed
  const avail = (layers ?? allLayers.map(l => l.id))
  const [visible, setVisible] = useState<string[]>(avail)
  const flip = (id: string) => setVisible(v => v.includes(id) ? (v.length > 1 ? v.filter(x => x !== id) : v) : [...v, id])
  return (
    <figure className="viewer">
      {cfg === null ? <div className="viewer-wait">Preparing model</div>
        : live ? <ApsViewer layers={set!.layers.filter(l => avail.includes(l.id))} visible={visible} colors={apsColors} onSelect={onApsSelect} onFail={() => setFailed(true)} />
        : <Suspense fallback={<div className="viewer-wait">Loading model</div>}><FallbackTwin {...rest} layers={visible} /></Suspense>}
      {toggles && avail.length > 1 && (
        <div className="layers" role="group" aria-label="Model layers">
          {allLayers.filter(l => avail.includes(l.id)).map(l => (
            <button key={l.id} className={visible.includes(l.id) ? 'on' : ''} aria-pressed={visible.includes(l.id)} onClick={() => flip(l.id)}>{l.label}</button>
          ))}
        </div>
      )}
      <figcaption><span className={live ? 'dot live' : 'dot'} />{live ? 'Live Revit model on Autodesk Platform Services' : 'Study model · drag to rotate'}</figcaption>
    </figure>
  )
}
