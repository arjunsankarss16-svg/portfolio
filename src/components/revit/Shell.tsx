import { Fragment, type ReactNode } from 'react'

// A Revit 2024-style application window used by every add-in demo.
// Purely visual chrome: the demo supplies the view, the add-in dialog and the palettes' content.

export type Tool = { id: string; label: string; icon: string; group: string }
export const tools: Tool[] = [
  { id: 'hanger-placer', label: 'Hanger\nManager', icon: '⊓', group: 'MEP' },
  { id: 'sleeve-opening', label: 'Wall\nOpenings', icon: '▭', group: 'MEP' },
  { id: 'airflow-arrows', label: 'Airflow\nArrows', icon: '➜', group: 'MEP' },
  { id: 'tag-align', label: 'Tag\nAlign', icon: '⌗', group: 'Annotation' },
  { id: 'smart-annotate', label: 'Smart\nAnnotate', icon: '✎', group: 'Annotation' },
  { id: 'view-purger', label: 'View\nPurger', icon: '⌫', group: 'Model audit' },
  { id: 'unplaced-views', label: 'Unplaced\nViews', icon: '▤', group: 'Model audit' },
  { id: 'unplaced-legends', label: 'Unplaced\nLegends', icon: '☰', group: 'Model audit' }
]
const tabs = ['File', 'Architecture', 'Structure', 'Systems', 'Insert', 'Annotate', 'Analyze', 'Manage', 'Add-Ins', 'BIMLABS']

export type Row = [string, string]
export type Node = { label: string; on?: boolean; dim?: boolean; tag?: string; children?: Node[] }

function Tree({ nodes }: { nodes: Node[] }) {
  return (
    <ul>
      {nodes.map((n, i) => (
        <li key={`${n.label}${i}`} className={`${n.on ? 'on' : ''} ${n.dim ? 'dim' : ''}`}>
          <span>{n.label}{n.tag && <em className={`rv-tag ${n.tag.split(' ')[0].toLowerCase()}`}>{n.tag}</em>}</span>
          {n.children && <Tree nodes={n.children} />}
        </li>
      ))}
    </ul>
  )
}

export default function Shell({ active, file, view, version = '2024', onTool, props, propsTitle, browser, status, scale, children, dialog }: {
  active: string; file: string; view: string; version?: string; onTool?: () => void
  props?: Row[]; propsTitle?: string; browser: Node[]; status: string; scale?: string
  children: ReactNode; dialog?: ReactNode
}) {
  const groups = ['MEP', 'Annotation', 'Model audit']
  return (
    <div className="rv" aria-label="Interactive add-in demo in a Revit-style window">
      <div className="rv-title">
        <i className="rv-logo">R</i>
        <span>Autodesk Revit {version} - {file} - {view}</span>
        <span className="rv-win"><i>–</i><i>▢</i><i>×</i></span>
      </div>
      <div className="rv-tabs">{tabs.map(t => <span key={t} className={t === 'BIMLABS' ? 'on' : t === 'File' ? 'file' : ''}>{t}</span>)}</div>
      <div className="rv-ribbon">
        <div className="rv-panel">
          <button className="rv-big"><b>⇱</b>Modify</button>
          <small>Select</small>
        </div>
        {groups.map(g => (
          <div key={g} className={`rv-panel ${tools.find(t => t.id === active)?.group === g ? '' : 'hide-s'}`}>
            {tools.filter(t => t.group === g).map(t => (
              <button key={t.id} className={`rv-big ${t.id === active ? 'on' : 'dim'}`} onClick={t.id === active ? onTool : undefined} tabIndex={t.id === active ? 0 : -1}>
                <b className="rv-ico">{t.icon}</b>{t.label.split('\n').map((l, i) => <span key={i}>{l}</span>)}
              </button>
            ))}
            <small>BIMLABS · {g}</small>
          </div>
        ))}
      </div>
      <div className="rv-body">
        <aside className="rv-side">
          <div className="rv-pal">
            <h4>Properties</h4>
            {props ? (
              <>
                <p className="rv-fam">{propsTitle}</p>
                <dl>{props.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl>
              </>
            ) : <p className="rv-fam">{propsTitle ?? 'No selection'}</p>}
          </div>
          <div className="rv-pal grow">
            <h4>Project Browser - {file.replace('.rvt', '')}</h4>
            <div className="rv-tree"><Tree nodes={browser} /></div>
          </div>
        </aside>
        <div className="rv-view">
          {children}
          {dialog}
        </div>
      </div>
      <div className="rv-status">
        <span>{status}</span>
        <span className="hide-s">{scale ?? '1 : 100'} · Medium · {view.startsWith('3D') ? 'Shaded' : 'Hidden Line'}</span>
      </div>
    </div>
  )
}

export function Dialog({ title, onClose, children, wide, right }: { title: string; onClose?: () => void; children: ReactNode; wide?: boolean; right?: boolean }) {
  return (
    <div className={`rv-dlg ${wide ? 'wide' : ''} ${right ? 'right' : ''}`} role="dialog" aria-label={title}>
      <div className="rv-dlg-t"><i className="rv-logo sm">R</i>{title}{onClose && <button onClick={onClose} aria-label="Close dialog">×</button>}</div>
      <div className="rv-dlg-b">{children}</div>
    </div>
  )
}
