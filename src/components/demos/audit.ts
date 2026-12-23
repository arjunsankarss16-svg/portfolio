// Sample project content for the model-audit demos.
export type VType = 'Floor Plan' | 'Ceiling Plan' | 'Section' | 'Elevation' | '3D View' | 'Drafting' | 'Rendering' | 'Walkthrough' | 'Schedule'
export type View = { id: string; type: VType; name: string; sheets: string[]; dependent?: boolean }
export const views: View[] = [
  { id: 'v1', type: 'Floor Plan', name: 'Level 01 - GA', sheets: ['M-101'] },
  { id: 'v2', type: 'Floor Plan', name: 'Level 02 - GA', sheets: ['M-102'] },
  { id: 'v3', type: 'Floor Plan', name: 'Level 02 - Working', sheets: [] },
  { id: 'v4', type: 'Floor Plan', name: 'Level 03 - Temp', sheets: [] },
  { id: 'v5', type: 'Floor Plan', name: 'Level 01 - GA - Zone A', sheets: [], dependent: true },
  { id: 'v6', type: 'Ceiling Plan', name: 'Level 01 - RCP', sheets: ['M-201'] },
  { id: 'v7', type: 'Ceiling Plan', name: 'Level 02 - RCP copy', sheets: [] },
  { id: 'v8', type: 'Section', name: 'Section 3', sheets: ['M-301'] },
  { id: 'v9', type: 'Section', name: 'Section 14 (old)', sheets: [] },
  { id: 'v10', type: 'Section', name: 'Riser check', sheets: [] },
  { id: 'v11', type: 'Elevation', name: 'North', sheets: ['A-201'] },
  { id: 'v12', type: 'Elevation', name: 'North (temp)', sheets: [] },
  { id: 'v13', type: '3D View', name: '{3D - Coordination}', sheets: [] },
  { id: 'v14', type: '3D View', name: 'Plant room 3D', sheets: ['M-501'] },
  { id: 'v15', type: 'Drafting', name: 'Detail 12 draft', sheets: [] },
  { id: 'v16', type: 'Drafting', name: 'Typical hanger detail', sheets: ['M-601', 'M-602'] },
  { id: 'v17', type: 'Rendering', name: 'Atrium render v2', sheets: [] },
  { id: 'v18', type: 'Walkthrough', name: 'Walkthrough - Lobby', sheets: [] },
  { id: 'v19', type: 'Schedule', name: 'Duct Schedule - Draft', sheets: [] },
  { id: 'v20', type: 'Schedule', name: 'Equipment Schedule', sheets: ['M-701'] }
]
export type Legend = { id: string; name: string; count: number; sheets: string[] }
export const legends: Legend[] = [
  { id: 'l1', name: 'Door types (old)', count: 18, sheets: [] },
  { id: 'l2', name: 'Fire rating legend', count: 32, sheets: ['A-001', 'A-002', 'A-003'] },
  { id: 'l3', name: 'Wall partition types', count: 24, sheets: ['A-101', 'A-102'] },
  { id: 'l4', name: 'Window schedule legend', count: 12, sheets: [] },
  { id: 'l5', name: 'Finish schedule legend', count: 15, sheets: [] },
  { id: 'l6', name: 'Ceiling details legend', count: 28, sheets: ['A-103'] },
  { id: 'l7', name: 'MEP equipment symbols', count: 45, sheets: ['M-001'] },
  { id: 'l8', name: 'Structural general notes', count: 10, sheets: [] },
  { id: 'l9', name: 'Pipe service colours', count: 22, sheets: ['M-001', 'P-001'] }
]
