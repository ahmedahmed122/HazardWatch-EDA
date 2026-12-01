export type Language = 'en' | 'ar';

export type UserRole = 'reporter' | 'reviewer' | 'admin';

export type RiskCategory =
  | 'Electrical'
  | 'Chemical'
  | 'Mechanical'
  | 'Fire'
  | 'Ergonomic'
  | 'Environmental'
  | 'Other';

export type RiskStatus = 'open' | 'in_progress' | 'monitoring' | 'closed';

export type RiskTier = 'acceptable' | 'review' | 'high' | 'critical';

export type EvalStage = 'initial' | 'followup' | 'residual';

export type ActionStatus = 'pending' | 'in_progress' | 'completed';

export type ControlType =
  | 'elimination'
  | 'substitution'
  | 'engineering'
  | 'administrative'
  | 'ppe';

export type ScaleScore = 1 | 2 | 3 | 4 | 5;

export interface BrandingSettings {
  orgNameEn: string;
  orgNameAr: string;
  logoDataUrl: string;
  autoApproveUsers: boolean;
  departments: string[];
  updatedAt?: Date | null;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  role: UserRole;
  approved: boolean;
  department: string;
  createdAt?: Date | null;
}

export interface EvalSummary {
  severityPeople: ScaleScore;
  severityProperty: ScaleScore;
  severityFinal: ScaleScore;
  likelihood: ScaleScore;
  score: number;
  tier: RiskTier;
  evaluatedAt?: Date | null;
}

export interface AverageEvalSummary {
  evaluatorCount: number;
  avgSeverityPeople: number;
  avgSeverityProperty: number;
  avgSeverityFinal: number;
  avgLikelihood: number;
  avgScore: number;
  roundedSeverity: ScaleScore;
  roundedLikelihood: ScaleScore;
  tier: RiskTier;
  updatedAt?: Date | null;
}

export interface RiskRating {
  id: string;
  uid: string;
  evaluatorName: string;
  evaluatorDepartment: string;
  severityPeople: ScaleScore;
  severityProperty: ScaleScore;
  severityFinal: ScaleScore;
  likelihood: ScaleScore;
  score: number;
  tier: RiskTier;
  notes: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface RiskRecord {
  id: string;
  riskCode: string;
  title: string;
  description: string;
  department: string;
  location: string;
  category: RiskCategory;
  status: RiskStatus;
  photoDataUrl: string;
  nextReviewDate: string; // YYYY-MM-DD
  createdByUid: string;
  createdByName: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
  initialEval: EvalSummary;
  currentEval: EvalSummary;
  averageEval?: AverageEvalSummary;
}

export interface RiskEvaluation {
  id: string;
  stage: EvalStage;
  severityPeople: ScaleScore;
  severityProperty: ScaleScore;
  severityFinal: ScaleScore;
  likelihood: ScaleScore;
  score: number;
  tier: RiskTier;
  notes: string;
  nextReviewDate: string;
  evaluatedByUid: string;
  evaluatedByName: string;
  evaluatedAt?: Date | null;
}

export interface MitigationAction {
  id: string;
  controlMeasure: string;
  controlType?: ControlType;
  assignedToName: string;
  dueDate: string;
  status: ActionStatus;
  evidencePhotoDataUrl: string;
  completedAt?: Date | null;
  createdByUid: string;
  createdAt?: Date | null;
}

export interface DashboardKPIs {
  totalActive: number;
  criticalAlerts: number;
  highPriority: number;
  overdueFollowups: number;
}

export type MatrixMode = 'average' | 'initial' | 'current';

export interface MatrixCellFilter {
  severity: ScaleScore;
  likelihood: ScaleScore;
}

export type AppView = 'dashboard' | 'add-risk' | 'risk-detail' | 'admin';
