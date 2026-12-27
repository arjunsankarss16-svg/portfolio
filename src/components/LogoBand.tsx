import ToolLogo from './ToolLogo'

const tools = ['Revit', 'Dynamo', 'C# / .NET', 'Autodesk Platform Services', 'Navisworks', 'Python', 'scikit-learn', 'IFC / openBIM', 'Autodesk Tandem', 'React', 'Node.js']

// The tools, by their real marks, in one quiet band under the hero.
export default function LogoBand() {
  return (
    <section className="lb" aria-label="Tools I work in">
      <ul className="wrap lb-row">
        {tools.map(t => <li key={t}><ToolLogo name={t} /><span>{t === 'Autodesk Platform Services' ? 'Platform Services' : t}</span></li>)}
      </ul>
    </section>
  )
}
