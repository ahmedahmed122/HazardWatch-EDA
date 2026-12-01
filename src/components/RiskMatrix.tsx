import { X } from 'lucide-react';
import type { MatrixCellFilter, MatrixMode, ScaleScore } from '../types/risk';
import {
  computeRiskTier,
  LIKELIHOOD_CRITERIA,
  SEVERITY_CRITERIA,
  TIER_CONFIG,
} from '../utils/riskScoring';
import { useLanguage } from '../context/LanguageContext';

interface RiskMatrixProps {
  counts: Record<string, number>;
  mode: MatrixMode;
  selectedCell: MatrixCellFilter | null;
  onModeChange: (mode: MatrixMode) => void;
  onSelectCell: (cell: MatrixCellFilter | null) => void;
}

// Columns: Severity 1 (Nill) -> 5 (Very High)
const SEVERITY_COLS = [...SEVERITY_CRITERIA].sort((a, b) => a.level - b.level);
// Rows: Likelihood 5 (Almost Certain) -> 1 (Rarely)
const LIKELIHOOD_ROWS = [...LIKELIHOOD_CRITERIA].sort((a, b) => b.level - a.level);

export function RiskMatrix({
  counts,
  mode,
  selectedCell,
  onModeChange,
  onSelectCell,
}: RiskMatrixProps) {
  const { lang, isRtl, t } = useLanguage();

  function handleCellClick(severity: ScaleScore, likelihood: ScaleScore) {
    if (
      selectedCell &&
      selectedCell.severity === severity &&
      selectedCell.likelihood === likelihood
    ) {
      onSelectCell(null);
    } else {
      onSelectCell({ severity, likelihood });
    }
  }

  return (
    <section
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 print-break-inside-avoid"
      aria-labelledby="risk-matrix-heading"
    >
      {/* Header & Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
        <div>
          <h2 id="risk-matrix-heading" className="text-base sm:text-lg font-bold text-slate-900">
            {t.dashboard.matrixTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {t.dashboard.matrixSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap no-print">
          <div
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200"
            role="group"
            aria-label="Matrix evaluation mode"
          >
            <button
              type="button"
              onClick={() => onModeChange('average')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'average'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.dashboard.toggleAverage}
            </button>
            <button
              type="button"
              onClick={() => onModeChange('initial')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'initial'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.dashboard.toggleInitial}
            </button>
            <button
              type="button"
              onClick={() => onModeChange('current')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'current'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.dashboard.toggleCurrent}
            </button>
          </div>
        </div>
      </div>

      {/* Active Cell Filter Notice */}
      {selectedCell && (
        <div className="mb-4 px-3.5 py-2.5 bg-slate-900 text-white rounded-lg flex items-center justify-between gap-3 text-xs sm:text-sm no-print">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold">{t.dashboard.activeFilterCell}:</span>
            <span className="font-mono-tabular">
              {t.detail.finalSevShort} {selectedCell.severity} × {t.detail.likelihoodShort}{' '}
              {selectedCell.likelihood} = {selectedCell.severity * selectedCell.likelihood}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSelectCell(null)}
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/15 hover:bg-white/25 rounded text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>{t.dashboard.clearCellFilter}</span>
          </button>
        </div>
      )}

      {/* 5x5 Color Map Grid */}
      <div className="overflow-x-auto pb-1">
        <div className="min-w-[680px]">
          {/* Top Severity Axis Banner */}
          <div className="grid grid-cols-[150px_repeat(5,minmax(0,1fr))] gap-1.5 mb-1.5">
            <div className="flex items-end justify-center pb-1 text-xs font-bold text-slate-500">
              {t.dashboard.likelihoodAxis} ↓ / {t.dashboard.severityAxis} {isRtl ? '←' : '→'}
            </div>
            <div className="col-span-5 bg-slate-100 border border-slate-200 rounded-md py-1.5 text-center text-xs font-bold text-slate-800">
              {lang === 'ar'
                ? 'مدى / مستوى الخطورة — SEVERITY'
                : 'SEVERITY — مدى / مستوى الخطورة'}
            </div>
          </div>

          {/* Severity Column Headers (1 -> 5) */}
          <div className="grid grid-cols-[150px_repeat(5,minmax(0,1fr))] gap-1.5 mb-1.5">
            <div className="bg-slate-100 border border-slate-200 rounded-md p-2 flex items-center justify-center text-xs font-bold text-slate-700 text-center">
              {lang === 'ar' ? 'احتمالية الحدوث' : 'Likelihood'}
            </div>
            {SEVERITY_COLS.map((sev) => (
              <div
                key={sev.level}
                className="bg-slate-100 border border-slate-200 rounded-md p-2 text-center"
              >
                <div className="text-xs font-bold text-slate-900">
                  {lang === 'ar' ? sev.labelAr : sev.labelEn}
                </div>
                <div className="text-[11px] text-slate-500 font-mono-tabular">
                  ({sev.level}) {lang === 'ar' ? sev.labelEn : sev.labelAr}
                </div>
              </div>
            ))}
          </div>

          {/* Likelihood Rows (5 -> 1) */}
          <div className="space-y-1.5">
            {LIKELIHOOD_ROWS.map((lik) => (
              <div
                key={lik.level}
                className="grid grid-cols-[150px_repeat(5,minmax(0,1fr))] gap-1.5"
              >
                {/* Row Header */}
                <div className="bg-slate-100 border border-slate-200 rounded-md p-2 flex flex-col justify-center text-center">
                  <div className="text-xs font-bold text-slate-900">
                    {lang === 'ar' ? lik.labelAr : lik.labelEn}
                  </div>
                  <div className="text-[11px] text-slate-600 font-mono-tabular">
                    ({lik.level}) {lang === 'ar' ? lik.probabilityAr : lik.probabilityEn}
                  </div>
                </div>

                {/* 5 Score Cells */}
                {SEVERITY_COLS.map((sev) => {
                  const score = sev.level * lik.level;
                  const tier = computeRiskTier(score);
                  const meta = TIER_CONFIG[tier];
                  const cellKey = `${sev.level}-${lik.level}`;
                  const count = counts[cellKey] ?? 0;
                  const isSelected =
                    selectedCell?.severity === sev.level &&
                    selectedCell?.likelihood === lik.level;
                  const isDimmed = selectedCell !== null && !isSelected;

                  return (
                    <button
                      key={cellKey}
                      type="button"
                      data-testid={`matrix-cell-${sev.level}-${lik.level}`}
                      onClick={() => handleCellClick(sev.level, lik.level)}
                      aria-pressed={isSelected}
                      aria-label={`Severity ${sev.level} (${sev.labelEn}), Likelihood ${lik.level} (${lik.labelEn}), Score ${score}, ${meta.labelEn}, ${count} ${t.common.risksUnit}`}
                      style={{
                        backgroundColor: meta.bgHex,
                        color: meta.textHex,
                        borderColor: isSelected ? '#0F172A' : meta.borderHex,
                      }}
                      className={`relative rounded-md border p-2.5 min-h-[78px] flex flex-col items-center justify-center text-center transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
                        isSelected
                          ? 'ring-2 ring-slate-900 ring-offset-1 scale-[1.01] z-10'
                          : 'hover:brightness-95'
                      } ${isDimmed ? 'opacity-45' : 'opacity-100'}`}
                    >
                      {/* Risk Count Badge (Top Corner) */}
                      {count > 0 && (
                        <span
                          data-testid={`matrix-count-${sev.level}-${lik.level}`}
                          className="absolute top-1.5 end-1.5 min-w-[24px] h-6 px-1.5 rounded-full bg-slate-950 text-white text-xs font-bold font-mono-tabular inline-flex items-center justify-center shadow-xs"
                        >
                          {count}
                        </span>
                      )}

                      <span className="text-base font-bold font-mono-tabular leading-none">
                        {score}
                      </span>
                      <span className="text-[11px] font-semibold leading-tight mt-1.5">
                        {lang === 'ar' ? meta.labelAr : meta.labelEn}
                      </span>
                      <span className="text-[10px] opacity-85 leading-tight mt-0.5">
                        {lang === 'ar' ? meta.labelEn : meta.labelAr}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4-Tier Legend Footer */}
      <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-700">
        {(['acceptable', 'review', 'high', 'critical'] as const).map((tierKey) => {
          const meta = TIER_CONFIG[tierKey];
          return (
            <div key={tierKey} className="flex items-center gap-2">
              <span
                className="h-3.5 w-3.5 rounded-xs border shrink-0"
                style={{ backgroundColor: meta.bgHex, borderColor: meta.borderHex }}
                aria-hidden="true"
              />
              <span className="font-mono-tabular font-semibold">
                {meta.minScore}–{meta.maxScore}
              </span>
              <span>{lang === 'ar' ? meta.labelAr : meta.labelEn}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
