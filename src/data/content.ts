export type Project = {
  slug: string
  title: string
  kind: string
  year: string
  model?: 'ktu'
  layers?: string[]
  demo?: 'hanger'
  summary: string
  problem: string
  built: string[]
  outcome: string[]
  stack: string[]
  link?: { label: string; href: string }
  featured?: boolean
}

export const profile = {
  name: 'Arjun Sankar SS',
  role: 'Digital Twin Application Engineer',
  company: 'BIMLABS Global',
  location: 'Kerala, India',
  email: 'arjunsankarss16@gmail.com',
  linkedin: 'https://www.linkedin.com/in/arjunsankarss',
  intro:
    'I turn BIM models into live, predictive digital twins, and I write the Revit tools that take hours of repetitive modelling off engineers’ desks.'
}

export const stats = [
  { n: '3', l: 'Revit add-ins in production use' },
  { n: '8.85', l: 'M.Tech CGPA, Infrastructure Engineering' },
  { n: '2', l: 'ML models predicting HVAC faults' },
  { n: '1st', l: 'AutoCAD design competition, CET' }
]

export const projects: Project[] = [
  {
    slug: 'ktu-digital-twin',
    title: 'KTU campus digital twin',
    kind: 'M.Tech thesis · APS · IoT · ML',
    year: '2026',
    model: 'ktu',
    featured: true,
    summary:
      'A digital twin framework for predictive maintenance and multi-resource allocation, built on the KTU Research Centre’s Revit model.',
    problem:
      'Facility teams maintain HVAC on fixed schedules or after failure. The building model that could guide them sits unused after handover.',
    built: [
      'Architecture, structure and MEP Revit models streamed together to the web with Autodesk Platform Services',
      'Live IoT sensor feeds for chillers, AHUs and zones, linked to model elements',
      'Isolation Forest anomaly detection and XGBoost fault-severity regression',
      'Web dashboard with asset health, maintenance schedule, resource allocation and COBie export'
    ],
    outcome: [
      'Condition-based maintenance in place of calendar-based checks',
      'One view where an engineer clicks an asset and sees its health, fault type and urgency'
    ],
    stack: ['APS Viewer', 'Model Derivative', 'Node.js', 'Python', 'scikit-learn', 'XGBoost', 'COBie'],
    link: { label: 'Open the live dashboard', href: 'https://ktu-digital-twin-dashboard.onrender.com/' }
  },
  {
    slug: 'hanger-placer',
    title: 'Hanger Placer',
    kind: 'Revit add-in · C# · Revit API',
    year: '2026',
    demo: 'hanger',
    featured: true,
    summary:
      'Places MEP hangers and supports along ducts and cable trays automatically, following spacing rules and family settings.',
    problem:
      'Coordinators placed hundreds of hangers one at a time on every level, a slow job that is easy to get wrong.',
    built: [
      'Rule-based spacing along duct and cable tray runs, including bends and fittings',
      'Support for different MEP systems and hanger family configurations',
      'Iterated to version 2.6 with direct feedback from the client’s BIM coordinator'
    ],
    outcome: ['Delivered to an MEP engineering client and used on a live arena project'],
    stack: ['C#', '.NET', 'Revit API', 'WPF']
  },
  {
    slug: 'sleeve-opening',
    title: 'Sleeve Opening',
    kind: 'Revit add-in · C# · Geometry',
    year: '2026',
    summary:
      'Finds where pipes and ducts cross walls and slabs, then creates correctly sized sleeves and openings at every crossing.',
    problem:
      'Openings for services were checked and cut by hand during coordination, and missed ones surfaced on site.',
    built: [
      'Geometry intersection of MEP elements against host walls and floors',
      'Sleeve sizing from element size plus clearance',
      'Batch placement with a review step before commit'
    ],
    outcome: ['Built for the same client workflow as Hanger Placer'],
    stack: ['C#', 'Revit API', 'Solid geometry']
  },
  {
    slug: 'view-purger',
    title: 'View Purger',
    kind: 'Revit add-in · C#',
    year: '2026',
    summary: 'Finds unplaced views in a Revit model and cleans them out in one pass.',
    problem: 'Heavy models collect hundreds of working views that never reach a sheet, slowing every open and sync.',
    built: ['Detection of views not placed on any sheet', 'Review list with keep and delete choices', 'Released at BIMLABS in September 2026'],
    outcome: ['Lighter, tidier models before issue'],
    stack: ['C#', 'Revit API']
  },
  {
    slug: 'ktu-cad-to-bim',
    title: 'KTU Research Centre, CAD to BIM',
    kind: 'BIM modelling · Revit',
    year: '2025',
    model: 'ktu',
    layers: ['arch', 'struct'],
    summary:
      'Converted the 2D AutoCAD drawings of the KTU Research Centre into architectural and structural Revit models, ready for a digital twin.',
    problem: 'The building existed only as 2D drawings, with no asset data for operations.',
    built: [
      'Architectural and structural models from existing drawings',
      'Shared parameters and asset information on BIM elements for twin integration',
      'Basic MEP modelling for selected areas'
    ],
    outcome: ['Became the base model of the campus digital twin'],
    stack: ['Revit', 'AutoCAD', 'Shared parameters']
  },
  {
    slug: 'kiifb-road-corridor',
    title: 'Road corridor design, KIIFB',
    kind: 'Infrastructure · Civil 3D',
    year: '2025',
    summary: 'Road corridors, cross-sections and pavement design during an internship at the Kerala Infrastructure Investment Fund Board.',
    problem: 'Public road projects need alignments, quantities and pavement design that meet IRC standards.',
    built: [
      'Alignments, corridors and cross-sections in Autodesk Civil 3D',
      'Flexible pavement design in IITPAVE to IRC:37',
      'Survey data from Total Station and DGPS',
      'BOQ and technical documentation to IRC standards'
    ],
    outcome: ['Site exposure to piling at District Hospital, Kollam'],
    stack: ['Civil 3D', 'IITPAVE', 'Total Station', 'DGPS']
  },
  {
    slug: 'soil-stabilization',
    title: 'Soil stabilisation with lime and geogrid',
    kind: 'B.Tech research · PLAXIS 3D',
    year: '2023',
    summary: 'Lab tests and finite element modelling of expansive clay stabilised with lime and geogrid.',
    problem: 'Expansive clay gives weak subgrades. How much does lime and geogrid placement help?',
    built: ['CBR tests at 2 to 10% lime and varied geogrid positions', 'PLAXIS 3D finite element validation'],
    outcome: [
      'CBR rose from 8.14% to 34.37%',
      'Load-bearing capacity rose from 245 kN to 464 kN',
      'Geogrid cut maximum soil displacement by 98.5% in the model'
    ],
    stack: ['PLAXIS 3D', 'CBR testing']
  }
]

export const timeline = [
  { when: 'Aug 2026 – now', what: 'Digital Twin Application Engineer', where: 'BIMLABS Global, Thiruvananthapuram', now: true },
  { when: 'Jun – Jul 2025', what: 'Engineer Intern, Infrastructure Design', where: 'KIIFB, Thiruvananthapuram' },
  { when: '2024 – 2026', what: 'M.Tech, Infrastructure Engineering & Management', where: 'APJ Abdul Kalam Technological University · CGPA 8.85' },
  { when: '2019 – 2023', what: 'B.Tech, Civil Engineering', where: 'APJ Abdul Kalam Technological University · CGPA 8.87' }
]

export type Talk = { slug: string; when: string; what: string; where: string; role: string; photos: { src: string; alt: string; w: number; h: number }[] }

const ph = (src: string, alt: string, w: number, h: number) => ({ src: `img/talks/${src}.webp`, alt, w, h })

export const talks: Talk[] = [
  {
    slug: 'nitc', when: 'Sep 2026', where: 'NIT Calicut',
    what: 'Autodesk products and careers for application developers',
    role: 'Speaker, with the Civil Engineering Student Association, ICI and BIS student chapters',
    photos: [
      ph('nitc2', 'Arjun speaking on stage at NIT Calicut', 1280, 960),
      ph('nitc1', 'Arjun at the podium at NIT Calicut', 1280, 720),
      ph('nitc3', 'Students in the hall at NIT Calicut', 1280, 960),
      ph('nitc4', 'Arjun receiving a memento at NIT Calicut', 1280, 829)
    ]
  },
  {
    slug: 'vidya', when: 'Sep 2026', where: 'Vidya Academy of Science & Technology, Kilimanoor',
    what: 'Building your career in Building Information Modeling',
    role: 'Placement orientation session',
    photos: [
      ph('vidya3', 'Arjun presenting a BIM careers session', 800, 1066),
      ph('vidya2', 'Arjun talking with students in a classroom', 800, 1063)
    ]
  },
  {
    slug: 'mace', when: '2026', where: 'Mar Athanasius College of Engineering, Kothamangalam',
    what: 'From blueprints to brains: how AI is changing construction',
    role: 'Guest session',
    photos: [
      ph('mace1', 'Arjun at the podium in front of a slide on AI in construction', 1050, 1400),
      ph('mace3', 'Seminar hall during the AI in construction session', 1280, 960)
    ]
  },
  {
    slug: 'nitw', when: 'Feb 2026', where: 'NIT Warangal, with TU Delft and University of Twente',
    what: 'Digital twinning of underground utilities',
    role: 'Workshop participant, presented a prescriptive digital twin roadmap',
    photos: [
      ph('nitw2', 'Arjun presenting a digital twin roadmap', 1280, 720),
      ph('nitw1', 'Arjun receiving a workshop certificate', 1280, 853),
      ph('nitw3', 'Workshop group photo at NIT Warangal', 1280, 853)
    ]
  }
]

export const employers = [
  { name: 'BIMLABS Global', logo: 'img/logos/bimlabs.webp', role: 'Digital twin application engineer, training' },
  { name: 'BIM Studio', logo: 'img/logos/bimstudio.webp', role: 'Project automation' }
]

export const learning = [
  'Digital Twinning of Underground Utilities, NIT Warangal with TU Delft and University of Twente, Feb 2026',
  'BIM ISO 19650 Pro: CDE and information management',
  'Getting Started in Autodesk Build, Autodesk',
  'Member, ASCE India Section and Architectural Engineering Institute'
]

export const skills = [
  { h: 'Develop', items: ['C# / .NET', 'Revit API', 'Dynamo', 'Python', 'React', 'Node.js'] },
  { h: 'Model', items: ['Revit', 'Civil 3D', 'AutoCAD', 'OpenRoads', 'IFC / Open BIM', 'COBie'] },
  { h: 'Twin', items: ['APS Viewer', 'Model Derivative', 'Autodesk Tandem', 'IoT sensors', 'ML fault detection'] },
  { h: 'Deliver', items: ['ISO 19650', 'BIM coordination', 'BOQ & estimation', 'Training'] }
]
