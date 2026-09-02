export type UrgencyLevel = 'Critical' | 'High' | 'Medium' | 'Low';
export type SentimentType = 'Urgent/Frustrated' | 'Negative' | 'Neutral' | 'Inquiry';
export type TicketStatus = 'Open' | 'Triaged' | 'In Progress' | 'Escalated' | 'Resolved' | 'Merged';
export type UserRole = 'citizen' | 'authority';

export type DepartmentId = 
  | 'dept-infra' 
  | 'dept-water' 
  | 'dept-power' 
  | 'dept-sanitation' 
  | 'dept-transit' 
  | 'dept-finance'
  | 'dept-safety';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  departmentId?: DepartmentId;
  badgeNumber?: string;
  avatarUrl?: string;
  filedTicketIds?: string[];
}

export interface Department {
  id: DepartmentId;
  name: string;
  shortName: string;
  head: string;
  color: string;
  icon: string;
  openTickets: number;
  avgResolutionHours: number;
  slaComplianceRate: number; // percentage e.g. 94.5
}

export interface GeoLocation {
  lat: number;
  lng: number;
  address: string;
  district: string;
  landmark?: string;
}

export interface AIAnalysis {
  category: string;
  predictedDepartment: DepartmentId;
  urgencyScore: number; // 1 to 5
  urgencyLevel: UrgencyLevel;
  sentiment: SentimentType;
  sentimentScore: number; // -1.0 to 1.0
  confidence: number; // 0 to 1
  keyEntities: string[];
  summary: string;
  actionRecommendation: string;
  isPotentialDuplicate: boolean;
  duplicateConfidence?: number;
  matchedMasterTicketId?: string;
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  author: string;
  action: string;
  notes?: string;
  statusChange?: {
    from: TicketStatus;
    to: TicketStatus;
  };
}

export interface Complaint {
  id: string;
  trackingNumber: string;
  title: string;
  description: string;
  citizenName: string;
  citizenContact: string;
  citizenEmail: string;
  createdAt: string;
  updatedAt: string;
  status: TicketStatus;
  priority: UrgencyLevel;
  departmentId: DepartmentId;
  assignedOfficer?: string;
  location: GeoLocation;
  imageUrl?: string;
  aiAnalysis: AIAnalysis;
  slaDeadline: string; // ISO string
  isOverdue: boolean;
  isMasterTicket: boolean;
  parentTicketId?: string;
  duplicateCount: number;
  childDuplicateIds?: string[];
  activityLogs: ActivityEvent[];
  publicUpvotes: number;
}

export interface HotspotArea {
  id: string;
  name: string;
  district: string;
  lat: number;
  lng: number;
  radiusMeters: number;
  complaintCount: number;
  criticalCount: number;
  topCategory: string;
  topDepartment: DepartmentId;
  riskScore: number; // 1 to 100
  trend: 'increasing' | 'stable' | 'decreasing';
}

export interface DuplicateCluster {
  id: string;
  masterTicket: Complaint;
  childTickets: Complaint[];
  totalReports: number;
  firstReportedAt: string;
  lastReportedAt: string;
  estimatedLaborHoursSaved: number;
  primaryLocation: string;
}
