import { siAutodesk, siAutodeskrevit, siDotnet, siNodedotjs, siPython, siReact, siScikitlearn, siThreedotjs } from 'simple-icons'

// Real product marks (Simple Icons, CC0) for the tools Arjun works in. Tools
// without a published mark get a quiet monogram in the same circle size.
type Mark = { path: string; hex: string }
const marks: Record<string, Mark> = {
  'Revit': siAutodeskrevit, 'Revit API': siAutodeskrevit,
  'Dynamo': siAutodesk, 'Navisworks': siAutodesk, 'Civil 3D': siAutodesk, 'Autodesk Platform Services': siAutodesk,
  'APS Viewer': siAutodesk, 'Model Derivative': siAutodesk, 'Autodesk Tandem': siAutodesk,
  'C# / .NET': siDotnet, 'Python': siPython, 'React': siReact, 'Node.js': siNodedotjs,
  'scikit-learn': siScikitlearn, 'Machine learning': siScikitlearn, 'Three.js': siThreedotjs
}
const mono: Record<string, string> = { 'IFC / openBIM': 'IFC', 'XGBoost': 'XG', 'COBie': 'CB', 'IoT sensors': 'IoT', 'ISO 19650': 'ISO' }

export const hasLogo = (name: string) => name in marks || name in mono

export default function ToolLogo({ name, size = 28 }: { name: string; size?: number }) {
  const m = marks[name]
  if (m) return (
    <svg className="tl" viewBox="0 0 24 24" width={size} height={size} role="img" aria-label={name} style={{ ['--brand' as string]: `#${m.hex === '000000' ? '10213f' : m.hex}` }}>
      <path d={m.path} />
    </svg>
  )
  if (mono[name]) return <span className="tl tl-mono" style={{ width: size, height: size, fontSize: size * 0.36 }} aria-label={name}>{mono[name]}</span>
  return null
}
