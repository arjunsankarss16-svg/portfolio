import { useState } from 'react'
import Shell, { Dialog } from '../revit/Shell'
import SheetBg from './SheetBg'
import { legends } from './audit'

// Read-only: shows each legend's element count and the sheets it is on (Revit 2022).
type Tab = 'All' | 'Unplaced' | 'Placed' | 'Multi-sheet'
const pick: Record<Tab, (s: string[]) => boolean> = { All: () => true, Unplaced: s => !s.length, Placed: s => s.length > 0, 'Multi-sheet': s => s.length > 1 }

export default function UnplacedLegends() {
  const [scanned, setScanned] = useState(false)
  const [tab, setTab] = useState<Tab>('All')
  const [open, setOpen] = useState('Fire rating legend')
  const [dialog, setDialog] = useState(true)
  const un = legends.filter(l => !l.sheets.length).length
  const cur = legends.find(l => l.name === open)!
  return (
    <Shell active="unplaced-legends" version="2022" file="Project_MEP_Audit.rvt" view={`Legend: ${open}`} onTool={() => setDialog(true)}
      propsTitle="Legend" props={[['View Name', open], ['Elements', String(cur.count)], ['Sheets', cur.sheets.join(', ') || '—']]}
      browser={[{ label: 'Views (all)', children: [{ label: 'Floor Plans', children: [{ label: 'Level 1' }] }] }, { label: 'Legends', children: legends.map(l => ({ label: l.name, on: l.name === open, tag: scanned && !l.sheets.length ? 'Not placed' : undefined })) }, { label: 'Sheets (all)' }]}
      status={scanned ? `${un} of ${legends.length} legends are not on any sheet` : 'Run the audit from the BIMLABS tab'}
      dialog={dialog ? (
        <Dialog wide title="Unplaced Legends — Read-Only Audit (Revit 2022)" onClose={() => setDialog(false)}>
          {!scanned ? (
            <>
              <div className="rv-checks"><label><input type="checkbox" defaultChecked />Scan all project legends</label><label><input type="checkbox" defaultChecked />Audit sheet placements</label><label><input type="checkbox" defaultChecked />Check element counts</label></div>
              <div className="rv-btns"><button className="rv-go" onClick={() => setScanned(true)}>Scan Unplaced Legends</button></div>
              <p className="rv-note">Later Revit versions show this natively. This add-in brings the audit to Revit 2022.</p>
            </>
          ) : (
            <>
              <div className="rv-stats"><span>Total legends <b>{legends.length}</b></span><span className="warn">Unplaced <b>{un}</b></span><span className="ok">On sheets <b>{legends.length - un}</b></span></div>
              <div className="rv-tabs2">{(Object.keys(pick) as Tab[]).map(t => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t} ({legends.filter(l => pick[t](l.sheets)).length})</button>)}</div>
              <div className="rv-table"><table><thead><tr><th>Legend Name</th><th>Elements</th><th>On Sheets</th><th /></tr></thead>
                <tbody>{legends.filter(l => pick[tab](l.sheets)).map(l => <tr key={l.id} className={l.sheets.length ? '' : 'warn'}><td>{l.name}</td><td>{l.count}</td><td>{l.sheets.join(', ') || 'Not placed'}</td><td><button onClick={() => setOpen(l.name)}>Open</button></td></tr>)}</tbody></table></div>
            </>
          )}
        </Dialog>
      ) : <button className="rv-reopen" onClick={() => setDialog(true)}>Open Unplaced Legends</button>}>
      <SheetBg name={`Legend: ${open}`} />
    </Shell>
  )
}
