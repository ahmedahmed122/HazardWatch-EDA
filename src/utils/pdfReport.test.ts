import test from 'node:test';
import assert from 'node:assert/strict';
import { computePdfPaginationPlan } from './pdfReport';

test('computePdfPaginationPlan fits a compact landscape capture on 1 A4 page', () => {
  const plan = computePdfPaginationPlan(2200, 1200, 'landscape', 10);
  assert.equal(plan.pageWidthMm, 297);
  assert.equal(plan.pageHeightMm, 210);
  assert.equal(plan.contentWidthMm, 277);
  assert.equal(plan.contentHeightMm, 190);
  assert.equal(plan.pages.length, 1);
  assert.equal(plan.pages[0].srcY, 0);
  assert.equal(plan.pages[0].srcHeight, 1200);
});

test('computePdfPaginationPlan splits tall captures cleanly across multiple A4 pages without data loss', () => {
  const plan = computePdfPaginationPlan(2000, 5000, 'portrait', 10);
  assert.equal(plan.pageWidthMm, 210);
  assert.equal(plan.pageHeightMm, 297);
  assert.equal(plan.pages.length, 2);

  const totalCoveredHeight = plan.pages.reduce((sum, p) => sum + p.srcHeight, 0);
  assert.equal(totalCoveredHeight, 5000);
  assert.equal(plan.pages[0].srcY, 0);
  assert.equal(plan.pages[1].srcY, plan.pages[0].srcHeight);
});

test('computePdfPaginationPlan returns empty pages for zero dimensions', () => {
  const plan = computePdfPaginationPlan(0, 0, 'landscape', 10);
  assert.equal(plan.pages.length, 0);
});
