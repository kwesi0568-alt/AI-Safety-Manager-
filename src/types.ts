export interface Permit {
  id: string;
  title: string;
  location: string;
  workType: 'Hot Work' | 'Lifting Operations' | 'Confined Space' | 'Work at Height' | 'General Construction' | 'Electrical Isolation';
  contractor: string;
  startDate: string;
  endDate: string;
  status: 'Active' | 'Pending' | 'Expired' | 'Closed';
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  controls: string[]; // safety controls present
  approvedBy?: string;
  approvedAt?: string;
  closedBy?: string;
  closedAt?: string;
  attachedRamsTitle?: string;
}

export interface Incident {
  id: string;
  title: string;
  date: string;
  location: string;
  description: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Open' | 'Closed' | 'Overdue';
  category?: 'human' | 'equipment' | 'environment' | 'management';
  photoUrl?: string;
  isImmutable?: boolean;
}

export interface SiteStatistics {
  activePermits: number;
  openIncidents: number;
  overdueActions: number;
  inspectionScore: number; // 0 - 100
  certifications: {
    name: string;
    expiryDate: string;
    isExpired: boolean;
  }[];
}

export interface RamsReport {
  taskDescription: string;
  hazards: string[];
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  controlMeasures: string[];
  ppe: string[];
  stepMethod: string[];
  residualRisk: 'Low' | 'Medium' | 'High';
  complianceWarning?: string;
  emergencyArrangements?: string[];
  supervisionRequirements?: string[];
  permitRequirements?: string[];
}

export interface PTWConflictResult {
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  reason: string;
  blockApproval: boolean;
  conflicts: {
    permitA: string;
    permitB: string;
    area: string;
    overlappingActivity: string;
    hazard: string;
  }[];
  requiredControls?: string[];
  approvalRecommendation?: string;
  whetherWorkMustStop?: boolean;
}

export interface IncidentAnalysisResult {
  rootCauses: string[];
  classification: {
    human: string[];
    equipment: string[];
    environment: string[];
    management: string[];
  };
  correctiveActions: string[];
  preventiveActions: string[];
  trends: string;
}

export interface SiteRiskScoreResult {
  score: number;
  level: 'Green' | 'Amber' | 'Red';
  contributors: string[];
  commentary: string;
}

export interface ExecutiveSummaryResult {
  isSafeToday: boolean;
  tagline: string;
  whatCouldGoWrong: string[];
  whatIsBeingDone: string[];
  detailedMemo: string;
}

export interface AuditTrailEntry {
  id: string;
  action: string;
  performedBy: string;
  role: string;
  timestamp: string;
  details: string;
  isCritical: boolean;
}

export interface OnboardingStep {
  id: 'workspace' | 'projects' | 'contractors' | 'users' | 'documents' | 'training' | 'golive';
  title: string;
  status: 'Pending' | 'Completed';
  description: string;
  completedAt?: string;
  details?: string;
}

export interface WorkspaceConfig {
  companyName: string;
  tradeLicense: string;
  selectedProject: string;
  projects: string[];
  contractors: string[];
  users: { name: string; email: string; role: 'HSE Manager(Approver)' | 'Safety Officer(Requestor)' | 'Contractor Supervisor' }[];
  uploadedDocs: { name: string; size: string; uploadedAt: string }[];
  isLive: boolean;
}
