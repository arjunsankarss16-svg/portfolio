import { useMemo, useState } from 'react'
import Shell, { Dialog, type Node } from '../revit/Shell'
import SheetBg from './SheetBg'
import { views, type View } from './audit'

// Sorts unplaced views into safe to delete, review first and protected, then purges only what is ticked.
type Status = 'Safe to delete' | 'Review first' | 'Protected' | 'On sheet'
const status = (v: View): Status => v.sheets.length ? 'On sheet' : v.dependent ? 'Protected' : v.type === 'Rendering' || v.type === 'Walkthrough' || v.type === '3D View' ? 'Review first' : 'Safe to delete'
const groups: View['type'][] = ['Floor Plan', 'Ceiling Plan', 'Section', 'Elevation', '3D View', 'Drafting', 'Rendering', 'Walkthrough', 'Schedule']

export default function ViewPurger() {
  const [scanned, setScanned] = useState(false)
  const [gone, setGone] = useState<string[]>([])
  const [tick, setTick] = useState<string[]>(() => views.filter(v => status(v) === 'Safe to delete').map(v => v.id))
  const [dialog, setDialog] = useState(true)
  const live = views.filter(v => !gone.includes(v.id))
  const cand = live.filter(v => status(v) !== 'On sheet')
  const count = (s: Status) => cand.filter(v => status(v) === s).length
  const browser: Node[] = useMemo(() => [{ label: 'Views (all)', children: groups.filter(g => live.some(v => v.type === g)).map(g => ({ label: g === '3D View' ? '3D Views' : g === 'Walkthrough' ? 'Walkthroughs' : g + 's', children: live.filter(v => v.type === g).map(v => ({ label: v.name, tag: scanned && status(v) !== 'On sheet' ? status(v) : undefined })) })) }], [gone, scanned])
  const purge = () => { setGone(g => [...g, ...tick]); setTick([]) }
  return (
    <Shell active="view-purger" version="2026" file="Tower_MEP_Central.rvt" view="Floor Plan: Level 01 - GA" onTool={() => setDialog(true)}
      propsTitle="Project" props={[['Views in model', String(live.length)], ['Purged', String(gone.length)]]}
      browser={browser} status={gone.length ? `${gone.length} unused views purged · model size reduced` : 'Run View Purger from the BIMLABS tab'}
      dialog={dialog ? (
        <Dialog wide title="View Purger — Model Audit" onClose={() => setDialog(false)}>
          {!scanned ? (
            <>
              <div className="rv-checks"><label><input type="checkbox" defaultChecked />Unplaced views</label><label><input type="checkbox" defaultChecked />Temporary schedules</label><label><input type="checkbox" defaultChecked />Unused legends</label></div>
              <div className="rv-btns"><button className="rv-go" onClick={() => setScanned(true)}>Scan Model</button></div>
            </>
          ) : (
            <>
              <div className="rv-cards">
                <span className="ok">Safe to delete<b>{count('Safe to delete')}</b></span><span className="warn">Review first<b>{count('Review first')}</b></span><span className="info">Protected<b>{count('Protected')}</b></span>
              </div>
              <div className="rv-table"><table><thead><tr><th /><th>Category</th><th>View Name</th><th>Status</th></tr></thead>
                <tbody>{cand.map(v => { const s = status(v); return (
                  <tr key={v.id}><td><input type="checkbox" disabled={s === 'Protected'} checked={tick.includes(v.id)} onChange={() => setTick(t => t.includes(v.id) ? t.filter(x => x !== v.id) : [...t, v.id])} aria-label={`Select ${v.name}`} /></td>
                    <td>{v.type}</td><td>{v.name}</td><td><em className={`rv-tag ${s.split(' ')[0].toLowerCase()}`}>{s}</em></td></tr>) })}
                  {!cand.length && <tr><td colSpan={4}>Nothing left to purge.</td></tr>}</tbody></table></div>
              <div className="rv-btns"><button className="rv-go" disabled={!tick.length} onClick={purge}>Purge {tick.length} views</button><button onClick={() => { setGone([]); setScanned(false); setTick(views.filter(v => status(v) === 'Safe to delete').map(v => v.id)) }}>Reset</button></div>
              {gone.length > 0 && <div className="rv-out" aria-live="polite"><p>✓ <b>{gone.length}</b> views purged · dependent views protected</p></div>}
            </>
          )}
        </Dialog>
      ) : <button className="rv-reopen" onClick={() => setDialog(true)}>Open View Purger</button>}>
      <SheetBg name="Level 01 - GA" />
    </Shell>
  )
}
