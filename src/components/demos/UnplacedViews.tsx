import { useState } from 'react'
import Shell, { Dialog, type Node } from '../revit/Shell'
import SheetBg from './SheetBg'
import { views, type VType } from './audit'

// Read-only: lists every view with the sheets it sits on, so unplaced views stand out. Revit 2022 has no built-in filter for this.
const types: VType[] = ['Floor Plan', 'Section', 'Elevation', '3D View', 'Drafting']
const list = views.filter(v => types.includes(v.type))

export default function UnplacedViews() {
  const [scanned, setScanned] = useState(false)
  const [tab, setTab] = useState<'All' | VType>('All')
  const [onlyUn, setOnlyUn] = useState(false)
  const [open, setOpen] = useState('Level 01 - GA')
  const [dialog, setDialog] = useState(true)
  const rows = list.filter(v => (tab === 'All' || v.type === tab) && (!onlyUn || !v.sheets.length))
  const un = list.filter(v => !v.sheets.length).length
  const browser: Node[] = [{ label: 'Views (all)', children: types.map(t => ({ label: t === '3D View' ? '3D Views' : t + 's', children: list.filter(v => v.type === t).map(v => ({ label: v.name, on: v.name === open, tag: scanned && !v.sheets.length ? 'Not placed' : undefined })) })) }, { label: 'Sheets (all)' }]
  return (
    <Shell active="unplaced-views" version="2022" file="Project_MEP_Audit.rvt" view={`Floor Plan: ${open}`} onTool={() => setDialog(true)}
      propsTitle="Floor Plan" props={[['View Name', open], ['Sheet Number', list.find(v => v.name === open)?.sheets.join(', ') || '—']]}
      browser={browser} status={scanned ? `${un} of ${list.length} views are not on any sheet` : 'Run the audit from the BIMLABS tab'}
      dialog={dialog ? (
        <Dialog wide title="Unplaced Views — Read-Only Audit (Revit 2022)" onClose={() => setDialog(false)}>
          {!scanned ? (
            <>
              <div className="rv-checks"><label><input type="checkbox" defaultChecked />Floor Plans &amp; Sections</label><label><input type="checkbox" defaultChecked />Elevations &amp; 3D</label><label><input type="checkbox" defaultChecked />Drafting</label></div>
              <div className="rv-btns"><button className="rv-go" onClick={() => setScanned(true)}>Scan Unplaced Views</button></div>
              <p className="rv-note">Revit 2023 and later can filter views not on sheets in the Project Browser. This add-in brings that audit to Revit 2022.</p>
            </>
          ) : (
            <>
              <div className="rv-stats"><span>Total views <b>{list.length}</b></span><span className="warn">Unplaced <b>{un}</b></span><span className="ok">On sheets <b>{list.length - un}</b></span></div>
              <div className="rv-tabs2">{(['All', ...types] as const).map(t => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t} ({list.filter(v => t === 'All' || v.type === t).length})</button>)}</div>
              <label className="rv-inline"><input type="checkbox" checked={onlyUn} onChange={() => setOnlyUn(!onlyUn)} />Show unplaced only</label>
              <div className="rv-table"><table><thead><tr><th>View Type</th><th>View Name</th><th>On Sheets</th><th /></tr></thead>
                <tbody>{rows.map(v => <tr key={v.id} className={v.sheets.length ? '' : 'warn'}><td>{v.type}</td><td>{v.name}</td><td>{v.sheets.join(', ') || 'Not placed'}</td><td><button onClick={() => setOpen(v.name)}>Open</button></td></tr>)}</tbody></table></div>
            </>
          )}
        </Dialog>
      ) : <button className="rv-reopen" onClick={() => setDialog(true)}>Open Unplaced Views</button>}>
      <SheetBg name={open} />
    </Shell>
  )
}
