export const SITE_CONFIG = {
  isDemo: true,
  brandName: 'Emerald Grid Solar',
  legalName: 'Emerald Grid Solar Engineering Ltd (Demo)',
  tradingAs: 'Emerald Grid Solar',
  croNumber: '748291 (Sample)',
  vatNumber: 'IE4189204H (Sample)',
  registeredOffice: 'Unit 4, Ballymount Industrial Estate, Dublin 12, D12 V2K8, Ireland',
  directors: 'Liam O’Connor (B.Eng.), Aoife Byrne (M.Sc. Energy Systems)',
  phoneDisplay: '+353 (0)1 555 0199',
  phoneHref: 'tel:+35315550199',
  email: 'enquiries@emeraldgridsolar-demo.ie',
  dpoEmail: 'privacy@emeraldgridsolar-demo.ie',
  seaiRegistrationId: 'SEAI Solar PV Reg. #PV-20489',
  safeElectricId: 'Safe Electric / RECI #R-88412',
  insuranceCoverage: '€6,500,000 Public Liability & €2,600,000 Professional Indemnity',
  responseSla: 'within 4 business hours',
  workmanshipWarranty: '10-Year Workmanship Guarantee',
  serviceRegions: ['Leinster', 'Munster', 'Connacht', 'Ulster (ROI)'],
  governingLaw: 'Ireland',
}

export const TEAM_MEMBERS = [
  {
    initials: 'LO',
    photoUrl: '',
    name: 'Liam O’Connor, B.Eng.',
    role: 'Lead Electrical Engineer & Director',
    credential: 'Safe Electric / RECI Certified · I.S. 10101',
    qualifications: [
      'B.Eng. Electrical Services Engineering (TU Dublin)',
      'Safe Electric Registered Electrical Contractor (#R-88412)',
      'ESB Networks NC6 / NC7 Grid Commissioning Lead',
    ],
    directPhone: '+353 (0)1 555 0191',
    directEmail: 'l.oconnor@emeraldgridsolar-demo.ie',
    bio: 'Oversees AC/DC system architecture, consumer unit upgrades, and ESB Networks NC6/NC7 grid commissioning across Leinster and Munster.',
  },
  {
    initials: 'AB',
    photoUrl: '',
    name: 'Aoife Byrne, M.Sc.',
    role: 'Head of Commercial PV & SEAI Grants',
    credential: 'SEAI Registered Solar PV & NDMG Lead',
    qualifications: [
      'M.Sc. Sustainable Energy Systems',
      'SEAI Registered Solar PV & Non-Domestic Microgen Coordinator',
      '3-Phase Agricultural & Industrial Load Auditor',
    ],
    directPhone: '+353 (0)1 555 0192',
    directEmail: 'a.byrne@emeraldgridsolar-demo.ie',
    bio: 'Manages pre-works SEAI grant applications, BER assessor coordination, and 3-phase agricultural and commercial load profiling.',
  },
  {
    initials: 'CM',
    photoUrl: '',
    name: 'Cian Murphy',
    role: 'Senior Roofing & Mounting Lead',
    credential: 'Working at Heights & Structural Wind-Zone Certified',
    qualifications: [
      'Irish Coastal Wind-Zone Hook & Standing-Seam Specialist',
      'SOLAS Safe Pass & Working at Heights Instructor',
      '12+ Years Slate, Clay Tile & Cladded Agricultural Roofs',
    ],
    directPhone: '+353 (0)1 555 0193',
    directEmail: 'c.murphy@emeraldgridsolar-demo.ie',
    bio: 'Leads in-house slate, tile, and standing-seam mounting crews—zero unvetted subcontractors on residential or farm roofs.',
  },
]

export const REFERENCE_PROJECTS = [
  {
    location: 'Greystones, Co. Wicklow (A63)',
    category: 'Residential · Coastal Wind Zone',
    spec: '6.16 kWp (14× 440W N-Type) + 10 kWh LFP Battery',
    gridStatus: 'ESB NC6 Approved · SEAI Grant €2,100',
    beforeLabel: '[BEFORE PHOTO\nSlate Roof · A63]',
    afterLabel: '[AFTER PHOTO\n6.16 kWp Installed]',
    beforePhotoUrl: '',
    afterPhotoUrl: '',
    summary: 'East-west slate roof array with Eddi hot-water diverter and Zappi 7.4 kW solar-surplus EV charger.',
  },
  {
    location: 'Naas, Co. Kildare (W91)',
    category: 'Detached Home + Heat Pump',
    spec: '7.92 kWp (18× 440W All-Black) + 15 kWh Hybrid Storage',
    gridStatus: 'ESB NC6 Approved · Clean Export Metering Active',
    beforeLabel: '[BEFORE PHOTO\nTile Roof · W91]',
    afterLabel: '[AFTER PHOTO\n7.92 kWp + Battery]',
    beforePhotoUrl: '',
    afterPhotoUrl: '',
    summary: 'Sized to offset daytime air-to-water heat pump demand and charge battery storage on night-rate EV tariffs.',
  },
  {
    location: 'Mallow, Co. Cork (P51)',
    category: 'Dairy Farm · 3-Phase Commercial',
    spec: '48.4 kWp (110× 440W Commercial) + Export Control',
    gridStatus: 'ESB NC7 Approved · SEAI NDMG Pathway',
    beforeLabel: '[BEFORE PHOTO\nCladded Shed · P51]',
    afterLabel: '[AFTER PHOTO\n48.4 kWp Array]',
    beforePhotoUrl: '',
    afterPhotoUrl: '',
    summary: 'Non-penetrative cladded-shed mounting engineered for peak morning and evening milking parlour loads.',
  },
]

export const TESTIMONIALS = [
  {
    initials: 'CM',
    name: 'Conor MacMahon',
    location: 'Rathfarnham, Dublin 14 (D14)',
    systemSpec: '5.28 kWp Solar PV + 5 kWh Battery',
    quote: 'The in-house crew completed the slate roof mounting and consumer unit upgrade in 1.5 days. Our ESB NC6 paperwork and SEAI declaration were handed over before they left.',
    verification: 'Sample Homeowner Feedback · Verified Eircode D14',
  },
  {
    initials: 'SÓ',
    name: 'Siobhán Ó’Sullivan',
    location: 'Midleton, Co. Cork (P25)',
    systemSpec: '7.04 kWp Solar PV + Zappi EV Charger',
    quote: 'Clear written quote with zero hidden extras. Having a Safe Electric engineer explain the hybrid inverter and night-rate battery charging gave us complete confidence.',
    verification: 'Sample Homeowner Feedback · Verified Eircode P25',
  },
  {
    initials: 'PK',
    name: 'Pádraig Kavanagh',
    location: 'Enniscorthy, Co. Wexford (Y21)',
    systemSpec: '36.0 kWp 3-Phase Dairy Parlour Array',
    quote: 'They handled the ESB NC7 prior approval and scheduled the shed installation around milking hours without disrupting farm operations.',
    verification: 'Sample Agri Client Feedback · Verified Eircode Y21',
  },
]

export const FACILITY_SLOTS = [
  {
    label: '[WAREHOUSE PHOTO\nBallymount Hub, Dublin 12]',
    caption: 'Dublin 12 Warehouse & Inverter Staging',
  },
  {
    label: '[FLEET PHOTO\nBranded Installation Vans]',
    caption: 'In-House Safe Electric & Roofing Fleet',
  },
  {
    label: '[TEAM GROUP PHOTO\nEngineering & Install Crew]',
    caption: 'Full-Time Irish Engineering Staff',
  },
]