import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeControlEffectiveness,
  CONTROL_HIERARCHY_ORDER,
  getRecommendedMitigations,
} from './mitigationGuide';
import { findDuplicateRiskCodeFixes } from './riskScoring';
import type { RiskCategory } from '../types/risk';

test('getRecommendedMitigations returns 5 Hierarchy of Controls steps for every category', () => {
  const categories: RiskCategory[] = [
    'Electrical',
    'Chemical',
    'Mechanical',
    'Fire',
    'Ergonomic',
    'Environmental',
    'Other',
  ];
  for (const cat of categories) {
    const playbook = getRecommendedMitigations(cat, 'critical');
    assert.equal(playbook.controls.length, 5);
    assert.deepEqual(
      playbook.controls.map((c) => c.controlType),
      CONTROL_HIERARCHY_ORDER
    );
    assert.ok(playbook.urgencyEn.includes('STOP WORK'));
    assert.ok(playbook.urgencyAr.includes('إيقاف فوري'));
  }
});

test('computeControlEffectiveness accurately calculates reduction percentage and controlled status', () => {
  const controlled = computeControlEffectiveness(20, 6, 2, 2, true);
  assert.equal(controlled.delta, -14);
  assert.equal(controlled.reductionPercent, 70);
  assert.equal(controlled.status, 'controlled');

  const reduced = computeControlEffectiveness(20, 10, 1, 2, true);
  assert.equal(reduced.delta, -10);
  assert.equal(reduced.reductionPercent, 50);
  assert.equal(reduced.status, 'reduced');

  const pending = computeControlEffectiveness(16, 16, 2, 2, false);
  assert.equal(pending.delta, 0);
  assert.equal(pending.status, 'pending_eval');
});

test('findDuplicateRiskCodeFixes preserves earliest RSK-1001 and assigns strictly unique sequential codes', () => {
  const fixes = findDuplicateRiskCodeFixes([
    { id: 'r_old', riskCode: 'RSK-1001', createdAt: new Date('2026-11-01T10:00:00Z') },
    { id: 'r_dup', riskCode: 'RSK-1001', createdAt: new Date('2026-11-02T10:00:00Z') },
    { id: 'r_other', riskCode: 'RSK-1004', createdAt: new Date('2026-11-03T10:00:00Z') },
    { id: 'r_dup2', riskCode: 'RSK-1001', createdAt: new Date('2026-11-04T10:00:00Z') },
  ]);

  assert.equal(fixes.length, 2);
  assert.deepEqual(fixes[0], { id: 'r_dup', oldCode: 'RSK-1001', newCode: 'RSK-1005' });
  assert.deepEqual(fixes[1], { id: 'r_dup2', oldCode: 'RSK-1001', newCode: 'RSK-1006' });
});

test('findDuplicateRiskCodeFixes returns empty array when all codes are unique', () => {
  const fixes = findDuplicateRiskCodeFixes([
    { id: 'r1', riskCode: 'RSK-1001', createdAt: new Date('2026-11-01T10:00:00Z') },
    { id: 'r2', riskCode: 'RSK-1002', createdAt: new Date('2026-11-02T10:00:00Z') },
  ]);
  assert.equal(fixes.length, 0);
});
