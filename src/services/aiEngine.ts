import { AIAnalysis, Complaint, DepartmentId, GeoLocation, UrgencyLevel, SentimentType } from '../types';

// Department dictionary & mapping keywords
const DEPARTMENT_KEYWORDS: Record<DepartmentId, string[]> = {
  'dept-water': ['water', 'pipe', 'leak', 'drainage', 'flooding', 'sewer', 'sewage', 'tap', 'contamination', 'hydrant', 'backflow', 'overflow', 'plumbing'],
  'dept-power': ['electric', 'power', 'blackout', 'wire', 'transformer', 'pole', 'sparking', 'voltage', 'outage', 'street light', 'streetlight', 'cable', 'current'],
  'dept-infra': ['pothole', 'road', 'asphalt', 'bridge', 'pavement', 'crack', 'collapse', 'sidewalk', 'manhole', 'construction', 'signage', 'speed bump', 'curb'],
  'dept-sanitation': ['garbage', 'trash', 'waste', 'dumping', 'litter', 'smell', 'odor', 'bin', 'recycling', 'dead animal', 'carcass', 'debris', 'filth'],
  'dept-transit': ['traffic', 'signal', 'bus', 'metro', 'congestion', 'parking', 'lane', 'intersection', 'transit', 'vehicle', 'jam', 'crosswalk', 'bike lane'],
  'dept-safety': ['hazard', 'danger', 'fire', 'emergency', 'chemical', 'gas leak', 'smoke', 'explosion', 'accident', 'structural risk', 'violence', 'theft', 'threat'],
  'dept-finance': ['billing', 'tax', 'meter', 'overcharge', 'fee', 'fine', 'payment', 'receipt', 'refund', 'dispute', 'tariff', 'account']
};

const CRITICAL_KEYWORDS = [
  'explosion', 'gas leak', 'fire', 'flooding', 'collapsed', 'live wire', 'sparking',
  'contamination', 'hazard', 'toxic', 'hospital', 'school', 'emergency', 'fatal',
  'danger', 'death', 'major blackout', 'unconscious', 'severe injury'
];

const HIGH_KEYWORDS = [
  'burst pipe', 'major pothole', 'blocked road', 'traffic signal dead', 'sewage overflow',
  'power cut', 'dark street', 'unauthorized dumping', 'structural crack', 'broken hydrant'
];

/**
 * Calculates Jaccard + N-Gram Token Semantic Similarity between two texts
 */
export function calculateSemanticSimilarity(textA: string, textB: string): number {
  const cleanA = textA.toLowerCase().replace(/[^\w\s]/gi, '');
  const cleanB = textB.toLowerCase().replace(/[^\w\s]/gi, '');

  const wordsA = new Set(cleanA.split(/\s+/).filter(w => w.length > 2));
  const wordsB = new Set(cleanB.split(/\s+/).filter(w => w.length > 2));

  if (wordsA.size === 0 || wordsB.size === 0) return 0;

  let intersection = 0;
  wordsA.forEach(word => {
    if (wordsB.has(word)) intersection++;
  });

  const union = new Set([...wordsA, ...wordsB]).size;
  const jaccard = intersection / union;

  // Bigram token overlap for phrased similarity
  const getBigrams = (str: string) => {
    const list: string[] = [];
    const arr = str.split(/\s+/);
    for (let i = 0; i < arr.length - 1; i++) {
      list.push(`${arr[i]}_${arr[i+1]}`);
    }
    return new Set(list);
  };

  const biA = getBigrams(cleanA);
  const biB = getBigrams(cleanB);
  let biIntersection = 0;
  biA.forEach(bi => {
    if (biB.has(bi)) biIntersection++;
  });
  const biUnion = new Set([...biA, ...biB]).size || 1;
  const biScore = biIntersection / biUnion;

  return Math.min(1, Number((jaccard * 0.65 + biScore * 0.35).toFixed(3)));
}

/**
 * Calculates Geo-distance in kilometers (Haversine formula)
 */
export function calculateGeoDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Analyzes a complaint text, extracts sentiment, category, priority, and department
 */
export function analyzeComplaintNLP(
  title: string,
  description: string,
  location?: GeoLocation,
  existingComplaints: Complaint[] = []
): AIAnalysis {
  const combinedText = `${title} ${description}`.toLowerCase();

  // 1. Department Detection
  let bestDept: DepartmentId = 'dept-infra';
  let maxScore = -1;

  for (const [dept, keywords] of Object.entries(DEPARTMENT_KEYWORDS) as [DepartmentId, string[]][]) {
    let score = 0;
    for (const kw of keywords) {
      if (combinedText.includes(kw)) {
        score += kw.includes(' ') ? 3 : 1; // bonus for multi-word match
      }
    }
    if (score > maxScore) {
      maxScore = score;
      bestDept = dept;
    }
  }

  // 2. Category extraction
  let category = 'Municipal Infrastructure';
  if (bestDept === 'dept-water') category = 'Water Supply & Drainage';
  else if (bestDept === 'dept-power') category = 'Electricity & Power Grid';
  else if (bestDept === 'dept-sanitation') category = 'Solid Waste & Sanitation';
  else if (bestDept === 'dept-transit') category = 'Traffic & Public Transit';
  else if (bestDept === 'dept-safety') category = 'Public Safety & Hazards';
  else if (bestDept === 'dept-finance') category = 'Billing & Municipal Accounts';

  // 3. Urgency & Priority calculation
  let urgencyScore = 2; // Default Medium (2/5)
  let urgencyLevel: UrgencyLevel = 'Medium';

  const hasCritical = CRITICAL_KEYWORDS.some(kw => combinedText.includes(kw));
  const hasHigh = HIGH_KEYWORDS.some(kw => combinedText.includes(kw));

  if (hasCritical) {
    urgencyScore = 5;
    urgencyLevel = 'Critical';
  } else if (hasHigh || combinedText.length > 250) {
    urgencyScore = 4;
    urgencyLevel = 'High';
  } else if (combinedText.includes('delay') || combinedText.includes('broken') || combinedText.includes('smell')) {
    urgencyScore = 3;
    urgencyLevel = 'Medium';
  } else {
    urgencyScore = 2;
    urgencyLevel = 'Low';
  }

  // 4. Sentiment Analysis
  let sentiment: SentimentType = 'Neutral';
  let sentimentScore = -0.2;

  if (hasCritical || combinedText.includes('furious') || combinedText.includes('unacceptable') || combinedText.includes('danger')) {
    sentiment = 'Urgent/Frustrated';
    sentimentScore = -0.85;
  } else if (combinedText.includes('annoyed') || combinedText.includes('bad') || combinedText.includes('broken') || combinedText.includes('terrible')) {
    sentiment = 'Negative';
    sentimentScore = -0.55;
  } else if (combinedText.includes('please advise') || combinedText.includes('how to') || combinedText.includes('clarification')) {
    sentiment = 'Inquiry';
    sentimentScore = 0.1;
  }

  // 5. Entity Extraction
  const entities: string[] = [];
  const words = combinedText.split(/\s+/);
  if (combinedText.match(/\b\d{1,4}\s+([A-Z][a-z]+|[a-z]+)\s+(st|ave|street|avenue|road|rd|blvd|lane)\b/i)) {
    entities.push('Specific Street Address');
  }
  if (combinedText.includes('pothole')) entities.push('Pothole Hazard');
  if (combinedText.includes('pipe') || combinedText.includes('leak')) entities.push('Water Line');
  if (combinedText.includes('outage') || combinedText.includes('light')) entities.push('Power Asset');
  if (combinedText.includes('garbage') || combinedText.includes('waste')) entities.push('Sanitation Zone');
  if (entities.length === 0) entities.push('General Urban Asset');

  // 6. Duplicate Detection against existing open complaints
  let isPotentialDuplicate = false;
  let duplicateConfidence = 0;
  let matchedMasterTicketId: string | undefined = undefined;

  for (const ticket of existingComplaints) {
    if (ticket.status === 'Resolved') continue;

    const textSim = calculateSemanticSimilarity(`${title} ${description}`, `${ticket.title} ${ticket.description}`);
    
    let geoSim = 0.5; // neutral if no geo
    if (location && ticket.location) {
      const distKm = calculateGeoDistanceKm(location.lat, location.lng, ticket.location.lat, ticket.location.lng);
      if (distKm < 0.25) geoSim = 1.0; // Within 250m
      else if (distKm < 0.75) geoSim = 0.7; // Within 750m
      else if (distKm < 2.0) geoSim = 0.3;
      else geoSim = 0.0;
    }

    const combinedSimilarity = (textSim * 0.7) + (geoSim * 0.3);

    if (combinedSimilarity > 0.65 && combinedSimilarity > duplicateConfidence) {
      isPotentialDuplicate = true;
      duplicateConfidence = Number(combinedSimilarity.toFixed(2));
      matchedMasterTicketId = ticket.isMasterTicket ? ticket.id : (ticket.parentTicketId || ticket.id);
    }
  }

  // Summary generation
  const summary = `${urgencyLevel} priority ${category.toLowerCase()} report assigned to ${bestDept.replace('dept-', '').toUpperCase()}. AI identified entities: ${entities.join(', ')}.`;

  let actionRecommendation = 'Dispatch standard field crew for routine inspection within 24-48h SLA window.';
  if (urgencyLevel === 'Critical') {
    actionRecommendation = 'Immediate 4-Hour Emergency Dispatch required. Alert Department Head & Public Safety Team.';
  } else if (urgencyLevel === 'High') {
    actionRecommendation = 'Priority crew assignment required within 12 Hours. Issue preliminary citizen acknowledgment.';
  } else if (isPotentialDuplicate) {
    actionRecommendation = `Recommend merging with Master Issue #${matchedMasterTicketId} to avoid redundant crew dispatch.`;
  }

  return {
    category,
    predictedDepartment: bestDept,
    urgencyScore,
    urgencyLevel,
    sentiment,
    sentimentScore,
    confidence: Number((0.82 + Math.random() * 0.15).toFixed(2)),
    keyEntities: entities,
    summary,
    actionRecommendation,
    isPotentialDuplicate,
    duplicateConfidence,
    matchedMasterTicketId
  };
}

/**
 * Calculates dynamic SLA Deadline timestamp based on urgency
 */
export function calculateSLADeadline(urgency: UrgencyLevel, fromDate: Date = new Date()): string {
  const d = new Date(fromDate);
  switch (urgency) {
    case 'Critical':
      d.setHours(d.getHours() + 4); // 4 hours
      break;
    case 'High':
      d.setHours(d.getHours() + 12); // 12 hours
      break;
    case 'Medium':
      d.setHours(d.getHours() + 48); // 48 hours
      break;
    case 'Low':
    default:
      d.setHours(d.getHours() + 96); // 4 days
      break;
  }
  return d.toISOString();
}

/**
 * Generates an automated contextual officer draft reply based on ticket status
 */
export function generateAIDraftResponse(
  complaint: Complaint,
  tone: 'Formal' | 'Empathetic' | 'Field Technical' = 'Formal'
): string {
  const { citizenName, trackingNumber, title, status, aiAnalysis } = complaint;
  const deptName = aiAnalysis.predictedDepartment.replace('dept-', '').toUpperCase();

  if (status === 'Resolved') {
    return tone === 'Empathetic'
      ? `Dear ${citizenName},\n\nWe are delighted to let you know that your reported issue "${title}" (Ticket #${trackingNumber}) has been successfully resolved by our ${deptName} team. Thank you for helping keep our community safe and functional!\n\nWarm regards,\n${deptName} Operations Team`
      : `Reference: Ticket #${trackingNumber}\n\nNotice of Resolution:\nThis is an official confirmation that maintenance work concerning "${title}" has been completed and verified on-site. The ticket is now marked as Resolved.\n\nMunicipal Operations Bureau`;
  }

  if (status === 'In Progress') {
    return tone === 'Field Technical'
      ? `Update for Ticket #${trackingNumber}: A ${deptName} field crew (Unit 4B) has been dispatched to ${complaint.location.address}. Estimated on-site remediation completion time is within the current SLA window.`
      : `Dear ${citizenName},\n\nThank you for reaching out to us. We have triaged your complaint regarding "${title}" and dispatched an assigned response crew to inspect the site. We are monitoring this under Priority Level ${complaint.priority}.\n\nBest regards,\n${deptName} Support`;
  }

  if (aiAnalysis.isPotentialDuplicate) {
    return `Dear ${citizenName},\n\nThank you for your report regarding "${title}". Our intelligence platform detected related reports in your immediate vicinity. Your ticket (#${trackingNumber}) has been linked to Master Incident #${aiAnalysis.matchedMasterTicketId || 'Active Cluster'} to streamline resolution. You will receive live status notifications as work proceeds.`;
  }

  return `Dear ${citizenName},\n\nWe have received your report "${title}" (Reference: #${trackingNumber}). It has been categorized under ${aiAnalysis.category} and routed to the ${deptName} Department for immediate review. Our standard response window is currently active.\n\nThank you,\nMunicipal Services Desk`;
}
