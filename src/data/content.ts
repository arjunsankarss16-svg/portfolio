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
  cover?: string
  version?: string
  featured?: boolean
}

export const profile = {
  name: 'Arjun Sankar SS',
  role: 'BIM Developer',
  focus: 'Automation · AI · Digital twins',
  location: 'Thiruvananthapuram, Kerala, India',
  email: 'arjunsankarss16@gmail.com',
  linkedin: 'https://www.linkedin.com/in/arjunsankarss',
  // Add full profile URLs to show these icons in the footer and contact page.
  instagram: '',
  facebook: '',
  intro:
    'I build software for the built environment: Revit add-ins and Dynamo workflows that automate design production, and digital twins that connect BIM to live building data.'
}

export const companies = [
  {
    name: 'BIM Studio',
    url: 'https://www.bimstudio.net/',
    logo: 'img/logos/bimstudio-dark.webp',
    role: 'BIM Developer, AI & Automation',
    since: '2026',
    body: 'Revit add-ins, Dynamo automation and AI-assisted workflows for international engineering clients.'
  },
  {
    name: 'BIMLABS Global',
    url: 'https://bimlabsglobal.com/',
    logo: 'img/logos/bimlabs-dark.webp',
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
    title: 'Hanger Manager',
    kind: 'Revit add-in · MEP supports',
    year: '2026',
    version: '2.7.1',
    demo: 'hanger',
    featured: true,
    summary:
      'Places and sizes every support along pipe, duct, cable tray and conduit runs automatically, following the project’s spacing rules.',
    problem:
      'Supports were placed one by one: spacing by size, rod lengths to the slab above, brackets turned to walls. Repetitive work that is easy to get wrong.',
    built: [
      'Pipes, round and rectangular ducts, cable trays and conduits on horizontal, sloped and vertical runs',
      'Suspended, floor, wall and riser supports, including multi-pipe racks of up to six pipes',
      'Analyze previews every support; Apply places them fitted to the structure, walls and floor',
      'Re-running updates the same supports instead of duplicating them'
    ],
    outcome: ['Delivered to an international MEP engineering client and in use on a live arena project', 'Supports Revit 2024 to 2027'],
    stack: ['C#', '.NET', 'Revit API', 'WPF']
  },
  {
    slug: 'sleeve-opening',
    title: 'Wall Openings',
    kind: 'Revit add-in · MEP coordination',
    year: '2026',
    version: '1.7.3',
    summary:
      'Places correctly sized openings and sleeves wherever pipes, ducts, cable trays and conduits cross walls and floors, and keeps them up to date.',
    problem:
      'Openings were placed by hand: slow, easy to miss, and out of date as soon as services moved.',
    built: [
      'Works from the MEP model (places sleeves) or the architecture model (cuts walls at linked services or sleeves)',
      'Pick walls or floors, set clearance and opening family, preview, then place',
      'Every opening carries an ID, status and service details, with a report saved for Excel',
      'Re-runs move or resize openings to follow changed services and keep manual edits'
    ],
    outcome: ['Delivered to the same MEP engineering client as Hanger Manager', 'Supports Revit 2024 to 2027'],
    stack: ['C#', 'Revit API', 'Solid geometry', 'Linked models']
  },
  {
    slug: 'airflow-arrows',
    title: 'Airflow Arrows',
    kind: 'Revit add-in · HVAC drawings',
    year: '2026',
    version: '1.1.4',
    summary: 'Shows the correct airflow direction on every duct run in a view, in one click.',
    problem: 'Airflow arrows were placed by hand, one by one, and pointed the wrong way after ducts changed.',
    built: [
      'Works out flow direction from equipment and air terminals across supply, return and exhaust systems',
      'Places arrows along each run at a set spacing; vertical ducts get a dot or cross',
      'Plan, section and elevation views, including ducts in linked models',
      'Arrows update when ducts move, never double up, and can be flipped per run'
    ],
    outcome: ['Delivered to an MEP engineering client', 'Supports Revit 2022 and 2024 to 2027'],
    stack: ['C#', 'Revit API', 'System graph traversal']
  },
  {
    slug: 'view-purger',
    title: 'View Purger',
    kind: 'Revit add-in · Model audit',
    year: '2026',
    version: '1.0',
    summary: 'Clears unplaced views, schedules and legends safely, without losing views that others depend on.',
    problem: 'Unplaced views bloat the model, but deleting them by hand risks removing views that other views rely on.',
    built: [
      'Scans the model and groups views by Project Browser folder',
      'Sorts them into safe to delete, review first and excluded',
      'Protects views that other views depend on before anything is removed',
      'Companion read-only tools list unplaced views and legends with the sheets they sit on'
    ],
    outcome: ['Released in 2026 for Revit 2027', 'Lighter models at every issue'],
    stack: ['C#', 'Revit API', 'WPF']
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

export const previous = {
  name: 'Kerala Infrastructure Investment Fund Board',
  short: 'KIIFB',
  url: 'https://kiifb.org/',
  logo: 'img/logos/kiifb.webp',
  role: 'Engineering Intern, Infrastructure Design',
  when: 'Jun – Jul 2025',
  body: 'Road alignments, corridors and pavement design in Civil 3D and IITPAVE, with BOQs to IRC standards.'
}
