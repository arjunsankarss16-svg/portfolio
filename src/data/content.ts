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
  objective?: string
  scope?: string
  status?: string
  revit?: string
  video?: string // add-in walkthrough: a file in public/video/ (e.g. 'video/hanger-manager.mp4') or a YouTube embed URL
  area?: string
  featured?: boolean
  app?: string // address of an interactive app that has its own site
  repo?: string // its source on GitHub
  shots?: { src: string; caption: string }[]
  credit?: string
}

export const profile = {
  name: 'Arjun Sankar SS',
  role: 'BIM Developer · Digital Twin Engineer',
  focus: 'BIM automation · AI · Digital twins',
  location: 'Thiruvananthapuram, Kerala, India',
  email: 'arjunsankarss16@gmail.com',
  linkedin: 'https://www.linkedin.com/in/arjunsankarss',
  // Add full profile URLs to show these icons in the footer and contact page.
  instagram: 'https://www.instagram.com/arjun_sankar_ss/',
  facebook: 'https://www.facebook.com/share/1JnjLHHe29/',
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
  { n: '01', h: 'AI & BIM automation', d: 'Revit add-ins in C# and .NET, Dynamo graphs and AI-assisted workflows that remove repetitive production work, from placement tools to model QA/QC.', tags: ['Revit API', 'C# / .NET', 'Dynamo', 'Python', 'Machine learning'] },
  { n: '02', h: 'Digital twins', d: 'Web platforms that stream federated Revit models, link them to IoT data and turn asset information into maintenance decisions.', tags: ['Autodesk Platform Services', 'IoT', 'COBie', 'React · Node.js'] },
  { n: '03', h: 'BIM modelling & families', d: 'Coordinated Revit models from drawings, and parametric families with type catalogues and shared parameters.', tags: ['Revit', 'Family creation', 'Shared parameters'] },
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
    title: 'KTU Translational Research Centre digital twin',
    kind: 'Digital twin · APS · IoT · ML',
    year: '2026',
    model: 'ktu',
    featured: true,
    summary:
      'A digital twin platform for predictive maintenance and resource allocation, built on the federated Revit models of the proposed Translational Research Centre at APJ Abdul Kalam Technological University (KTU), Kerala.',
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
    area: 'MEP supports',
    year: '2026',
    version: '2.7.1',
    status: 'Delivered to client',
    revit: '2024–2027',
    demo: 'hanger',
    featured: true,
    summary: 'Places and sizes every support along pipe, duct, cable tray and conduit runs automatically, following the project’s spacing rules.',
    problem: 'Supports for pipes, ducts and cable trays are placed one by one: spacing by size, rod lengths to the slab above, brackets turned to walls. It is repetitive and error-prone.',
    objective: 'Place and size every support along the selected runs automatically, following the project’s spacing rules.',
    scope: 'Pipes, round and rectangular ducts, cable trays and conduits; horizontal, sloped and vertical runs; suspended, floor, wall and riser supports; multi-pipe racks of up to six pipes.',
    built: [
      'Select the runs, choose support families and set the rules: spacing by size, end clearance, supports at fittings',
      'Analyze previews every support before anything is placed; Apply places them',
      'Supports are fitted to the structure above, to walls and to the floor',
      'Running it again updates the same supports instead of duplicating them'
    ],
    outcome: ['Delivered to an international MEP engineering client and in use on a live arena project'],
    stack: ['C#', '.NET', 'Revit API', 'WPF']
  },
  {
    slug: 'sleeve-opening',
    title: 'Wall Openings',
    kind: 'Revit add-in · MEP coordination',
    area: 'MEP coordination',
    year: '2026',
    version: '1.7.3',
    status: 'Delivered to client',
    revit: '2024–2027',
    summary: 'Places correctly sized openings and sleeves wherever services cross walls and floors, and keeps them up to date as the design changes.',
    problem: 'Openings and sleeves where pipes, ducts, cable trays and conduits pass through walls and floors are placed by hand. It is slow, easy to miss, and goes out of date when services move.',
    objective: 'Place correctly sized openings at every crossing in one run, and keep them up to date.',
    scope: 'Walls and floors in the host or a linked model. Works from the MEP model (places sleeves) or the architecture model (cuts walls at linked pipes and ducts, or at the MEP team’s linked sleeves).',
    built: [
      'Pick the walls or floors, choose the clearance and opening family, preview, then place',
      'Each opening carries an ID, status and service details, with a report saved for Excel',
      'Running it again moves or resizes openings to follow changed services',
      'Openings edited by hand are detected and kept'
    ],
    outcome: ['Delivered to the same MEP engineering client as Hanger Manager'],
    stack: ['C#', 'Revit API', 'Solid geometry', 'Linked models']
  },
  {
    slug: 'airflow-arrows',
    title: 'Airflow Arrows',
    kind: 'Revit add-in · HVAC drawings',
    area: 'HVAC drawings',
    year: '2026',
    version: '1.1.4',
    status: 'Delivered to client',
    revit: '2022, 2024–2027',
    summary: 'Shows the correct airflow direction on every duct run in a view, in one click.',
    problem: 'Airflow arrows on HVAC drawings are placed by hand, one by one, and point the wrong way after ducts are changed.',
    objective: 'Show the correct airflow direction on every duct run in a view, in one click.',
    scope: 'Supply, return, exhaust and other duct systems in plan, section and elevation views, including ducts in linked models.',
    built: [
      'Works out which way air flows from the equipment and air terminals',
      'Places arrows along each run at a set spacing (4000 mm by default); vertical ducts get a dot or cross',
      'Arrows update when ducts move and never double up',
      'A run’s direction can be flipped by clicking it'
    ],
    outcome: ['Delivered to an MEP engineering client'],
    stack: ['C#', 'Revit API', 'System graph traversal']
  },
  {
    slug: 'tag-align',
    title: 'Tag Align',
    kind: 'Revit add-in · Annotation',
    area: 'Annotation',
    year: '2026',
    version: '2.9.0',
    status: 'Released',
    revit: '2024–2027',
    summary: 'Stacks a group of tags into one clean column that follows drafting standards, with leaders that never cross.',
    problem: 'Tags end up scattered with crossing leaders. Lining them up neatly by hand is slow and fiddly.',
    objective: 'Stack a group of tags into one clean column that follows drafting standards.',
    scope: 'Any tag category in any view, linked elements included.',
    built: [
      'Select the tags, then click a reference tag or a drawn line',
      'Tags line up on its edge, evenly spaced',
      'Leaders are tidied so they do not cross or pass through other tags, and stay on their elements',
      'Tags stay inside the crop region, and each group is a single undo'
    ],
    outcome: ['Released for production drawing work'],
    stack: ['C#', 'Revit API', '2D layout']
  },
  {
    slug: 'smart-annotate',
    title: 'Smart Annotate',
    kind: 'Revit add-in · Annotation',
    area: 'Annotation',
    year: '2026',
    version: '1.3.0',
    status: 'Released',
    revit: '2024–2027',
    summary: 'Annotates a whole view in one run with no clashes between tags, text, dimensions and services.',
    problem: 'Revit’s Tag All puts tags on top of each other, on pipes and on existing notes. Cleaning up a busy plan takes hours.',
    objective: 'Annotate a whole view in one run with no clashes.',
    scope: 'Any loaded tag type, spot elevations, annotation symbols and custom text labels, on elements in the active view, linked models included.',
    built: [
      'Pick an annotation and a placement style: leader close to the element, leaders in aligned columns, or no leader',
      'Places labels on every matching element, clear of existing tags, text, dimensions and pipes',
      'Anything that cannot be placed cleanly is listed for manual tagging',
      'The whole run is a single undo'
    ],
    outcome: ['Released for production drawing work'],
    stack: ['C#', 'Revit API', 'Collision-free placement']
  },
  {
    slug: 'view-purger',
    title: 'View Purger',
    kind: 'Revit add-in · Model audit',
    area: 'Model audit',
    year: '2026',
    version: '1.0',
    status: 'Released',
    revit: '2027',
    summary: 'Clears unplaced views, schedules and legends safely, without losing views that others depend on.',
    problem: 'Unplaced views, schedules and legends bloat the model, but deleting them by hand risks losing views that others depend on.',
    objective: 'Clear out unplaced views safely.',
    scope: 'Unplaced views, schedules and legends, grouped by Project Browser folder.',
    built: [
      'Scans the model and sorts views into safe to delete, review first (renderings, walkthroughs) and excluded',
      'Tick what to remove and confirm',
      'Views that other views depend on are protected'
    ],
    outcome: ['Released for model clean-up before issue'],
    stack: ['C#', 'Revit API', 'WPF']
  },
  {
    slug: 'unplaced-views',
    title: 'Unplaced Views',
    kind: 'Revit add-in · Model audit',
    area: 'Model audit',
    year: '2026',
    version: '1.0.1',
    status: 'Released',
    revit: '2022',
    summary: 'A read-only audit for Revit 2022 that lists every view and the sheets it sits on, so unplaced views stand out at once.',
    problem: 'Projects collect working views that never reach a sheet. Revit 2023 and later can filter these in the Project Browser, but Revit 2022 has no built-in way to see them in one place.',
    objective: 'Bring a “not on sheets” view audit to teams still working in Revit 2022.',
    scope: 'Floor plans, sections, elevations, 3D and drafting views. Read only: nothing in the model changes.',
    built: [
      'Lists every view with the sheets it is placed on, or “Not placed”',
      'Filters by view type, with totals for placed and unplaced views',
      'Opens any view straight from the list'
    ],
    outcome: ['Released for Revit 2022 projects'],
    stack: ['C#', 'Revit API']
  },
  {
    slug: 'unplaced-legends',
    title: 'Unplaced Legends',
    kind: 'Revit add-in · Model audit',
    area: 'Model audit',
    year: '2026',
    version: '1.0.0',
    status: 'Released',
    revit: '2022',
    summary: 'A read-only audit for Revit 2022 that shows which legends are on sheets, which sheets, and which are not placed at all.',
    problem: 'Legends can sit on many sheets or none, and Revit 2022 gives no single view of where each one is used. Later Revit versions cover this natively.',
    objective: 'Show legend placement and usage at a glance for Revit 2022 users.',
    scope: 'All project legends, their element counts and sheet placements. Read only: nothing in the model changes.',
    built: [
      'Lists each legend with its element count and the sheets it is on',
      'Tabs for all, unplaced, placed and multi-sheet legends',
      'Opens any legend straight from the list'
    ],
    outcome: ['Released for Revit 2022 projects'],
    stack: ['C#', 'Revit API']
  },
  {
    slug: 'ktu-cad-to-bim',
    title: 'KTU Translational Research Centre, CAD to BIM',
    kind: 'BIM modelling · Revit',
    year: '2025',
    model: 'ktu',
    layers: ['arch', 'struct'],
    summary:
      'Architectural and structural Revit models of the proposed Translational Research Centre at APJ Abdul Kalam Technological University (KTU), Kerala, developed from 2D drawings as the foundation for its digital twin.',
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
    slug: 'theater-study',
    title: 'Steve Jobs Theater, an interactive building study',
    kind: 'Interactive 3D · Web',
    year: '2026',
    app: 'https://arjunsankarss16-svg.github.io/theater-building-study/',
    repo: 'https://github.com/arjunsankarss16-svg/theater-building-study',
    summary:
      'A building you can explore in the browser. Walk through five levels of the Steve Jobs Theater, ride the lift, open the doors and take a seat, or pull the whole structure apart to see how it fits together.',
    problem:
      'Most of this building is underground, so photographs of the glass pavilion say little about how its levels, stairs, lifts and rooms connect.',
    built: [
      'Third-person and first-person walkthrough with working lifts, doors, seats, visitors and a truck that uses the loading ramp',
      'Exterior, exploded, section cut, X-ray and MEP views of the same model',
      'An MEP guide that shows eight building systems one at a time, with information boards to read on the walk',
      'A spoken talk on stage with slides and captions, and staff who explain their own area when you walk up to them',
      'Room-by-room fit-out: fire safety, emergency lighting, sockets, speakers, cameras, furniture, vehicles and working light switches',
      'Ducts, pipes, cable trays, hangers and lights checked for clashes against the structure, with sealed openings where they pass through walls',
      'Floor plans for five levels and a section, with a live position marker',
      'Clickable building parts that separate published facts from estimates'
    ],
    outcome: [
      'The full building is readable level by level, on desktop or phone, with nothing to install',
      'Every part carries its own ID, so live data could be attached later'
    ],
    stack: ['Three.js', 'JavaScript', 'WebGL', 'Parametric geometry'],
    shots: [
      { src: 'img/theater/cut.webp', caption: 'Section cut through the lobby, exhibit level and auditorium' },
      { src: 'img/theater/mep.webp', caption: 'MEP view: each building system in its own colour' },
      { src: 'img/theater/aud.webp', caption: 'The 1,000-seat auditorium' },
      { src: 'img/theater/plant.webp', caption: 'Chiller hall with coordinated ducts and pipework' },
      { src: 'img/theater/hands.webp', caption: 'Hands-on area, seen in the walkthrough' }
    ],
    credit:
      'Independent study, not affiliated with Apple. Architecture by Foster + Partners. Layout follows the planning drawings filed with the City of Cupertino in 2012, so the completed building may differ; finishes, furniture, safety equipment and building services are estimated. People from the Microsoft Rocketbox library (MIT licence); their voices are computer generated with Kokoro (Apache 2.0). Built with AI assistance.'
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

// Plugins still in development; shown by name only until they are finished.
export const inDevelopment = ['CAD Purger', 'Warning Cleaner', 'Naming Toolkit']
