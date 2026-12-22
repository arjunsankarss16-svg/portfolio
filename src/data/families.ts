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
  code?: string // file name shown on the card, e.g. 'BIMLABS_HGR_Pipe_Suspended_Clevis'
  shape?: 'clevis' | 'trapeze' | 'elbow' | 'damper' | 'wall' | 'floor' | 'ring' | 'riser' // built-in 3D stand-in, used until a real preview is added
  size?: string // e.g. '420 KB'
  summary: string
  params?: string[] // key parameters users can change
}

// BIMLABS hanger library (Arjun's own families). Locked: preview only, file shared on request.
export const families: Family[] = [
  { slug: 'pipe-clevis', name: 'Pipe Clevis Hanger', code: 'BIMLABS_HGR_Pipe_Suspended_Clevis', category: 'Supports & hangers', revit: '2024', access: 'request', shape: 'clevis',
    summary: 'Suspended clevis hanger that sizes itself from the hosted pipe, with rod drop to structure.', params: ['Pipe Size', 'Rod Length', 'Rod Diameter'] },
  { slug: 'pipe-ring', name: 'Pipe Ring Hanger', code: 'BIMLABS_HGR_Pipe_Suspended_Ring', category: 'Supports & hangers', revit: '2024', access: 'request', shape: 'ring',
    summary: 'Ring hanger for light pipework on threaded rod.', params: ['Pipe Size', 'Rod Length'] },
  { slug: 'pipe-round-clamp', name: 'Pipe Round Clamp', code: 'BIMLABS_HGR_Pipe_Suspended_RoundClamp', category: 'Supports & hangers', revit: '2024', access: 'request', shape: 'ring',
    summary: 'Suspended round clamp with allowance for insulated pipe.', params: ['Pipe Size', 'Insulation Thickness', 'Rod Length'] },
  { slug: 'pipe-rack', name: 'Multi-pipe Rack', code: 'BIMLABS_HGR_Pipe_Suspended_Rack_MultiPipe', category: 'Supports & hangers', revit: '2024', access: 'request', shape: 'trapeze',
    summary: 'Suspended rack carrying parallel pipes on one channel.', params: ['Span', 'Pipe Count', 'Rod Length'] },
  { slug: 'pipe-riser', name: 'Riser Wall Clamp', code: 'BIMLABS_HGR_Pipe_Riser_WallClamp', category: 'Supports & hangers', revit: '2024', access: 'request', shape: 'riser',
    summary: 'Wall-fixed clamp for vertical risers, with stand-off from the wall face.', params: ['Pipe Size', 'Wall Offset'] },
  { slug: 'duct-trapeze', name: 'Duct Trapeze', code: 'BIMLABS_HGR_Duct_Suspended_Trapeze_01', category: 'Supports & hangers', revit: '2024', access: 'request', shape: 'trapeze',
    summary: 'Rectangular duct trapeze with drop rods and channel sized to the duct width.', params: ['Duct Width', 'Rod Length', 'Channel Type'] },
  { slug: 'duct-round-clamp', name: 'Round Duct Clamp', code: 'BIMLABS_HGR_Duct_Suspended_RoundClamp', category: 'Supports & hangers', revit: '2024', access: 'request', shape: 'ring',
    summary: 'Suspended band clamp for spiral and round ductwork.', params: ['Duct Diameter', 'Rod Length'] },
  { slug: 'duct-wall-bracket', name: 'Duct Wall Bracket', code: 'BIMLABS_HGR_Duct_Wall_Bracket_Rect_01', category: 'Supports & hangers', revit: '2024', access: 'request', shape: 'wall',
    summary: 'Cantilever wall bracket for rectangular duct, with brace and fixing plate.', params: ['Duct Width', 'Bracket Length', 'Wall Offset'] },
  { slug: 'tray-trapeze', name: 'Cable Tray Trapeze', code: 'BIMLABS_HGR_CableTray_Suspended_Trapeze_01', category: 'Supports & hangers', revit: '2024', access: 'request', shape: 'trapeze',
    summary: 'Suspended trapeze for cable tray runs, sized from tray width.', params: ['Tray Width', 'Rod Length', 'Channel Type'] },
  { slug: 'tray-floor-frame', name: 'Cable Tray Floor Frame', code: 'BIMLABS_HGR_CableTray_FloorBase_Frame_01', category: 'Supports & hangers', revit: '2024', access: 'request', shape: 'floor',
    summary: 'Floor-mounted frame that holds cable tray at a set height.', params: ['Tray Width', 'Frame Height'] }
]

export const familyAreas = [
  { name: 'Supports & hangers', note: 'Clevis, trapeze and riser supports driven by pipe and duct size' },
  { name: 'Fittings', note: 'Pipe and duct fittings with type catalogues' },
  { name: 'Mechanical', note: 'Equipment families with connectors and clearance zones' },
  { name: 'Annotation', note: 'Tags and symbols that read shared parameters' }
]

// Revit models and renders, one entry per project. `cover` is the front image; all `images` open in the viewer.
// `link` (optional) points to a case study, e.g. '/work/ktu-cad-to-bim'.
export type ModelProject = { slug: string; title: string; caption: string; about?: string; cover: string; images: { src: string; caption: string }[]; viewer?: string; link?: string }
export const models: ModelProject[] = [
  {
    slug: 'residence', title: 'Residence with solar roofs', caption: 'Revit model, renders and site plan',
    about: 'A single-storey residence with split mono-pitch roofs, rooftop solar arrays, skylights and a roof terrace. Modelled in Revit from concept to coordinated model, then rendered for exterior, interior and site views.', cover: 'img/renders/residence-aerial.webp',
    images: [
      { src: 'img/renders/residence-aerial.webp', caption: 'Street view render' },
      { src: 'img/renders/residence-terrace.webp', caption: 'Roof terrace and skylights' },
      { src: 'img/renders/residence-plan.webp', caption: 'Site plan view' },
      { src: 'img/renders/residence-interior.webp', caption: 'Living room under the sloped roof' },
      { src: 'img/renders/residence-revit-1.webp', caption: 'Revit model, carport and PV layout' },
      { src: 'img/renders/residence-revit-2.webp', caption: 'Revit model, courtyard and terrace' }
    ]
  },
  {
    slug: 'ktu-trc', title: 'KTU Translational Research Centre', caption: 'Architecture and structure in Revit, from 2D drawings', cover: 'img/renders/ktu-trc.webp',
    about: 'The proposed Translational Research Centre at APJ Abdul Kalam Technological University, Kerala. Architecture and structure modelled in Revit from 2D drawings, then federated and streamed as the base of the campus digital twin.',
    images: [{ src: 'img/renders/ktu-trc-dusk.webp', caption: 'Evening render' }], viewer: 'ktu', link: '/work/ktu-cad-to-bim'
  }
]
