// BIM modelling & family creation page.
// To publish a family:
// 1. Put the file (.rfa, or a .zip of several) in public/families/ and a preview image
//    (PNG/JPG/WebP, about 1200x900) in public/families/img/
// 2. Add an entry to `families` below.
//    access: 'free'    -> visitors download it directly
//    access: 'request' -> visitors send you a request by email; the file is NOT put on the site.
//                         Share it yourself (email or a OneDrive link) once you approve.
// Visitors can always open the 3D/image preview. Locked ('request') families show a lock and a
// Request access button instead of Download.
// To show a model or render: put the image in public/img/renders/ and add it to `models`.
export type Family = {
  slug: string
  name: string
  category: 'Mechanical' | 'Plumbing' | 'Electrical' | 'Supports & hangers' | 'Fittings' | 'Architectural' | 'Annotation' | 'Generic'
  revit: string // e.g. '2024+'
  access: 'free' | 'request'
  file?: string // free families only: path under public/, e.g. 'families/BL_Clevis_Hanger.rfa'
  preview?: string // e.g. 'families/img/BL_Clevis_Hanger.webp' (still image)
  model?: string // optional 3D preview: 'families/3d/BL_Clevis_Hanger.glb' (export from Revit as FBX, convert to GLB)
  shape?: 'clevis' | 'trapeze' | 'elbow' | 'damper' // built-in 3D stand-in, used until a real preview is added
  size?: string // e.g. '420 KB'
  summary: string
  params?: string[] // key parameters users can change
}

export const families: Family[] = [
  { slug: 'clevis-hanger', name: 'Clevis Hanger', category: 'Supports & hangers', revit: '2023+', access: 'request', shape: 'clevis',
    summary: 'Pipe clevis hanger that sizes itself from the hosted pipe diameter, with rod length and insulation allowance.',
    params: ['Pipe Size', 'Rod Length', 'Insulation Thickness', 'Rod Diameter'] },
  { slug: 'trapeze-hanger', name: 'Trapeze Hanger', category: 'Supports & hangers', revit: '2023+', access: 'request', shape: 'trapeze',
    summary: 'Unistrut trapeze for multi-pipe and cable tray runs, with adjustable span, drop rods and channel type.',
    params: ['Span', 'Rod Length', 'Channel Type', 'Load Class'] },
  { slug: 'pipe-elbow', name: 'Pipe Elbow', category: 'Fittings', revit: '2023+', access: 'request', shape: 'elbow',
    summary: 'Long-radius pipe elbow driven by a type catalogue, with connectors set for routing preferences.',
    params: ['Nominal Diameter', 'Bend Radius', 'Angle', 'Type Catalogue'] },
  { slug: 'fire-damper', name: 'Fire Damper', category: 'Mechanical', revit: '2023+', access: 'request', shape: 'damper',
    summary: 'Rectangular fire damper with actuator, duct connectors, access clearance zone and maintenance data.',
    params: ['Width', 'Height', 'Fire Rating', 'Access Clearance'] }
]

export const familyAreas = [
  { name: 'Supports & hangers', note: 'Clevis, trapeze and riser supports driven by pipe and duct size' },
  { name: 'Fittings', note: 'Pipe and duct fittings with type catalogues' },
  { name: 'Mechanical', note: 'Equipment families with connectors and clearance zones' },
  { name: 'Annotation', note: 'Tags and symbols that read shared parameters' }
]

// Revit models and renders. `link` can point to a case study, e.g. '/work/ktu-cad-to-bim'.
export const models: { src: string; title: string; caption?: string; link?: string }[] = [
  { src: 'img/renders/residence-aerial.webp', title: 'Residence with solar roofs', caption: 'Street view render' },
  { src: 'img/renders/residence-terrace.webp', title: 'Residence with solar roofs', caption: 'Roof terrace and skylights' },
  { src: 'img/renders/residence-plan.webp', title: 'Residence with solar roofs', caption: 'Site plan view' },
  { src: 'img/renders/residence-interior.webp', title: 'Residence with solar roofs', caption: 'Living room under the sloped roof' },
  { src: 'img/renders/residence-revit-1.webp', title: 'Residence with solar roofs', caption: 'Revit model, carport and PV layout' },
  { src: 'img/renders/residence-revit-2.webp', title: 'Residence with solar roofs', caption: 'Revit model, courtyard and terrace' },
  { src: 'img/work/ktu-cad-to-bim.webp', title: 'KTU Translational Research Centre', caption: 'Architecture and structure in Revit, from 2D drawings', link: '/work/ktu-cad-to-bim' }
]
