import { Complaint, Department, HotspotArea } from '../types';

export const INITIAL_DEPARTMENTS: Department[] = [
  {
    id: 'dept-water',
    name: 'Water & Sewage Works',
    shortName: 'Water & Sewage',
    head: 'Director Elena Rostova',
    color: '#0284c7', // Sky
    icon: 'Droplets',
    openTickets: 14,
    avgResolutionHours: 7.2,
    slaComplianceRate: 95.8
  },
  {
    id: 'dept-power',
    name: 'Power & Electrical Grid',
    shortName: 'Power & Grid',
    head: 'Eng. Marcus Chen',
    color: '#eab308', // Amber
    icon: 'Zap',
    openTickets: 19,
    avgResolutionHours: 5.4,
    slaComplianceRate: 98.1
  },
  {
    id: 'dept-infra',
    name: 'Roads & Public Infrastructure',
    shortName: 'Roads & Infra',
    head: 'Chief Sarah Jenkins',
    color: '#f97316', // Orange
    icon: 'Construction',
    openTickets: 28,
    avgResolutionHours: 28.5,
    slaComplianceRate: 88.4
  },
  {
    id: 'dept-sanitation',
    name: 'Waste & Environmental Sanitation',
    shortName: 'Sanitation',
    head: 'Officer David Kim',
    color: '#10b981', // Emerald
    icon: 'Trash2',
    openTickets: 11,
    avgResolutionHours: 12.1,
    slaComplianceRate: 96.2
  },
  {
    id: 'dept-transit',
    name: 'Traffic & Urban Transit',
    shortName: 'Traffic & Transit',
    head: 'Capt. Angela Torres',
    color: '#8b5cf6', // Violet
    icon: 'TrafficCone',
    openTickets: 16,
    avgResolutionHours: 9.8,
    slaComplianceRate: 91.5
  },
  {
    id: 'dept-safety',
    name: 'Public Safety & Hazard Response',
    shortName: 'Public Safety',
    head: 'Commander Robert Vance',
    color: '#f43f5e', // Rose
    icon: 'ShieldAlert',
    openTickets: 6,
    avgResolutionHours: 2.1,
    slaComplianceRate: 99.4
  },
  {
    id: 'dept-finance',
    name: 'Municipal Accounts & Billing',
    shortName: 'Accounts & Billing',
    head: 'Auditor Patricia Lewis',
    color: '#06b6d4', // Cyan
    icon: 'ReceiptText',
    openTickets: 8,
    avgResolutionHours: 36.0,
    slaComplianceRate: 89.0
  }
];

export const INITIAL_HOTSPOTS: HotspotArea[] = [
  {
    id: 'hotspot-1',
    name: 'Midtown Commercial Corridor',
    district: 'Downtown Central',
    lat: 37.7749,
    lng: -122.4194,
    radiusMeters: 450,
    complaintCount: 32,
    criticalCount: 4,
    topCategory: 'Traffic & Public Transit',
    topDepartment: 'dept-transit',
    riskScore: 84,
    trend: 'increasing'
  },
  {
    id: 'hotspot-2',
    name: 'Riverside Industrial Parkway',
    district: 'Riverfront North',
    lat: 37.7833,
    lng: -122.4167,
    radiusMeters: 600,
    complaintCount: 26,
    criticalCount: 7,
    topCategory: 'Water Supply & Drainage',
    topDepartment: 'dept-water',
    riskScore: 92,
    trend: 'increasing'
  },
  {
    id: 'hotspot-3',
    name: 'West End Residential Sector 4',
    district: 'Sunset West',
    lat: 37.7610,
    lng: -122.4450,
    radiusMeters: 380,
    complaintCount: 19,
    criticalCount: 1,
    topCategory: 'Roads & Public Infrastructure',
    topDepartment: 'dept-infra',
    riskScore: 68,
    trend: 'stable'
  },
  {
    id: 'hotspot-4',
    name: 'Market Square Market District',
    district: 'Old Harbor',
    lat: 37.7900,
    lng: -122.4000,
    radiusMeters: 300,
    complaintCount: 15,
    criticalCount: 0,
    topCategory: 'Solid Waste & Sanitation',
    topDepartment: 'dept-sanitation',
    riskScore: 45,
    trend: 'decreasing'
  }
];

export const INITIAL_COMPLAINTS: Complaint[] = [
  // --- CLUSTER 1: WATER MAIN BURST (Master + 3 Child Duplicates) ---
  {
    id: 'CMP-1002',
    trackingNumber: 'CMP-1002',
    title: 'Severe High-Pressure Water Main Burst Flooding Pine Street Intersection',
    description: 'A massive water main rupture has burst through the asphalt near 450 Pine St. Water is gushing onto the sidewalk and flooding nearby basement commercial stores. Substantial pressure loss across the block.',
    citizenName: 'Jonathan Vance',
    citizenContact: '+1 (555) 234-8901',
    citizenEmail: 'jvance@pinebiz.org',
    createdAt: new Date(Date.now() - 3 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 3600000).toISOString(),
    status: 'In Progress',
    priority: 'Critical',
    departmentId: 'dept-water',
    assignedOfficer: 'Supervisor Dave Miller (Rapid Crew 1)',
    location: {
      lat: 37.7835,
      lng: -122.4165,
      address: '450 Pine Street, Downtown',
      district: 'Riverfront North',
      landmark: 'Across from Central Bakery'
    },
    imageUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb180c5f7?auto=format&fit=crop&w=600&q=80',
    aiAnalysis: {
      category: 'Water Supply & Drainage',
      predictedDepartment: 'dept-water',
      urgencyScore: 5,
      urgencyLevel: 'Critical',
      sentiment: 'Urgent/Frustrated',
      sentimentScore: -0.92,
      confidence: 0.98,
      keyEntities: ['Water Main Rupture', 'Flooding Hazard', 'Pine Street Address'],
      summary: 'Critical water main burst causing urban roadway flooding and commercial basement risk.',
      actionRecommendation: 'Emergency shutoff valve deployment within 60 mins. Issue localized boil water advisory.',
      isPotentialDuplicate: false
    },
    slaDeadline: new Date(Date.now() + 1 * 3600000).toISOString(),
    isOverdue: false,
    isMasterTicket: true,
    duplicateCount: 3,
    childDuplicateIds: ['CMP-1003', 'CMP-1004', 'CMP-1005'],
    activityLogs: [
      {
        id: 'act-1',
        timestamp: new Date(Date.now() - 3 * 3600000).toISOString(),
        author: 'AI Ingestion Engine',
        action: 'Ingested & Classified as Critical Priority'
      },
      {
        id: 'act-2',
        timestamp: new Date(Date.now() - 2.5 * 3600000).toISOString(),
        author: 'AI Duplicate Engine',
        action: 'Established as Master Ticket. Auto-grouped 3 incoming reports.'
      },
      {
        id: 'act-3',
        timestamp: new Date(Date.now() - 1.5 * 3600000).toISOString(),
        author: 'Dispatch Officer Ross',
        action: 'Assigned to Rapid Crew 1'
      }
    ],
    publicUpvotes: 42
  },
  {
    id: 'CMP-1003',
    trackingNumber: 'CMP-1003',
    title: 'Flooding water on Pine Street sidewalk',
    description: 'There is clean tap water pouring down Pine Street from a hole in the pavement. Pedestrians cannot cross.',
    citizenName: 'Maya Patel',
    citizenContact: '+1 (555) 345-6712',
    citizenEmail: 'maya.p@gmail.com',
    createdAt: new Date(Date.now() - 2.7 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 2.5 * 3600000).toISOString(),
    status: 'Merged',
    priority: 'High',
    departmentId: 'dept-water',
    location: {
      lat: 37.7837,
      lng: -122.4168,
      address: '470 Pine Street',
      district: 'Riverfront North'
    },
    aiAnalysis: {
      category: 'Water Supply & Drainage',
      predictedDepartment: 'dept-water',
      urgencyScore: 4,
      urgencyLevel: 'High',
      sentiment: 'Negative',
      sentimentScore: -0.65,
      confidence: 0.94,
      keyEntities: ['Water Leak', 'Pine St'],
      summary: 'Duplicate report of active water surge.',
      actionRecommendation: 'Merged into Master Ticket CMP-1002.',
      isPotentialDuplicate: true,
      duplicateConfidence: 0.91,
      matchedMasterTicketId: 'CMP-1002'
    },
    slaDeadline: new Date(Date.now() + 10 * 3600000).toISOString(),
    isOverdue: false,
    isMasterTicket: false,
    parentTicketId: 'CMP-1002',
    duplicateCount: 0,
    activityLogs: [
      {
        id: 'act-301',
        timestamp: new Date(Date.now() - 2.5 * 3600000).toISOString(),
        author: 'AI Deduplication System',
        action: 'Auto-merged into Master Ticket CMP-1002 (91% semantic & spatial match)'
      }
    ],
    publicUpvotes: 8
  },
  {
    id: 'CMP-1004',
    trackingNumber: 'CMP-1004',
    title: 'Huge pipe broke outside 455 Pine St water everywhere',
    description: 'Water fountain shooting 2 feet in the air from broken pipe right outside cafe. Road submerged.',
    citizenName: 'Arthur Dent',
    citizenContact: '+1 (555) 789-0123',
    citizenEmail: 'arthur.d@tea.com',
    createdAt: new Date(Date.now() - 2.2 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 2.2 * 3600000).toISOString(),
    status: 'Merged',
    priority: 'Critical',
    departmentId: 'dept-water',
    location: {
      lat: 37.7834,
      lng: -122.4164,
      address: '455 Pine Street',
      district: 'Riverfront North'
    },
    aiAnalysis: {
      category: 'Water Supply & Drainage',
      predictedDepartment: 'dept-water',
      urgencyScore: 5,
      urgencyLevel: 'Critical',
      sentiment: 'Urgent/Frustrated',
      sentimentScore: -0.88,
      confidence: 0.96,
      keyEntities: ['Broken Pipe', 'Submerged Road', 'Pine St'],
      summary: 'Duplicate complaint linked to ongoing Pine St rupture.',
      actionRecommendation: 'Merged into Master Ticket CMP-1002.',
      isPotentialDuplicate: true,
      duplicateConfidence: 0.95,
      matchedMasterTicketId: 'CMP-1002'
    },
    slaDeadline: new Date(Date.now() + 2 * 3600000).toISOString(),
    isOverdue: false,
    isMasterTicket: false,
    parentTicketId: 'CMP-1002',
    duplicateCount: 0,
    activityLogs: [],
    publicUpvotes: 14
  },
  {
    id: 'CMP-1005',
    trackingNumber: 'CMP-1005',
    title: 'Water pressure zero in 440 Pine building',
    description: 'Our building lost all water pressure suddenly around 4pm. Street outside has river of water.',
    citizenName: 'Sandra Wu',
    citizenContact: '+1 (555) 456-7890',
    citizenEmail: 'swu@440pine.com',
    createdAt: new Date(Date.now() - 1.8 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 1.8 * 3600000).toISOString(),
    status: 'Merged',
    priority: 'High',
    departmentId: 'dept-water',
    location: {
      lat: 37.7832,
      lng: -122.4162,
      address: '440 Pine St',
      district: 'Riverfront North'
    },
    aiAnalysis: {
      category: 'Water Supply & Drainage',
      predictedDepartment: 'dept-water',
      urgencyScore: 4,
      urgencyLevel: 'High',
      sentiment: 'Negative',
      sentimentScore: -0.6,
      confidence: 0.92,
      keyEntities: ['No Water Pressure', 'Pine Building'],
      summary: 'Customer pressure outage linked to main burst.',
      actionRecommendation: 'Merged into Master Ticket CMP-1002.',
      isPotentialDuplicate: true,
      duplicateConfidence: 0.88,
      matchedMasterTicketId: 'CMP-1002'
    },
    slaDeadline: new Date(Date.now() + 10 * 3600000).toISOString(),
    isOverdue: false,
    isMasterTicket: false,
    parentTicketId: 'CMP-1002',
    duplicateCount: 0,
    activityLogs: [],
    publicUpvotes: 5
  },

  // --- INDEPENDENT TICKETS ---
  {
    id: 'CMP-1008',
    trackingNumber: 'CMP-1008',
    title: 'Dangerous Deep Pothole Damaging Car Tires on Market St & 8th',
    description: 'Deep 10-inch pothole in the center transit lane. Saw two cars blow tires this morning. Rebar is starting to show through the asphalt.',
    citizenName: 'Carlos Ramirez',
    citizenContact: '+1 (555) 912-3456',
    citizenEmail: 'carlos.r@sfcourier.com',
    createdAt: new Date(Date.now() - 14 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 3600000).toISOString(),
    status: 'In Progress',
    priority: 'High',
    departmentId: 'dept-infra',
    assignedOfficer: 'Road Crew Lead Frank Gomez',
    location: {
      lat: 37.7770,
      lng: -122.4150,
      address: 'Market St & 8th St Intersection',
      district: 'Downtown Central'
    },
    imageUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=600&q=80',
    aiAnalysis: {
      category: 'Roads & Public Infrastructure',
      predictedDepartment: 'dept-infra',
      urgencyScore: 4,
      urgencyLevel: 'High',
      sentiment: 'Negative',
      sentimentScore: -0.74,
      confidence: 0.95,
      keyEntities: ['10-inch Pothole', 'Tire Damage Hazard', 'Market St Transit Lane'],
      summary: 'Road surface hazard requiring cold-patch asphalt repaving before rush hour.',
      actionRecommendation: 'Dispatch asphalt patch crew with road cones within 12h.',
      isPotentialDuplicate: false
    },
    slaDeadline: new Date(Date.now() - 2 * 3600000).toISOString(), // Overdue!
    isOverdue: true,
    isMasterTicket: false,
    duplicateCount: 0,
    activityLogs: [
      {
        id: 'act-801',
        timestamp: new Date(Date.now() - 14 * 3600000).toISOString(),
        author: 'Citizen Submission',
        action: 'Filed with GPS location and photo attachment'
      },
      {
        id: 'act-802',
        timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
        author: 'SLA Engine',
        action: 'SLA Breach Warning Triggered (12h window elapsed)'
      }
    ],
    publicUpvotes: 29
  },

  {
    id: 'CMP-1012',
    trackingNumber: 'CMP-1012',
    title: 'Traffic Signal Completely Dark at Broadway & Columbus',
    description: 'All 4 signal lights are dead at this busy four-way intersection. Near-miss collisions happening every 5 minutes. Need traffic police or emergency technician immediately.',
    citizenName: 'Evelyn Reed',
    citizenContact: '+1 (555) 678-9012',
    citizenEmail: 'ereed@urbanlaw.com',
    createdAt: new Date(Date.now() - 1.2 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 0.5 * 3600000).toISOString(),
    status: 'Open',
    priority: 'Critical',
    departmentId: 'dept-transit',
    location: {
      lat: 37.7980,
      lng: -122.4070,
      address: 'Broadway & Columbus Ave',
      district: 'Downtown Central'
    },
    aiAnalysis: {
      category: 'Traffic & Public Transit',
      predictedDepartment: 'dept-transit',
      urgencyScore: 5,
      urgencyLevel: 'Critical',
      sentiment: 'Urgent/Frustrated',
      sentimentScore: -0.95,
      confidence: 0.99,
      keyEntities: ['Dark Traffic Signal', 'Intersection Hazard', 'Broadway & Columbus'],
      summary: 'High-risk intersection signal failure with immediate traffic safety risk.',
      actionRecommendation: 'Notify Traffic Dispatch & Police Field Unit for manual directing; send emergency signal electrician.',
      isPotentialDuplicate: false
    },
    slaDeadline: new Date(Date.now() + 2.8 * 3600000).toISOString(),
    isOverdue: false,
    isMasterTicket: false,
    duplicateCount: 0,
    activityLogs: [
      {
        id: 'act-1201',
        timestamp: new Date(Date.now() - 1.2 * 3600000).toISOString(),
        author: 'AI Ingestion Engine',
        action: 'Auto-flagged as Critical Priority. Direct notification sent to Transit Dispatch.'
      }
    ],
    publicUpvotes: 38
  },

  {
    id: 'CMP-1015',
    trackingNumber: 'CMP-1015',
    title: 'Illegal Commercial Waste Dumping in Alley behind 1200 4th St',
    description: 'Construction debris, drywall, and chemical paint cans dumped illegally overnight blocking emergency exit and smelling strongly of solvents.',
    citizenName: 'Brian O’Connor',
    citizenContact: '+1 (555) 432-1098',
    citizenEmail: 'boconnor@missionres.org',
    createdAt: new Date(Date.now() - 8 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    status: 'Triaged',
    priority: 'Medium',
    departmentId: 'dept-sanitation',
    assignedOfficer: 'Inspector Lisa Novak',
    location: {
      lat: 37.7710,
      lng: -122.3920,
      address: '1200 4th Street, Rear Alley',
      district: 'Old Harbor'
    },
    imageUrl: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=600&q=80',
    aiAnalysis: {
      category: 'Solid Waste & Sanitation',
      predictedDepartment: 'dept-sanitation',
      urgencyScore: 3,
      urgencyLevel: 'Medium',
      sentiment: 'Negative',
      sentimentScore: -0.58,
      confidence: 0.91,
      keyEntities: ['Commercial Dumping', 'Chemical Paint Cans', 'Blocked Emergency Exit'],
      summary: 'Hazardous/construction waste dumping in public alleyway.',
      actionRecommendation: 'Schedule heavy hazmat sanitation pickup and review CCTV footage for license plate identification.',
      isPotentialDuplicate: false
    },
    slaDeadline: new Date(Date.now() + 40 * 3600000).toISOString(),
    isOverdue: false,
    isMasterTicket: false,
    duplicateCount: 0,
    activityLogs: [
      {
        id: 'act-1501',
        timestamp: new Date(Date.now() - 8 * 3600000).toISOString(),
        author: 'AI Ingestion Engine',
        action: 'Classified under Solid Waste & Sanitation'
      }
    ],
    publicUpvotes: 11
  },

  {
    id: 'CMP-1020',
    trackingNumber: 'CMP-1020',
    title: 'Overcharged Water Meter Bill for July - 400% Anomaly',
    description: 'My residential water bill was charged $1,420 instead of the usual $85. Meter reading appears to have a digit transposition error by the automated reader.',
    citizenName: 'Helena Thorne',
    citizenContact: '+1 (555) 765-4321',
    citizenEmail: 'hthorne@fastmail.fm',
    createdAt: new Date(Date.now() - 30 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 3600000).toISOString(),
    status: 'Resolved',
    priority: 'Low',
    departmentId: 'dept-finance',
    assignedOfficer: 'Billing Auditor Patricia Lewis',
    location: {
      lat: 37.7550,
      lng: -122.4300,
      address: '782 Sunset Blvd',
      district: 'Sunset West'
    },
    aiAnalysis: {
      category: 'Billing & Municipal Accounts',
      predictedDepartment: 'dept-finance',
      urgencyScore: 2,
      urgencyLevel: 'Low',
      sentiment: 'Inquiry',
      sentimentScore: -0.2,
      confidence: 0.97,
      keyEntities: ['Meter Overcharge', 'Billing Discrepancy', 'Meter Reading Error'],
      summary: 'Residential utility bill meter reading calibration dispute.',
      actionRecommendation: 'Verify smart meter automated transmission vs photographic meter check.',
      isPotentialDuplicate: false
    },
    slaDeadline: new Date(Date.now() + 66 * 3600000).toISOString(),
    isOverdue: false,
    isMasterTicket: false,
    duplicateCount: 0,
    activityLogs: [
      {
        id: 'act-2001',
        timestamp: new Date(Date.now() - 30 * 3600000).toISOString(),
        author: 'Citizen Submission',
        action: 'Dispute ticket submitted'
      },
      {
        id: 'act-2002',
        timestamp: new Date(Date.now() - 10 * 3600000).toISOString(),
        author: 'Auditor Patricia Lewis',
        action: 'Corrected meter entry. Issued $1,335 refund credit. Marked Resolved.'
      }
    ],
    publicUpvotes: 3
  }
];
