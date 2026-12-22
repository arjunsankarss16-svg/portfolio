// BIM modelling & family creation page.
// To publish a family:
// 1. Put the file (.rfa, or a .zip of several) in public/families/ and a preview image
//    (PNG/JPG/WebP, about 1200x900) in public/families/img/
// 2. Add an entry to `families` below.
//    access: 'free'    -> visitors download it directly
//    access: 'request' -> visitors send you a request by email; the file is NOT put on the site.
//                         Share it yourself (email or a OneDrive link) once you approve.
// To show a model or render: put the image in public/img/renders/ and add it to `models`.
export type Family = {
  slug: string
  name: string
  category: 'Mechanical' | 'Plumbing' | 'Electrical' | 'Supports & hangers' | 'Fittings' | 'Architectural' | 'Annotation' | 'Generic'
  revit: string // e.g. '2024+'
  access: 'free' | 'request'
  file?: string // free families only: path under public/, e.g. 'families/BL_Clevis_Hanger.rfa'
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

// Revit models and renders. `link` can point to a case study, e.g. '/work/ktu-cad-to-bim'.
export const models: { src: string; title: string; caption?: string; link?: string }[] = [
  { src: 'img/work/ktu-cad-to-bim.webp', title: 'KTU Translational Research Centre', caption: 'Architecture and structure in Revit, from 2D drawings', link: '/work/ktu-cad-to-bim' }
]
