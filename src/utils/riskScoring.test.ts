import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMatrixCounts,
  buildRiskRegisterCsv,
  calculateEvaluation,
  computeAverageEvaluation,
  computeAverageRiskTier,
  computeDashboardKPIs,
  computeFinalSeverity,
  computeRiskTier,
  filterRisks,
  formatDecimalScore,
  generateNextRiskCode,
  isDateOverdue,
} from './riskScoring';
import type { RiskRecord, ScaleScore } from '../types/risk';

test('computeFinalSeverity always selects the higher of People and Property severity', () => {
  assert.equal(computeFinalSeverity(5, 1), 5);
  assert.equal(computeFinalSeverity(2, 4), 4);
  assert.equal(computeFinalSeverity(3, 3), 3);
  assert.equal(computeFinalSeverity(1, 2), 2);
});

test('all 25 cells of the 5x5 matrix map to the exact 4 risk tiers', () => {
  const expected: Record<number, 'acceptable' | 'review' | 'high' | 'critical'> = {
    1: 'acceptable',
    2: 'acceptable',
    3: 'acceptable',
    4: 'acceptable',
    5: 'acceptable',
    6: 'acceptable',
    8: 'review',
    9: 'review',
    10: 'review',
    12: 'high',
    15: 'high',
    16: 'critical',
    20: 'critical',
    25: 'critical',
  };

  for (let sev = 1 as ScaleScore; sev <= 5; sev = (sev + 1) as ScaleScore) {
    for (let lik = 1 as ScaleScore; lik <= 5; lik = (lik + 1) as ScaleScore) {
      const ev = calculateEvaluation(sev, 1, lik);
      assert.equal(ev.severityFinal, sev);
      assert.equal(ev.score, sev * lik);
      assert.equal(ev.tier, expected[sev * lik], `Mismatch at sev=${sev}, lik=${lik}`);
    }
  }
});

test('computeRiskTier respects exact boundaries 1-6, 8-10, 12-15, 16-25', () => {
  assert.equal(computeRiskTier(1), 'acceptable');
  assert.equal(computeRiskTier(6), 'acceptable');
  assert.equal(computeRiskTier(8), 'review');
  assert.equal(computeRiskTier(10), 'review');
  assert.equal(computeRiskTier(12), 'high');
  assert.equal(computeRiskTier(15), 'high');
  assert.equal(computeRiskTier(16), 'critical');
  assert.equal(computeRiskTier(25), 'critical');
});

test('computeAverageRiskTier handles decimal averages cleanly across all 4 tiers', () => {
  assert.equal(computeAverageRiskTier(1), 'acceptable');
  assert.equal(computeAverageRiskTier(6.5), 'acceptable');
  assert.equal(computeAverageRiskTier(6.6), 'review');
  assert.equal(computeAverageRiskTier(11.0), 'review');
  assert.equal(computeAverageRiskTier(11.1), 'high');
  assert.equal(computeAverageRiskTier(15.5), 'high');
  assert.equal(computeAverageRiskTier(15.6), 'critical');
  assert.equal(computeAverageRiskTier(25), 'critical');
});

test('computeAverageEvaluation calculates accurate consensus averages across multiple evaluators', () => {
  const ratings = [
    calculateEvaluation(5, 3, 4), // final 5, lik 4 -> score 20
    calculateEvaluation(4, 2, 3), // final 4, lik 3 -> score 12
    calculateEvaluation(3, 4, 3), // final 4, lik 3 -> score 12
  ];
  const avg = computeAverageEvaluation(ratings);
  assert.equal(avg.evaluatorCount, 3);
  assert.equal(avg.avgSeverityPeople, 4);
  assert.equal(avg.avgSeverityProperty, 3);
  assert.equal(avg.avgSeverityFinal, 4.3);
  assert.equal(avg.avgLikelihood, 3.3);
  assert.equal(avg.avgScore, 14.7);
  assert.equal(avg.roundedSeverity, 4);
  assert.equal(avg.roundedLikelihood, 3);
  assert.equal(avg.tier, 'high');
  assert.equal(formatDecimalScore(avg.avgScore), '14.7');
  assert.equal(formatDecimalScore(16.0), '16');
});

test('computeAverageEvaluation preserves true average final severity when people and property are asymmetric', () => {
  const ratings = [
    calculateEvaluation(5, 1, 4), // final 5, score 20
    calculateEvaluation(1, 5, 4), // final 5, score 20
  ];
  const avg = computeAverageEvaluation(ratings);
  assert.equal(avg.avgSeverityPeople, 3);
  assert.equal(avg.avgSeverityProperty, 3);
  assert.equal(avg.avgSeverityFinal, 5);
  assert.equal(avg.avgScore, 20);
  assert.equal(avg.tier, 'critical');
});

test('isDateOverdue detects overdue open risks and ignores closed/completed items', () => {
  assert.equal(isDateOverdue('2026-11-01', 'open', '2026-11-29'), true);
  assert.equal(isDateOverdue('2026-11-29', 'open', '2026-11-29'), false);
  assert.equal(isDateOverdue('2026-12-05', 'in_progress', '2026-11-29'), false);
  assert.equal(isDateOverdue('2026-10-01', 'closed', '2026-11-29'), false);
  assert.equal(isDateOverdue('2026-10-01', 'completed', '2026-11-29'), false);
});

const mockRisks: RiskRecord[] = [
  {
    id: 'r1',
    riskCode: 'RSK-1001',
    title: 'Exposed high-voltage busbar',
    description: 'Panel door interlock broken',
    department: 'Electrical & Utilities',
    location: 'Substation A',
    category: 'Electrical',
    status: 'open',
    photoDataUrl: '',
    nextReviewDate: '2026-11-10',
    createdByUid: 'u1',
    createdByName: 'Admin',
    initialEval: calculateEvaluation(5, 4, 4), // 20 critical
    currentEval: calculateEvaluation(5, 4, 4), // 20 critical
    averageEval: computeAverageEvaluation([
      calculateEvaluation(5, 4, 4), // 20
      calculateEvaluation(4, 4, 4), // 16
    ]), // avg 18 critical, rounded 5 x 4
  },
  {
    id: 'r2',
    riskCode: 'RSK-1002',
    title: 'Solvent vapor accumulation',
    description: 'Fume hood damper sticking',
    department: 'Quality Control Lab',
    location: 'Lab 3',
    category: 'Chemical',
    status: 'in_progress',
    photoDataUrl: '',
    nextReviewDate: '2026-12-15',
    createdByUid: 'u1',
    createdByName: 'Admin',
    initialEval: calculateEvaluation(4, 3, 4), // 16 critical
    currentEval: calculateEvaluation(4, 3, 3), // 12 high
    averageEval: computeAverageEvaluation([
      calculateEvaluation(4, 3, 4), // 16
      calculateEvaluation(4, 3, 3), // 12
      calculateEvaluation(3, 2, 3), // 9
    ]), // avg 12.3 high, rounded 4 x 3
  },
  {
    id: 'r3',
    riskCode: 'RSK-1003',
    title: 'Minor ergonomic bench height issue',
    description: 'Adjusted with anti-fatigue mat',
    department: 'Quality Control Lab',
    location: 'Lab 1',
    category: 'Ergonomic',
    status: 'closed',
    photoDataUrl: '',
    nextReviewDate: '2026-10-01',
    createdByUid: 'u1',
    createdByName: 'Admin',
    initialEval: calculateEvaluation(2, 1, 3), // 6 acceptable
    currentEval: calculateEvaluation(1, 1, 2), // 2 acceptable
  },
];

test('computeDashboardKPIs excludes closed risks and counts critical, high, and overdue accurately', () => {
  const kpis = computeDashboardKPIs(mockRisks, '2026-11-29');
  assert.equal(kpis.totalActive, 2);
  assert.equal(kpis.criticalAlerts, 1);
  assert.equal(kpis.highPriority, 1);
  assert.equal(kpis.overdueFollowups, 1);
});

test('buildMatrixCounts switches cleanly between average, initial, and current residual risk', () => {
  const avgCounts = buildMatrixCounts(mockRisks, 'average');
  assert.equal(avgCounts['5-4'], 1);
  assert.equal(avgCounts['4-3'], 1);

  const initialCounts = buildMatrixCounts(mockRisks, 'initial');
  assert.equal(initialCounts['5-4'], 1);
  assert.equal(initialCounts['4-4'], 1);
  assert.equal(initialCounts['4-3'], undefined);

  const currentCounts = buildMatrixCounts(mockRisks, 'current');
  assert.equal(currentCounts['5-4'], 1);
  assert.equal(currentCounts['4-3'], 1);
  assert.equal(currentCounts['4-4'], undefined);
});

test('filterRisks filters by matrix cell, search query, and dropdown filters', () => {
  const byCell = filterRisks(mockRisks, {
    search: '',
    department: 'all',
    category: 'all',
    status: 'all',
    tier: 'all',
    matrixMode: 'average',
    matrixCell: { severity: 4, likelihood: 3 },
  });
  assert.equal(byCell.length, 1);
  assert.equal(byCell[0].riskCode, 'RSK-1002');

  const bySearch = filterRisks(mockRisks, {
    search: 'busbar',
    department: 'all',
    category: 'all',
    status: 'all',
    tier: 'all',
    matrixMode: 'current',
    matrixCell: null,
  });
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].riskCode, 'RSK-1001');
});

test('generateNextRiskCode increments from highest RSK-NNNN code', () => {
  assert.equal(generateNextRiskCode([]), 'RSK-1001');
  assert.equal(generateNextRiskCode(mockRisks), 'RSK-1004');
});

test('buildRiskRegisterCsv prepends UTF-8 BOM and includes team average columns in EN and AR', () => {
  const csvEn = buildRiskRegisterCsv(mockRisks, 'en');
  assert.equal(csvEn.startsWith('\uFEFF'), true);
  assert.equal(csvEn.includes('Evaluators Count,Avg Severity,Avg Likelihood,Team Average Score'), true);
  assert.equal(csvEn.includes('12.3'), true);

  const csvAr = buildRiskRegisterCsv(mockRisks, 'ar');
  assert.equal(csvAr.startsWith('\uFEFF'), true);
  assert.equal(csvAr.includes('عدد المقيّمين'), true);
  assert.equal(csvAr.includes('متوسط درجة الخطر'), true);
  assert.equal(csvAr.includes('غير مسموح بالعمل'), true);
});
