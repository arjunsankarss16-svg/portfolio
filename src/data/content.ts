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
  role: 'BIM Developer',
  focus: 'Automation · AI · Digital twins',
  location: 'Thiruvananthapuram, Kerala, India',
  email: 'arjunsankarss16@gmail.com',
  linkedin: 'https://www.linkedin.com/in/arjunsankarss',
  intro:
    'I build software for the built environment: Revit add-ins and Dynamo workflows that automate design production, and digital twins that connect BIM to live building data.'
}

export const companies = [
  {
    name: 'BIM Studio',
    url: 'https://www.bimstudio.net/',
    logo: 'img/logos/bimstudio.webp',
    role: 'BIM Developer, AI & Automation',
    since: '2026',
    body: 'Revit add-ins, Dynamo automation and AI-assisted workflows for international engineering clients.'
  },
  {
    name: 'BIMLABS Global',
    url: 'https://bimlabsglobal.com/',
    logo: 'img/logos/bimlabs.webp',
    role: 'Digital Twin Engineer & Technical Trainer',
    since: 'Aug 2026',
    body: 'Digital twin development, and training programmes in BIM automation for students and professionals.'
  }
]

export const services = [
  { n: '01', h: 'BIM automation', d: 'Custom Revit add-ins in C# and .NET, Dynamo graphs and model QA/QC tools that remove repetitive production work.', tags: ['Revit API', 'C# / .NET', 'Dynamo', 'WPF'] },
  { n: '02', h: 'AI for AEC', d: 'Machine learning and AI-assisted workflows, from fault prediction on building systems to faster family and content creation.', tags: ['Python', 'scikit-learn', 'XGBoost', 'LLM workflows'] },
  { n: '03', h: 'Digital twins', d: 'Web platforms that stream federated Revit models, link them to IoT data and turn asset information into maintenance decisions.', tags: ['Autodesk Platform Services', 'IoT', 'COBie', 'React · Node.js'] },
  { n: '04', h: 'Training', d: 'Corporate and academic programmes on BIM, Revit automation and digital twins, built from live project experience.', tags: ['Curriculum design', 'Workshops', 'Guest lectures'] }
]

export const stats = [
  { n: '3', l: 'Revit add-ins in production use' },
  { n: '3', l: 'Discipline models federated in one live twin' },
  { n: '2', l: 'ML models predicting HVAC faults' },
  { n: '3', l: 'University and college sessions in 2026' }
]

export const projects: Project[] = [
  {
    slug: 'ktu-digital-twin',
    title: 'KTU campus digital twin',
    kind: 'Digital twin · APS · IoT · ML',
    year: '2026',
    model: 'ktu',
    featured: true,
    summary:
      'A digital twin platform for predictive maintenance and resource allocation, built on the federated Revit models of the KTU Research Centre.',
    problem:
      'Facility teams maintain HVAC on fixed schedules or after failure, while the building model that could guide them goes unused after handover.',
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
      'Automates the placement of MEP hangers and supports along ducts, pipes and cable trays, following project spacing rules and family settings.',
    problem:
      'Coordinators were placing hundreds of hangers by hand on every level: slow, repetitive and error-prone.',
    built: [
      'Rule-based spacing along duct and cable tray runs, including bends and fittings',
      'Support for different MEP systems and hanger family configurations',
      'Iterated through version 2.7 with the client’s BIM coordination team'
    ],
    outcome: ['In production with an international MEP engineering client on a live arena project'],
    stack: ['C#', '.NET', 'Revit API', 'WPF']
  },
  {
    slug: 'sleeve-opening',
    title: 'Sleeve Opening',
    kind: 'Revit add-in · C# · Geometry',
    year: '2026',
    summary:
      'Detects where pipes and ducts penetrate walls and slabs and places correctly sized sleeves and openings at every crossing.',
    problem:
      'Service openings were checked and cut manually during coordination, and missed openings surfaced on site.',
    built: [
      'Geometry intersection of MEP elements against host walls and floors',
      'Sleeve sizing from element size plus clearance',
      'Batch placement with a review step before commit'
    ],
    outcome: ['Deployed in the same client workflow as Hanger Placer'],
    stack: ['C#', 'Revit API', 'Solid geometry']
  },
  {
    slug: 'view-purger',
    title: 'View Purger',
    kind: 'Revit add-in · C#',
    year: '2026',
    summary: 'Identifies views that are not placed on sheets and removes them in a single, reviewed pass.',
    problem: 'Large models accumulate hundreds of working views that never reach a sheet, slowing every open and sync.',
    built: ['Detection of views not placed on any sheet', 'Review list with keep and delete choices', 'Released internally in September 2026'],
    outcome: ['Lighter, cleaner models at every issue'],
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
      'Architectural and structural Revit models of the KTU Research Centre, developed from 2D drawings as the foundation for its digital twin.',
    problem: 'The building existed only as 2D drawings, with no asset data for operations.',
    built: [
      'Architectural and structural models from existing drawings',
      'Shared parameters and asset information on BIM elements for twin integration',
      'Basic MEP modelling for selected areas'
    ],
    outcome: ['Base model of the campus digital twin'],
    stack: ['Revit', 'AutoCAD', 'Shared parameters']
  },
  {
    slug: 'kiifb-road-corridor',
    title: 'Road corridor design',
    kind: 'Infrastructure · Civil 3D',
    year: '2025',
    summary: 'Road alignments, corridors and pavement design for public infrastructure, during an internship at the Kerala Infrastructure Investment Fund Board (KIIFB).',
    problem: 'Public road projects need alignments, quantities and pavement design that meet IRC standards.',
    built: [
      'Alignments, corridors and cross-sections in Autodesk Civil 3D',
      'Flexible pavement design in IITPAVE to IRC:37',
      'Survey data from Total Station and DGPS',
      'BOQ and technical documentation to IRC standards'
    ],
    outcome: ['Design deliverables to IRC standards, plus site exposure on pile foundations'],
    stack: ['Civil 3D', 'IITPAVE', 'Total Station', 'DGPS']
  }
]

export const timeline = [
  { when: '2026 – now', what: 'BIM Developer, AI & Automation', where: 'BIM Studio', url: 'https://www.bimstudio.net/', now: true },
  { when: 'Aug 2026 – now', what: 'Digital Twin Engineer & Technical Trainer', where: 'BIMLABS Global', url: 'https://bimlabsglobal.com/', now: true },
  { when: 'Jun – Jul 2025', what: 'Engineering Intern, Infrastructure Design', where: 'Kerala Infrastructure Investment Fund Board (KIIFB)', url: 'https://kiifb.org/' },
  { when: '2024 – 2026', what: 'M.Tech, Infrastructure Engineering & Management', where: 'APJ Abdul Kalam Technological University' },
  { when: '2019 – 2023', what: 'B.Tech, Civil Engineering', where: 'APJ Abdul Kalam Technological University' }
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

export const learning = [
  'Digital Twinning of Underground Utilities, NIT Warangal with TU Delft and University of Twente, Feb 2026',
  'BIM ISO 19650 Pro: CDE and information management',
  'Getting Started in Autodesk Build, Autodesk',
  'Member, ASCE India Section and Architectural Engineering Institute (AEI)'
]

export const skills = [
  { h: 'Develop', items: ['C# / .NET', 'Revit API', 'Dynamo', 'Python', 'React', 'Node.js'] },
  { h: 'AI', items: ['scikit-learn', 'XGBoost', 'Anomaly detection', 'AI-assisted modelling'] },
  { h: 'Model', items: ['Revit', 'Navisworks', 'Civil 3D', 'IFC / openBIM', 'COBie'] },
  { h: 'Twin', items: ['APS Viewer', 'Model Derivative', 'Autodesk Tandem', 'IoT sensors', 'ML fault detection'] },
  { h: 'Deliver', items: ['ISO 19650', 'BIM coordination', 'QA/QC', 'Training'] }
]

export const toolkit = [
  { k: 'Rvt', n: 'Revit' }, { k: 'API', n: 'Revit API' }, { k: 'Dyn', n: 'Dynamo' }, { k: 'C#', n: 'C# / .NET' },
  { k: 'APS', n: 'Autodesk Platform Services' }, { k: 'Py', n: 'Python' }, { k: 'ML', n: 'Machine learning' }, { k: 'Nwd', n: 'Navisworks' },
  { k: 'C3D', n: 'Civil 3D' }, { k: 'IFC', n: 'IFC / openBIM' }, { k: 'React', n: 'React' }, { k: 'Node', n: 'Node.js' }
]
