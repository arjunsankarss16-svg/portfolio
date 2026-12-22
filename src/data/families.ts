// Revit family library. To publish a family:
// 1. Put the .rfa in public/families/ and a preview image (PNG/JPG/WebP, ~1200x900) in public/families/img/
// 2. Add an entry below. The page groups families by category and shows a download button.
export type Family = {
  slug: string
  name: string
  category: 'Mechanical' | 'Plumbing' | 'Electrical' | 'Supports & hangers' | 'Fittings' | 'Architectural' | 'Annotation' | 'Generic'
  revit: string // e.g. '2024+'
  file: string // path under public/, e.g. 'families/BL_Clevis_Hanger.rfa'
  preview?: string // e.g. 'families/img/BL_Clevis_Hanger.webp'
  size?: string // e.g. '420 KB'
  summary: string
  params?: string[] // key parameters users can change
}

export const families: Family[] = []

export const familyAreas = [
  { name: 'Supports & hangers', note: 'Clevis, trapeze and riser supports driven by pipe and duct size' },
  { name: 'Fittings', note: 'Pipe and duct fittings with type catalogues' },
  { name: 'Mechanical', note: 'Equipment families with connectors and clearance zones' },
  { name: 'Annotation', note: 'Tags and symbols that read shared parameters' }
]

// Revit modelling and rendering work. Add images to public/img/renders/ and list them here.
export const renders: { src: string; title: string; caption?: string }[] = []
