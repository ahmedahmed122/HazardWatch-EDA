import type {
  ActionStatus,
  AverageEvalSummary,
  BrandingSettings,
  ControlType,
  EvalStage,
  MitigationAction,
  RiskCategory,
  RiskEvaluation,
  RiskRating,
  RiskRecord,
  RiskStatus,
  ScaleScore,
  UserProfile,
} from '../types/risk';
import {
  calculateEvaluation,
  computeAverageEvaluation,
  DEFAULT_DEPARTMENTS,
  DEFAULT_LOGO_PATH,
  getMaxRiskCodeNumber,
  parseRiskCodeNumber,
  type DuplicateRiskCodeFix,
} from '../utils/riskScoring';
import { DEFAULT_ORG_NAME_AR, DEFAULT_ORG_NAME_EN } from '../i18n/translations';
import { getSampleRiskSeeds } from '../data/sampleRisks';

export type Unsubscribe = () => void;

const STORAGE_KEY = 'hazardwatch_workspace_v1';

export const DEFAULT_BRANDING: BrandingSettings = {
  orgNameEn: DEFAULT_ORG_NAME_EN,
  orgNameAr: DEFAULT_ORG_NAME_AR,
  logoDataUrl: DEFAULT_LOGO_PATH,
  autoApproveUsers: true,
  departments: [...DEFAULT_DEPARTMENTS],
  updatedAt: null,
};

interface WorkspaceState {
  version: 1;
  lastRiskNumber: number;
  branding: BrandingSettings;
  risks: RiskRecord[];
  evaluationsByRisk: Record<string, RiskEvaluation[]>;
  actionsByRisk: Record<string, MitigationAction[]>;
  ratingsByRisk: Record<string, RiskRating[]>;
}

const listeners = new Set<() => void>();
let cachedState: WorkspaceState | null = null;
let storageListenerBound = false;

function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
}

function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`;
}

function makeEvaluatorKey(actor: UserProfile): string {
  const normalized = actor.displayName
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_\u0600-\u06ff-]/g, '')
    .slice(0, 64);
  return normalized ? `eval_${normalized}` : actor.uid;
}

function createEmptyState(): WorkspaceState {
  return {
    version: 1,
    lastRiskNumber: 1000,
    branding: {
      ...DEFAULT_BRANDING,
      departments: [...DEFAULT_DEPARTMENTS],
    },
    risks: [],
    evaluationsByRisk: {},
    actionsByRisk: {},
    ratingsByRisk: {},
  };
}

function hydrateState(raw: unknown): WorkspaceState {
  if (!raw || typeof raw !== 'object') {
    return createEmptyState();
  }
  const obj = raw as Record<string, unknown>;
  const rawBranding = (obj.branding && typeof obj.branding === 'object'
    ? obj.branding
    : {}) as Record<string, unknown>;

  const branding: BrandingSettings = {
    orgNameEn:
      typeof rawBranding.orgNameEn === 'string' && rawBranding.orgNameEn.trim()
        ? rawBranding.orgNameEn.trim().slice(0, 120)
        : DEFAULT_ORG_NAME_EN,
    orgNameAr:
      typeof rawBranding.orgNameAr === 'string' && rawBranding.orgNameAr.trim()
        ? rawBranding.orgNameAr.trim().slice(0, 120)
        : DEFAULT_ORG_NAME_AR,
    logoDataUrl:
      typeof rawBranding.logoDataUrl === 'string'
        ? rawBranding.logoDataUrl
        : DEFAULT_LOGO_PATH,
    autoApproveUsers: true,
    departments:
      Array.isArray(rawBranding.departments) && rawBranding.departments.length > 0
        ? rawBranding.departments.filter(
            (d): d is string => typeof d === 'string' && d.trim().length > 0
          )
        : [...DEFAULT_DEPARTMENTS],
    updatedAt: toDate(rawBranding.updatedAt),
  };

  const rawRisks = Array.isArray(obj.risks) ? obj.risks : [];
  const risks: RiskRecord[] = rawRisks
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((d) => {
      const initialRaw = (d.initialEval && typeof d.initialEval === 'object'
        ? d.initialEval
        : {}) as Record<string, unknown>;
      const currentRaw = (d.currentEval && typeof d.currentEval === 'object'
        ? d.currentEval
        : initialRaw) as Record<string, unknown>;
      const avgRaw =
        d.averageEval && typeof d.averageEval === 'object'
          ? (d.averageEval as Record<string, unknown>)
          : null;

      return {
        id: String(d.id || generateDocId('risk')),
        riskCode: String(d.riskCode || 'RSK-1001'),
        title: String(d.title || ''),
        description: String(d.description || ''),
        department: String(d.department || DEFAULT_DEPARTMENTS[0]),
        location: String(d.location || ''),
        category: (d.category as RiskCategory) || 'Other',
        status: (d.status as RiskStatus) || 'open',
        photoDataUrl: typeof d.photoDataUrl === 'string' ? d.photoDataUrl : '',
        nextReviewDate: String(d.nextReviewDate || ''),
        createdByUid: String(d.createdByUid || 'local_user'),
        createdByName: String(d.createdByName || 'Team Member'),
        createdAt: toDate(d.createdAt),
        updatedAt: toDate(d.updatedAt),
        initialEval: {
          severityPeople: (Number(initialRaw.severityPeople) || 1) as ScaleScore,
          severityProperty: (Number(initialRaw.severityProperty) || 1) as ScaleScore,
          severityFinal: (Number(initialRaw.severityFinal) || 1) as ScaleScore,
          likelihood: (Number(initialRaw.likelihood) || 1) as ScaleScore,
          score: Number(initialRaw.score) || 1,
          tier: (initialRaw.tier as RiskRecord['initialEval']['tier']) || 'acceptable',
          evaluatedAt: toDate(initialRaw.evaluatedAt),
        },
        currentEval: {
          severityPeople: (Number(currentRaw.severityPeople) || 1) as ScaleScore,
          severityProperty: (Number(currentRaw.severityProperty) || 1) as ScaleScore,
          severityFinal: (Number(currentRaw.severityFinal) || 1) as ScaleScore,
          likelihood: (Number(currentRaw.likelihood) || 1) as ScaleScore,
          score: Number(currentRaw.score) || 1,
          tier: (currentRaw.tier as RiskRecord['currentEval']['tier']) || 'acceptable',
          evaluatedAt: toDate(currentRaw.evaluatedAt),
        },
        averageEval: avgRaw
          ? {
              evaluatorCount: Number(avgRaw.evaluatorCount) || 1,
              avgSeverityPeople: Number(avgRaw.avgSeverityPeople) || 1,
              avgSeverityProperty: Number(avgRaw.avgSeverityProperty) || 1,
              avgSeverityFinal: Number(avgRaw.avgSeverityFinal) || 1,
              avgLikelihood: Number(avgRaw.avgLikelihood) || 1,
              avgScore: Number(avgRaw.avgScore) || 1,
              roundedSeverity: (Number(avgRaw.roundedSeverity) || 1) as ScaleScore,
              roundedLikelihood: (Number(avgRaw.roundedLikelihood) || 1) as ScaleScore,
              tier: (avgRaw.tier as AverageEvalSummary['tier']) || 'acceptable',
              updatedAt: toDate(avgRaw.updatedAt),
            }
          : undefined,
      };
    });

  const evaluationsByRisk: Record<string, RiskEvaluation[]> = {};
  if (obj.evaluationsByRisk && typeof obj.evaluationsByRisk === 'object') {
    for (const [riskId, list] of Object.entries(obj.evaluationsByRisk as Record<string, unknown>)) {
      if (!Array.isArray(list)) continue;
      evaluationsByRisk[riskId] = list
        .filter((e): e is Record<string, unknown> => Boolean(e && typeof e === 'object'))
        .map((d) => ({
          id: String(d.id || generateDocId('eval')),
          stage: (d.stage as EvalStage) || 'initial',
          severityPeople: (Number(d.severityPeople) || 1) as ScaleScore,
          severityProperty: (Number(d.severityProperty) || 1) as ScaleScore,
          severityFinal: (Number(d.severityFinal) || 1) as ScaleScore,
          likelihood: (Number(d.likelihood) || 1) as ScaleScore,
          score: Number(d.score) || 1,
          tier: (d.tier as RiskEvaluation['tier']) || 'acceptable',
          notes: String(d.notes || ''),
          nextReviewDate: String(d.nextReviewDate || ''),
          evaluatedByUid: String(d.evaluatedByUid || 'local_user'),
          evaluatedByName: String(d.evaluatedByName || 'Team Member'),
          evaluatedAt: toDate(d.evaluatedAt),
        }));
    }
  }

  const actionsByRisk: Record<string, MitigationAction[]> = {};
  if (obj.actionsByRisk && typeof obj.actionsByRisk === 'object') {
    for (const [riskId, list] of Object.entries(obj.actionsByRisk as Record<string, unknown>)) {
      if (!Array.isArray(list)) continue;
      actionsByRisk[riskId] = list
        .filter((a): a is Record<string, unknown> => Boolean(a && typeof a === 'object'))
        .map((d) => ({
          id: String(d.id || generateDocId('act')),
          controlMeasure: String(d.controlMeasure || ''),
          controlType: d.controlType as ControlType | undefined,
          assignedToName: String(d.assignedToName || ''),
          dueDate: String(d.dueDate || ''),
          status: (d.status as ActionStatus) || 'pending',
          evidencePhotoDataUrl: typeof d.evidencePhotoDataUrl === 'string' ? d.evidencePhotoDataUrl : '',
          completedAt: toDate(d.completedAt),
          createdByUid: String(d.createdByUid || 'local_user'),
          createdAt: toDate(d.createdAt),
        }));
    }
  }

  const ratingsByRisk: Record<string, RiskRating[]> = {};
  if (obj.ratingsByRisk && typeof obj.ratingsByRisk === 'object') {
    for (const [riskId, list] of Object.entries(obj.ratingsByRisk as Record<string, unknown>)) {
      if (!Array.isArray(list)) continue;
      ratingsByRisk[riskId] = list
        .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
        .map((d) => ({
          id: String(d.id || d.uid || generateDocId('rate')),
          uid: String(d.uid || d.id || 'local_user'),
          evaluatorName: String(d.evaluatorName || 'Team Member'),
          evaluatorDepartment: String(d.evaluatorDepartment || ''),
          severityPeople: (Number(d.severityPeople) || 1) as ScaleScore,
          severityProperty: (Number(d.severityProperty) || 1) as ScaleScore,
          severityFinal: (Number(d.severityFinal) || 1) as ScaleScore,
          likelihood: (Number(d.likelihood) || 1) as ScaleScore,
          score: Number(d.score) || 1,
          tier: (d.tier as RiskRating['tier']) || 'acceptable',
          notes: String(d.notes || ''),
          createdAt: toDate(d.createdAt),
          updatedAt: toDate(d.updatedAt),
        }));
    }
  }

  const maxFromRisks = getMaxRiskCodeNumber(risks);
  const storedLastNum =
    typeof obj.lastRiskNumber === 'number' && Number.isFinite(obj.lastRiskNumber)
      ? obj.lastRiskNumber
      : 1000;

  return {
    version: 1,
    lastRiskNumber: Math.max(storedLastNum, maxFromRisks, 1000),
    branding,
    risks,
    evaluationsByRisk,
    actionsByRisk,
    ratingsByRisk,
  };
}

function bindCrossTabSync() {
  if (storageListenerBound || typeof window === 'undefined') return;
  storageListenerBound = true;
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return;
    try {
      cachedState = event.newValue ? hydrateState(JSON.parse(event.newValue)) : createEmptyState();
    } catch {
      cachedState = createEmptyState();
    }
    notifyAll();
  });
}

function getState(): WorkspaceState {
  bindCrossTabSync();
  if (cachedState) return cachedState;
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        cachedState = hydrateState(JSON.parse(raw));
        return cachedState;
      }
    } catch {
      // Fall back to empty state if storage is corrupt or unavailable
    }
  }
  cachedState = createEmptyState();
  return cachedState;
}

function persistState(next: WorkspaceState) {
  cachedState = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors cleanly so in-memory state stays responsive
    }
  }
  notifyAll();
}

function notifyAll() {
  listeners.forEach((cb) => cb());
}

function subscribeStore(listener: () => void): Unsubscribe {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function subscribeBranding(
  onUpdate: (branding: BrandingSettings) => void
): Unsubscribe {
  const emit = () => {
    const b = getState().branding;
    onUpdate({ ...b, departments: [...b.departments] });
  };
  emit();
  return subscribeStore(emit);
}

export async function saveBrandingSettings(
  settings: Omit<BrandingSettings, 'updatedAt'>
): Promise<void> {
  const cleanedDepartments = settings.departments
    .map((d) => d.trim().slice(0, 120))
    .filter(Boolean)
    .slice(0, 40);

  if (cleanedDepartments.length === 0) {
    cleanedDepartments.push(DEFAULT_DEPARTMENTS[0]);
  }

  const curr = getState();
  persistState({
    ...curr,
    branding: {
      orgNameEn: settings.orgNameEn.trim().slice(0, 120) || DEFAULT_ORG_NAME_EN,
      orgNameAr: settings.orgNameAr.trim().slice(0, 120) || DEFAULT_ORG_NAME_AR,
      logoDataUrl: (settings.logoDataUrl || '').slice(0, 300000),
      autoApproveUsers: true,
      departments: cleanedDepartments,
      updatedAt: new Date(),
    },
  });
}

export function subscribeRisks(
  onUpdate: (risks: RiskRecord[]) => void,
  _onError?: (error: Error) => void
): Unsubscribe {
  const emit = () => {
    const items = [...getState().risks].sort(
      (a, b) => (b.updatedAt?.getTime() ?? 0) - (a.updatedAt?.getTime() ?? 0)
    );
    onUpdate(items);
  };
  emit();
  return subscribeStore(emit);
}

export function subscribeRiskEvaluations(
  riskId: string,
  onUpdate: (evaluations: RiskEvaluation[]) => void,
  _onError?: (error: Error) => void
): Unsubscribe {
  const emit = () => {
    const list = [...(getState().evaluationsByRisk[riskId] || [])].sort(
      (a, b) => (b.evaluatedAt?.getTime() ?? 0) - (a.evaluatedAt?.getTime() ?? 0)
    );
    onUpdate(list);
  };
  emit();
  return subscribeStore(emit);
}

export function subscribeRiskActions(
  riskId: string,
  onUpdate: (actions: MitigationAction[]) => void,
  _onError?: (error: Error) => void
): Unsubscribe {
  const emit = () => {
    const list = [...(getState().actionsByRisk[riskId] || [])].sort(
      (a, b) => (a.createdAt?.getTime() ?? 0) - (b.createdAt?.getTime() ?? 0)
    );
    onUpdate(list);
  };
  emit();
  return subscribeStore(emit);
}

export function subscribeRiskRatings(
  riskId: string,
  onUpdate: (ratings: RiskRating[]) => void,
  _onError?: (error: Error) => void
): Unsubscribe {
  const emit = () => {
    const list = [...(getState().ratingsByRisk[riskId] || [])].sort(
      (a, b) => (b.updatedAt?.getTime() ?? 0) - (a.updatedAt?.getTime() ?? 0)
    );
    onUpdate(list);
  };
  emit();
  return subscribeStore(emit);
}

export interface CreateRiskInput {
  riskCode: string;
  title: string;
  description: string;
  department: string;
  location: string;
  category: RiskCategory;
  nextReviewDate: string;
  photoDataUrl: string;
  severityPeople: ScaleScore;
  severityProperty: ScaleScore;
  likelihood: ScaleScore;
  initialNotes: string;
  initialAction?: {
    controlMeasure: string;
    controlType?: ControlType;
    assignedToName: string;
    dueDate: string;
  } | null;
}

export async function createRiskWithInitialEval(
  input: CreateRiskInput,
  actor: UserProfile
): Promise<RiskRecord> {
  const curr = getState();
  const riskId = generateDocId('risk');
  const evalId = generateDocId('eval');
  const now = new Date();

  const evalCalc = calculateEvaluation(
    input.severityPeople,
    input.severityProperty,
    input.likelihood
  );
  const avgCalc = computeAverageEvaluation([evalCalc]);

  const existingMax = getMaxRiskCodeNumber(curr.risks);
  const nextNum = Math.max(curr.lastRiskNumber, existingMax, 1000) + 1;
  const allocatedCode = `RSK-${nextNum}`;

  const title = input.title.trim().slice(0, 200);
  const description = input.description.trim().slice(0, 3000);
  const department = input.department.trim().slice(0, 120);
  const location = input.location.trim().slice(0, 200);
  const photoDataUrl = (input.photoDataUrl || '').slice(0, 360000);
  const actorName = actor.displayName.slice(0, 120);
  const actorDept = (actor.department || '').slice(0, 120);
  const notes = input.initialNotes.trim().slice(0, 2000);
  const evaluatorKey = makeEvaluatorKey(actor);

  const createdRisk: RiskRecord = {
    id: riskId,
    riskCode: allocatedCode,
    title,
    description,
    department,
    location,
    category: input.category,
    status: 'open',
    photoDataUrl,
    nextReviewDate: input.nextReviewDate,
    createdByUid: actor.uid,
    createdByName: actorName,
    createdAt: now,
    updatedAt: now,
    initialEval: { ...evalCalc, evaluatedAt: now },
    currentEval: { ...evalCalc, evaluatedAt: now },
    averageEval: { ...avgCalc, updatedAt: now },
  };

  const initialRating: RiskRating = {
    id: evaluatorKey,
    uid: evaluatorKey,
    evaluatorName: actorName,
    evaluatorDepartment: actorDept,
    ...evalCalc,
    notes,
    createdAt: now,
    updatedAt: now,
  };

  const initialEval: RiskEvaluation = {
    id: evalId,
    stage: 'initial',
    ...evalCalc,
    notes,
    nextReviewDate: input.nextReviewDate,
    evaluatedByUid: actor.uid,
    evaluatedByName: actorName,
    evaluatedAt: now,
  };

  const initialActions: MitigationAction[] = [];
  if (
    input.initialAction &&
    input.initialAction.controlMeasure.trim() &&
    input.initialAction.assignedToName.trim() &&
    input.initialAction.dueDate
  ) {
    initialActions.push({
      id: generateDocId('act'),
      controlMeasure: input.initialAction.controlMeasure.trim().slice(0, 500),
      controlType: input.initialAction.controlType,
      assignedToName: input.initialAction.assignedToName.trim().slice(0, 120),
      dueDate: input.initialAction.dueDate,
      status: 'pending',
      evidencePhotoDataUrl: '',
      completedAt: null,
      createdByUid: actor.uid,
      createdAt: now,
    });
  }

  persistState({
    ...curr,
    lastRiskNumber: nextNum,
    risks: [createdRisk, ...curr.risks],
    ratingsByRisk: {
      ...curr.ratingsByRisk,
      [riskId]: [initialRating],
    },
    evaluationsByRisk: {
      ...curr.evaluationsByRisk,
      [riskId]: [initialEval],
    },
    actionsByRisk: {
      ...curr.actionsByRisk,
      [riskId]: initialActions,
    },
  });

  return createdRisk;
}

export async function submitTeamRating(
  riskId: string,
  input: {
    severityPeople: ScaleScore;
    severityProperty: ScaleScore;
    likelihood: ScaleScore;
    notes: string;
  },
  actor: UserProfile
): Promise<{ rating: RiskRating; averageEval: AverageEvalSummary }> {
  const curr = getState();
  const calc = calculateEvaluation(
    input.severityPeople,
    input.severityProperty,
    input.likelihood
  );
  const now = new Date();
  const evaluatorName = actor.displayName.trim().slice(0, 120) || 'Team Member';
  const evaluatorDepartment = (actor.department || '').trim().slice(0, 120);
  const notes = input.notes.trim().slice(0, 2000);
  const evaluatorKey = makeEvaluatorKey({ ...actor, displayName: evaluatorName });

  const existingList = curr.ratingsByRisk[riskId] || [];
  const prevMatch = existingList.find((r) => r.uid === evaluatorKey || r.id === evaluatorKey);

  const rating: RiskRating = {
    id: evaluatorKey,
    uid: evaluatorKey,
    evaluatorName,
    evaluatorDepartment,
    ...calc,
    notes,
    createdAt: prevMatch?.createdAt ?? now,
    updatedAt: now,
  };

  const nextRatings = [
    rating,
    ...existingList.filter((r) => r.uid !== evaluatorKey && r.id !== evaluatorKey),
  ];
  const avgCalc = computeAverageEvaluation(nextRatings);
  const averageEval: AverageEvalSummary = {
    ...avgCalc,
    updatedAt: now,
  };

  persistState({
    ...curr,
    ratingsByRisk: {
      ...curr.ratingsByRisk,
      [riskId]: nextRatings,
    },
    risks: curr.risks.map((r) =>
      r.id === riskId
        ? {
            ...r,
            updatedAt: now,
            averageEval,
          }
        : r
    ),
  });

  return { rating, averageEval };
}

export async function logRiskReEvaluation(
  riskId: string,
  input: {
    stage: 'followup' | 'residual';
    severityPeople: ScaleScore;
    severityProperty: ScaleScore;
    likelihood: ScaleScore;
    notes: string;
    nextReviewDate: string;
    nextStatus?: RiskStatus;
  },
  actor: UserProfile
): Promise<void> {
  const curr = getState();
  const evalCalc = calculateEvaluation(
    input.severityPeople,
    input.severityProperty,
    input.likelihood
  );
  const now = new Date();

  const newEval: RiskEvaluation = {
    id: generateDocId('eval'),
    stage: input.stage,
    ...evalCalc,
    notes: input.notes.trim().slice(0, 2000),
    nextReviewDate: input.nextReviewDate,
    evaluatedByUid: actor.uid,
    evaluatedByName: actor.displayName.slice(0, 120),
    evaluatedAt: now,
  };

  persistState({
    ...curr,
    evaluationsByRisk: {
      ...curr.evaluationsByRisk,
      [riskId]: [newEval, ...(curr.evaluationsByRisk[riskId] || [])],
    },
    risks: curr.risks.map((r) =>
      r.id === riskId
        ? {
            ...r,
            nextReviewDate: input.nextReviewDate,
            ...(input.nextStatus ? { status: input.nextStatus } : {}),
            updatedAt: now,
            currentEval: { ...evalCalc, evaluatedAt: now },
          }
        : r
    ),
  });
}

export async function updateRiskStatus(riskId: string, status: RiskStatus): Promise<void> {
  const curr = getState();
  const now = new Date();
  persistState({
    ...curr,
    risks: curr.risks.map((r) => (r.id === riskId ? { ...r, status, updatedAt: now } : r)),
  });
}

export async function updateRiskDetails(
  riskId: string,
  updates: {
    title: string;
    description: string;
    department: string;
    location: string;
    category: RiskCategory;
    nextReviewDate: string;
    photoDataUrl: string;
  }
): Promise<void> {
  const curr = getState();
  const now = new Date();
  persistState({
    ...curr,
    risks: curr.risks.map((r) =>
      r.id === riskId
        ? {
            ...r,
            title: updates.title.trim().slice(0, 200),
            description: updates.description.trim().slice(0, 3000),
            department: updates.department.trim().slice(0, 120),
            location: updates.location.trim().slice(0, 200),
            category: updates.category,
            nextReviewDate: updates.nextReviewDate,
            photoDataUrl: (updates.photoDataUrl || '').slice(0, 360000),
            updatedAt: now,
          }
        : r
    ),
  });
}

export async function addMitigationAction(
  riskId: string,
  input: {
    controlMeasure: string;
    controlType?: ControlType;
    assignedToName: string;
    dueDate: string;
  },
  actor: UserProfile
): Promise<void> {
  const curr = getState();
  const now = new Date();
  const newAction: MitigationAction = {
    id: generateDocId('act'),
    controlMeasure: input.controlMeasure.trim().slice(0, 500),
    controlType: input.controlType,
    assignedToName: input.assignedToName.trim().slice(0, 120),
    dueDate: input.dueDate,
    status: 'pending',
    evidencePhotoDataUrl: '',
    completedAt: null,
    createdByUid: actor.uid,
    createdAt: now,
  };

  persistState({
    ...curr,
    actionsByRisk: {
      ...curr.actionsByRisk,
      [riskId]: [...(curr.actionsByRisk[riskId] || []), newAction],
    },
  });
}

export async function updateMitigationAction(
  riskId: string,
  actionId: string,
  updates: {
    controlMeasure?: string;
    controlType?: ControlType;
    assignedToName?: string;
    dueDate?: string;
    status?: ActionStatus;
    evidencePhotoDataUrl?: string;
  }
): Promise<void> {
  const curr = getState();
  const now = new Date();
  const list = curr.actionsByRisk[riskId] || [];
  persistState({
    ...curr,
    actionsByRisk: {
      ...curr.actionsByRisk,
      [riskId]: list.map((a) => {
        if (a.id !== actionId) return a;
        return {
          ...a,
          ...(updates.controlMeasure !== undefined
            ? { controlMeasure: updates.controlMeasure.trim().slice(0, 500) }
            : {}),
          ...(updates.controlType !== undefined ? { controlType: updates.controlType } : {}),
          ...(updates.assignedToName !== undefined
            ? { assignedToName: updates.assignedToName.trim().slice(0, 120) }
            : {}),
          ...(updates.dueDate !== undefined ? { dueDate: updates.dueDate } : {}),
          ...(updates.evidencePhotoDataUrl !== undefined
            ? { evidencePhotoDataUrl: updates.evidencePhotoDataUrl.slice(0, 360000) }
            : {}),
          ...(updates.status !== undefined
            ? {
                status: updates.status,
                completedAt: updates.status === 'completed' ? now : null,
              }
            : {}),
        };
      }),
    },
  });
}

export async function renumberDuplicateRiskCodes(
  fixes: DuplicateRiskCodeFix[]
): Promise<void> {
  if (fixes.length === 0) return;
  const curr = getState();
  const now = new Date();
  const fixMap = new Map(fixes.map((f) => [f.id, f.newCode]));
  let highestNewNum = curr.lastRiskNumber;

  for (const fix of fixes) {
    const parsed = parseRiskCodeNumber(fix.newCode);
    if (parsed !== null && parsed > highestNewNum) {
      highestNewNum = parsed;
    }
  }

  persistState({
    ...curr,
    lastRiskNumber: highestNewNum,
    risks: curr.risks.map((r) =>
      fixMap.has(r.id) ? { ...r, riskCode: fixMap.get(r.id)!, updatedAt: now } : r
    ),
  });
}

export async function deleteRiskWithSubcollections(riskId: string): Promise<void> {
  const curr = getState();
  const nextEvals = { ...curr.evaluationsByRisk };
  const nextActions = { ...curr.actionsByRisk };
  const nextRatings = { ...curr.ratingsByRisk };
  delete nextEvals[riskId];
  delete nextActions[riskId];
  delete nextRatings[riskId];

  persistState({
    ...curr,
    risks: curr.risks.filter((r) => r.id !== riskId),
    evaluationsByRisk: nextEvals,
    actionsByRisk: nextActions,
    ratingsByRisk: nextRatings,
  });
}

export async function seedSampleRisksToFirestore(actor: UserProfile): Promise<void> {
  const curr = getState();
  const seeds = getSampleRiskSeeds();
  const now = new Date();
  let seqNum = Math.max(curr.lastRiskNumber, getMaxRiskCodeNumber(curr.risks), 1000);
  const evaluatorKey = makeEvaluatorKey(actor);

  const newRisks: RiskRecord[] = [];
  const nextEvals = { ...curr.evaluationsByRisk };
  const nextActions = { ...curr.actionsByRisk };
  const nextRatings = { ...curr.ratingsByRisk };

  for (const seed of seeds) {
    seqNum += 1;
    const allocatedCode = `RSK-${seqNum}`;
    const riskId = generateDocId('risk');
    const initialCalc = calculateEvaluation(
      seed.initial.severityPeople,
      seed.initial.severityProperty,
      seed.initial.likelihood
    );
    const currentCalc = seed.followup
      ? calculateEvaluation(
          seed.followup.severityPeople,
          seed.followup.severityProperty,
          seed.followup.likelihood
        )
      : initialCalc;
    const avgCalc = computeAverageEvaluation([currentCalc]);

    newRisks.push({
      id: riskId,
      riskCode: allocatedCode,
      title: seed.title,
      description: seed.description,
      department: seed.department,
      location: seed.location,
      category: seed.category,
      status: seed.status,
      photoDataUrl: '',
      nextReviewDate: seed.nextReviewDate,
      createdByUid: actor.uid,
      createdByName: actor.displayName.slice(0, 120),
      createdAt: now,
      updatedAt: now,
      initialEval: { ...initialCalc, evaluatedAt: now },
      currentEval: { ...currentCalc, evaluatedAt: now },
      averageEval: { ...avgCalc, updatedAt: now },
    });

    nextRatings[riskId] = [
      {
        id: evaluatorKey,
        uid: evaluatorKey,
        evaluatorName: actor.displayName.slice(0, 120),
        evaluatorDepartment: (actor.department || '').slice(0, 120),
        ...currentCalc,
        notes: seed.followup ? seed.followup.notes : seed.initial.notes,
        createdAt: now,
        updatedAt: now,
      },
    ];

    const evalList: RiskEvaluation[] = [
      {
        id: generateDocId('eval'),
        stage: 'initial',
        ...initialCalc,
        notes: seed.initial.notes,
        nextReviewDate: seed.nextReviewDate,
        evaluatedByUid: actor.uid,
        evaluatedByName: actor.displayName.slice(0, 120),
        evaluatedAt: now,
      },
    ];
    if (seed.followup) {
      evalList.unshift({
        id: generateDocId('eval'),
        stage: seed.followup.stage,
        ...currentCalc,
        notes: seed.followup.notes,
        nextReviewDate: seed.nextReviewDate,
        evaluatedByUid: actor.uid,
        evaluatedByName: actor.displayName.slice(0, 120),
        evaluatedAt: now,
      });
    }
    nextEvals[riskId] = evalList;

    nextActions[riskId] = seed.actions.map((act) => ({
      id: generateDocId('act'),
      controlMeasure: act.controlMeasure,
      assignedToName: act.assignedToName,
      dueDate: act.dueDate,
      status: act.status,
      evidencePhotoDataUrl: '',
      completedAt: act.status === 'completed' ? now : null,
      createdByUid: actor.uid,
      createdAt: now,
    }));
  }

  persistState({
    ...curr,
    lastRiskNumber: seqNum,
    risks: [...newRisks, ...curr.risks],
    evaluationsByRisk: nextEvals,
    actionsByRisk: nextActions,
    ratingsByRisk: nextRatings,
  });
}

export function exportWorkspaceBackupJson(): string {
  const state = getState();
  return JSON.stringify(state, null, 2);
}

export function importWorkspaceBackupJson(rawJson: string): number {
  const parsed: unknown = JSON.parse(rawJson);
  if (!parsed || typeof parsed !== 'object' || !Array.isArray((parsed as Record<string, unknown>).risks)) {
    throw new Error('INVALID_BACKUP');
  }
  const hydrated = hydrateState(parsed);
  persistState(hydrated);
  return hydrated.risks.length;
}
