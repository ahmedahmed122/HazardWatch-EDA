import type {
  AverageEvalSummary,
  DashboardKPIs,
  EvalSummary,
  Language,
  MatrixCellFilter,
  MatrixMode,
  RiskCategory,
  RiskRating,
  RiskRecord,
  RiskStatus,
  RiskTier,
  ScaleScore,
} from '../types/risk';

export const DEFAULT_LOGO_PATH = '/assets/aistudio/Logo2_04d96f28.png';

export const DEFAULT_DEPARTMENTS: string[] = [
  'Quality Control Lab',
  'Pharmaceutical Operations',
  'Chemical Storage & Warehouse',
  'Facilities & Maintenance',
  'Electrical & Utilities',
  'HSE & Emergency Response',
  'Logistics & Fleet',
  'Administration',
];

export const RISK_CATEGORIES: RiskCategory[] = [
  'Electrical',
  'Chemical',
  'Mechanical',
  'Fire',
  'Ergonomic',
  'Environmental',
  'Other',
];

export const RISK_STATUSES: RiskStatus[] = ['open', 'in_progress', 'monitoring', 'closed'];

export interface SeverityCriterion {
  level: ScaleScore;
  labelEn: string;
  labelAr: string;
  peopleEn: string;
  peopleAr: string;
  propertyEn: string;
  propertyAr: string;
}

export const SEVERITY_CRITERIA: SeverityCriterion[] = [
  {
    level: 5,
    labelEn: 'Very High',
    labelAr: 'خطير جداً',
    peopleEn: 'Multiple fatalities',
    peopleAr: 'وفيات متعددة',
    propertyEn: 'Major destruction and loss ≥50% of affected asset value',
    propertyAr: 'تدمير كبير جداً وخسارة ما لا يقل عن 50% من قيمة الأصول التي تأثرت',
  },
  {
    level: 4,
    labelEn: 'High',
    labelAr: 'عالي',
    peopleEn: 'Permanent disability or single fatality',
    peopleAr: 'إعاقة دائمة ووفاة واحدة',
    propertyEn: 'High damage and loss between 20% and 50% of affected asset value',
    propertyAr: 'ضرر عالٍ وخسارة ما بين 20% إلى 50% من قيمة الأصول التي تأثرت',
  },
  {
    level: 3,
    labelEn: 'Moderate',
    labelAr: 'متوسط',
    peopleEn: 'Major injury that may require hospitalization',
    peopleAr: 'إصابة كبيرة وقد تتطلب دخول المستشفى للعلاج',
    propertyEn: 'Moderate damage and loss between 10% and 25% of affected asset value',
    propertyAr: 'ضرر متوسط وخسارة ما بين 10% إلى 25% من قيمة الأصول التي تأثرت',
  },
  {
    level: 2,
    labelEn: 'Low',
    labelAr: 'ضعيف',
    peopleEn: 'Injury requiring first aid or doctor intervention with quick recovery',
    peopleAr: 'إصابة تتطلب إسعافات أولية أو تدخل طبيب واستعادة الصحة سريعاً',
    propertyEn: 'Minor damage and loss <10% of affected asset value',
    propertyAr: 'ضرر بسيط وخسارة أقل من 10% من قيمة الأصول التي تأثرت',
  },
  {
    level: 1,
    labelEn: 'Nill',
    labelAr: 'لا يوجد',
    peopleEn: 'Very minor injury requiring no first aid',
    peopleAr: 'إصابة بسيطة جداً ولا تحتاج أي إسعافات أولية',
    propertyEn: 'Very minor or insignificant damage',
    propertyAr: 'ضرر بسيط جداً أو غير هام',
  },
];

export interface LikelihoodCriterion {
  level: ScaleScore;
  labelEn: string;
  labelAr: string;
  probabilityEn: string;
  probabilityAr: string;
  descriptionEn: string;
  descriptionAr: string;
}

export const LIKELIHOOD_CRITERIA: LikelihoodCriterion[] = [
  {
    level: 5,
    labelEn: 'Almost Certain',
    labelAr: 'شبه مؤكد',
    probabilityEn: '>90%',
    probabilityAr: 'أكثر من 90%',
    descriptionEn: 'If the activity continues without control measure, it is almost certain that the accident will occur',
    descriptionAr: 'في حالة استمرارية العمل بدون وجود تدابير تحكم، سوف تحدث حادثة بشكلٍ شبه مؤكد',
  },
  {
    level: 4,
    labelEn: 'Likely',
    labelAr: 'مرجح',
    probabilityEn: '60%–90%',
    probabilityAr: 'من 60% إلى 90%',
    descriptionEn: 'If the activity continues without introducing control measures an accident is likely to happen',
    descriptionAr: 'في حالة استمرارية العمل بدون وجود تدابير تحكم، غالباً سوف تحدث حادثة',
  },
  {
    level: 3,
    labelEn: 'Possible',
    labelAr: 'محتمل',
    probabilityEn: '35%–60%',
    probabilityAr: 'من 35% إلى 60%',
    descriptionEn: 'An accident may happen if other factors precipitate',
    descriptionAr: 'ممكن تحدث حادثة في حالة وجود عوامل أخرى مترسبة تساهم في ذلك',
  },
  {
    level: 2,
    labelEn: 'Unlikely',
    labelAr: 'بعيد الاحتمال',
    probabilityEn: '10%–35%',
    probabilityAr: 'من 10% إلى 35%',
    descriptionEn: 'Any incident where the probability is low',
    descriptionAr: 'ممكن تحدث حادثة ولكن بإحتمالية منخفضة',
  },
  {
    level: 1,
    labelEn: 'Rarely',
    labelAr: 'نادر الحدوث',
    probabilityEn: '<10%',
    probabilityAr: 'أقل من 10%',
    descriptionEn: 'There is no risk present, and if there is possibility; it is very rare',
    descriptionAr: 'لا يوجد احتمالية وإن وُجدت فهي ضئيلة جداً',
  },
];

export interface TierMeta {
  tier: RiskTier;
  bgHex: string;
  textHex: string;
  borderHex: string;
  badgeBgClass: string;
  badgeTextClass: string;
  labelEn: string;
  labelAr: string;
  shortEn: string;
  shortAr: string;
  minScore: number;
  maxScore: number;
}

export const TIER_CONFIG: Record<RiskTier, TierMeta> = {
  acceptable: {
    tier: 'acceptable',
    bgHex: '#16A34A',
    textHex: '#FFFFFF',
    borderHex: '#15803D',
    badgeBgClass: 'bg-[#16A34A]',
    badgeTextClass: 'text-white',
    labelEn: 'Risk acceptable',
    labelAr: 'مقبول',
    shortEn: 'Acceptable',
    shortAr: 'مقبول',
    minScore: 1,
    maxScore: 6,
  },
  review: {
    tier: 'review',
    bgHex: '#BAE6FD',
    textHex: '#0C4A6E',
    borderHex: '#7DD3FC',
    badgeBgClass: 'bg-[#BAE6FD]',
    badgeTextClass: 'text-[#0C4A6E]',
    labelEn: 'Review at appropriate time',
    labelAr: 'مراجعة في الوقت المناسب',
    shortEn: 'Review',
    shortAr: 'مراجعة',
    minScore: 8,
    maxScore: 10,
  },
  high: {
    tier: 'high',
    bgHex: '#FACC15',
    textHex: '#422006',
    borderHex: '#EAB308',
    badgeBgClass: 'bg-[#FACC15]',
    badgeTextClass: 'text-[#422006]',
    labelEn: 'High priority',
    labelAr: 'أولوية عالية',
    shortEn: 'High Priority',
    shortAr: 'أولوية عالية',
    minScore: 12,
    maxScore: 15,
  },
  critical: {
    tier: 'critical',
    bgHex: '#DC2626',
    textHex: '#FFFFFF',
    borderHex: '#B91C1C',
    badgeBgClass: 'bg-[#DC2626]',
    badgeTextClass: 'text-white',
    labelEn: 'Operation not permissible',
    labelAr: 'غير مسموح بالعمل',
    shortEn: 'Stop Work',
    shortAr: 'غير مسموح بالعمل',
    minScore: 16,
    maxScore: 25,
  },
};

export function clampScaleScore(value: number): ScaleScore {
  const rounded = Math.round(value);
  if (rounded <= 1) return 1;
  if (rounded >= 5) return 5;
  return rounded as ScaleScore;
}

export function computeFinalSeverity(
  severityPeople: ScaleScore,
  severityProperty: ScaleScore
): ScaleScore {
  return Math.max(severityPeople, severityProperty) as ScaleScore;
}

export function computeRiskTier(score: number): RiskTier {
  if (score <= 6) return 'acceptable';
  if (score <= 10) return 'review';
  if (score <= 15) return 'high';
  return 'critical';
}

export function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

export function computeAverageRiskTier(avgScore: number): RiskTier {
  if (avgScore <= 6.5) return 'acceptable';
  if (avgScore <= 11.0) return 'review';
  if (avgScore <= 15.5) return 'high';
  return 'critical';
}

export function formatDecimalScore(score: number): string {
  const rounded = roundOneDecimal(score);
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function calculateEvaluation(
  severityPeople: ScaleScore,
  severityProperty: ScaleScore,
  likelihood: ScaleScore
): Omit<EvalSummary, 'evaluatedAt'> {
  const severityFinal = computeFinalSeverity(severityPeople, severityProperty);
  const score = severityFinal * likelihood;
  const tier = computeRiskTier(score);
  return {
    severityPeople,
    severityProperty,
    severityFinal,
    likelihood,
    score,
    tier,
  };
}

export function computeAverageEvaluation(
  ratings: Pick<
    RiskRating,
    'severityPeople' | 'severityProperty' | 'severityFinal' | 'likelihood' | 'score'
  >[]
): Omit<AverageEvalSummary, 'updatedAt'> {
  if (ratings.length === 0) {
    throw new Error('Cannot compute average evaluation from an empty ratings list.');
  }
  const n = ratings.length;
  let sumPeople = 0;
  let sumProperty = 0;
  let sumFinal = 0;
  let sumLikelihood = 0;
  let sumScore = 0;

  for (const r of ratings) {
    sumPeople += r.severityPeople;
    sumProperty += r.severityProperty;
    sumFinal += r.severityFinal;
    sumLikelihood += r.likelihood;
    sumScore += r.score;
  }

  const avgSeverityPeople = roundOneDecimal(sumPeople / n);
  const avgSeverityProperty = roundOneDecimal(sumProperty / n);
  const avgSeverityFinal = roundOneDecimal(sumFinal / n);
  const avgLikelihood = roundOneDecimal(sumLikelihood / n);
  const avgScore = roundOneDecimal(sumScore / n);
  const roundedSeverity = clampScaleScore(avgSeverityFinal);
  const roundedLikelihood = clampScaleScore(avgLikelihood);
  const tier = computeAverageRiskTier(avgScore);

  return {
    evaluatorCount: n,
    avgSeverityPeople,
    avgSeverityProperty,
    avgSeverityFinal,
    avgLikelihood,
    avgScore,
    roundedSeverity,
    roundedLikelihood,
    tier,
  };
}

export interface EffectiveRiskMetrics {
  score: number;
  displayScore: string;
  severity: ScaleScore;
  likelihood: ScaleScore;
  tier: RiskTier;
  evaluatorCount: number;
}

export function getEffectiveRiskMetrics(
  risk: RiskRecord,
  mode: MatrixMode = 'average'
): EffectiveRiskMetrics {
  if (mode === 'initial') {
    return {
      score: risk.initialEval.score,
      displayScore: String(risk.initialEval.score),
      severity: risk.initialEval.severityFinal,
      likelihood: risk.initialEval.likelihood,
      tier: risk.initialEval.tier,
      evaluatorCount: risk.averageEval?.evaluatorCount ?? 1,
    };
  }
  if (mode === 'current') {
    return {
      score: risk.currentEval.score,
      displayScore: String(risk.currentEval.score),
      severity: risk.currentEval.severityFinal,
      likelihood: risk.currentEval.likelihood,
      tier: risk.currentEval.tier,
      evaluatorCount: risk.averageEval?.evaluatorCount ?? 1,
    };
  }
  if (risk.averageEval && risk.averageEval.evaluatorCount > 0) {
    return {
      score: risk.averageEval.avgScore,
      displayScore: formatDecimalScore(risk.averageEval.avgScore),
      severity: risk.averageEval.roundedSeverity,
      likelihood: risk.averageEval.roundedLikelihood,
      tier: risk.averageEval.tier,
      evaluatorCount: risk.averageEval.evaluatorCount,
    };
  }
  return {
    score: risk.currentEval.score,
    displayScore: String(risk.currentEval.score),
    severity: risk.currentEval.severityFinal,
    likelihood: risk.currentEval.likelihood,
    tier: risk.currentEval.tier,
    evaluatorCount: 1,
  };
}

export function getTodayIsoDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysIsoDate(days: number, now: Date = new Date()): string {
  const copy = new Date(now.getTime());
  copy.setDate(copy.getDate() + days);
  return getTodayIsoDate(copy);
}

export function isDateOverdue(isoDate: string, status: RiskStatus | 'pending' | 'in_progress' | 'completed', referenceIsoDate: string = getTodayIsoDate()): boolean {
  if (!isoDate || status === 'closed' || status === 'completed') {
    return false;
  }
  return isoDate < referenceIsoDate;
}

export function computeDashboardKPIs(
  risks: RiskRecord[],
  referenceIsoDate: string = getTodayIsoDate()
): DashboardKPIs {
  const active = risks.filter((r) => r.status !== 'closed');
  return {
    totalActive: active.length,
    criticalAlerts: active.filter((r) => getEffectiveRiskMetrics(r, 'average').tier === 'critical')
      .length,
    highPriority: active.filter((r) => getEffectiveRiskMetrics(r, 'average').tier === 'high')
      .length,
    overdueFollowups: active.filter((r) =>
      isDateOverdue(r.nextReviewDate, r.status, referenceIsoDate)
    ).length,
  };
}

export interface RiskFilterCriteria {
  search: string;
  department: string;
  category: string;
  status: string;
  tier: string;
  matrixMode: MatrixMode;
  matrixCell: MatrixCellFilter | null;
}

export function filterRisks(risks: RiskRecord[], criteria: RiskFilterCriteria): RiskRecord[] {
  const q = criteria.search.trim().toLowerCase();
  return risks.filter((risk) => {
    const modeMetrics = getEffectiveRiskMetrics(risk, criteria.matrixMode);

    if (criteria.matrixCell) {
      if (
        modeMetrics.severity !== criteria.matrixCell.severity ||
        modeMetrics.likelihood !== criteria.matrixCell.likelihood
      ) {
        return false;
      }
    }

    if (criteria.department && criteria.department !== 'all' && risk.department !== criteria.department) {
      return false;
    }

    if (criteria.category && criteria.category !== 'all' && risk.category !== criteria.category) {
      return false;
    }

    if (criteria.status && criteria.status !== 'all' && risk.status !== criteria.status) {
      return false;
    }

    if (criteria.tier && criteria.tier !== 'all' && modeMetrics.tier !== criteria.tier) {
      return false;
    }

    if (q) {
      const haystack = `${risk.riskCode} ${risk.title} ${risk.description} ${risk.department} ${risk.location} ${risk.category}`.toLowerCase();
      if (!haystack.includes(q)) {
        return false;
      }
    }

    return true;
  });
}

export function buildMatrixCounts(
  risks: RiskRecord[],
  mode: MatrixMode,
  includeClosed: boolean = false
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const risk of risks) {
    if (!includeClosed && risk.status === 'closed') continue;
    const m = getEffectiveRiskMetrics(risk, mode);
    const key = `${m.severity}-${m.likelihood}`;
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

export function parseRiskCodeNumber(riskCode: string): number | null {
  const match = /^RSK-(\d+)$/.exec((riskCode || '').trim());
  if (!match) return null;
  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) ? parsed : null;
}

export function getMaxRiskCodeNumber(
  existingRisks: Pick<RiskRecord, 'riskCode'>[]
): number {
  let maxNum = 1000;
  for (const r of existingRisks) {
    const parsed = parseRiskCodeNumber(r.riskCode);
    if (parsed !== null && parsed > maxNum) {
      maxNum = parsed;
    }
  }
  return maxNum;
}

export function generateNextRiskCode(
  existingRisks: Pick<RiskRecord, 'riskCode'>[]
): string {
  return `RSK-${getMaxRiskCodeNumber(existingRisks) + 1}`;
}

export interface DuplicateRiskCodeFix {
  id: string;
  oldCode: string;
  newCode: string;
}

/**
 * Detects risks that share the same riskCode (e.g., two RSK-1001 records),
 * preserves the earliest-created record's code, and assigns unique sequential
 * RSK-NNNN codes strictly above all currently used numbers to each duplicate.
 */
export function findDuplicateRiskCodeFixes(
  risks: Pick<RiskRecord, 'id' | 'riskCode' | 'createdAt'>[]
): DuplicateRiskCodeFix[] {
  const byCode = new Map<string, Pick<RiskRecord, 'id' | 'riskCode' | 'createdAt'>[]>();
  for (const r of risks) {
    const code = (r.riskCode || '').trim();
    if (!code) continue;
    const list = byCode.get(code) || [];
    list.push(r);
    byCode.set(code, list);
  }

  let nextNum = getMaxRiskCodeNumber(risks);
  const fixes: DuplicateRiskCodeFix[] = [];

  for (const [code, group] of byCode.entries()) {
    if (group.length <= 1) continue;
    const sorted = [...group].sort((a, b) => {
      const ta = a.createdAt?.getTime() ?? Number.MAX_SAFE_INTEGER;
      const tb = b.createdAt?.getTime() ?? Number.MAX_SAFE_INTEGER;
      if (ta !== tb) return ta - tb;
      return a.id.localeCompare(b.id);
    });
    // Keep index 0 with the original code; renumber all subsequent duplicates
    for (let i = 1; i < sorted.length; i += 1) {
      nextNum += 1;
      fixes.push({
        id: sorted[i].id,
        oldCode: code,
        newCode: `RSK-${nextNum}`,
      });
    }
  }

  return fixes;
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value == null ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildRiskRegisterCsv(risks: RiskRecord[], lang: Language): string {
  const headers =
    lang === 'ar'
      ? [
          'رمز الخطر',
          'عنوان الخطر',
          'القسم',
          'الموقع',
          'الفئة',
          'الحالة',
          'عدد المقيّمين',
          'متوسط الشدة',
          'متوسط الاحتمالية',
          'متوسط درجة الخطر',
          'مستوى الخطر (المتوسط)',
          'الدرجة الأولية',
          'الدرجة الحالية (المراجعة)',
          'تاريخ المراجعة القادمة',
          'أُنشئ بواسطة',
        ]
      : [
          'Risk Code',
          'Title',
          'Department',
          'Location',
          'Category',
          'Status',
          'Evaluators Count',
          'Avg Severity',
          'Avg Likelihood',
          'Team Average Score',
          'Consensus Risk Tier',
          'Initial Score',
          'Current Review Score',
          'Next Review Date',
          'Reported By',
        ];

  const rows = risks.map((r) => {
    const avg = r.averageEval;
    const eff = getEffectiveRiskMetrics(r, 'average');
    const tierMeta = TIER_CONFIG[eff.tier];
    return [
      r.riskCode,
      r.title,
      r.department,
      r.location,
      r.category,
      r.status,
      eff.evaluatorCount,
      avg ? formatDecimalScore(avg.avgSeverityFinal) : r.currentEval.severityFinal,
      avg ? formatDecimalScore(avg.avgLikelihood) : r.currentEval.likelihood,
      eff.displayScore,
      lang === 'ar' ? tierMeta.labelAr : tierMeta.labelEn,
      r.initialEval.score,
      r.currentEval.score,
      r.nextReviewDate,
      r.createdByName,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  // UTF-8 BOM for Arabic Excel compatibility
  return '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}
