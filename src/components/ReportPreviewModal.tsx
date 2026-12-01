import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Download, Loader2, Printer, X } from 'lucide-react';
import type {
  BrandingSettings,
  DashboardKPIs,
  MatrixMode,
  MitigationAction,
  RiskEvaluation,
  RiskRating,
  RiskRecord,
} from '../types/risk';
import {
  computeAverageEvaluation,
  computeRiskTier,
  formatDecimalScore,
  getEffectiveRiskMetrics,
  getTodayIsoDate,
  LIKELIHOOD_CRITERIA,
  SEVERITY_CRITERIA,
  TIER_CONFIG,
} from '../utils/riskScoring';
import { CONTROL_TYPE_META } from '../utils/mitigationGuide';
import { exportElementToPdf, resolveImageToDataUrl } from '../utils/pdfReport';
import { useLanguage } from '../context/LanguageContext';
import { BrandLogo } from './BrandLogo';

interface RegisterReportProps {
  mode: 'register';
  branding: BrandingSettings;
  risks: RiskRecord[];
  kpis: DashboardKPIs;
  matrixCounts: Record<string, number>;
  matrixMode: MatrixMode;
  onClose: () => void;
}

interface DetailReportProps {
  mode: 'detail';
  branding: BrandingSettings;
  risk: RiskRecord;
  ratings: RiskRating[];
  evaluations: RiskEvaluation[];
  actions: MitigationAction[];
  onClose: () => void;
}

type ReportPreviewModalProps = RegisterReportProps | DetailReportProps;

const SEVERITY_COLS = [...SEVERITY_CRITERIA].sort((a, b) => a.level - b.level);
const LIKELIHOOD_ROWS = [...LIKELIHOOD_CRITERIA].sort((a, b) => b.level - a.level);

export function ReportPreviewModal(props: ReportPreviewModalProps) {
  const { lang, isRtl, t } = useLanguage();
  const dir = isRtl ? 'rtl' : 'ltr';
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const [resolvedLogo, setResolvedLogo] = useState(props.branding.logoDataUrl);
  const [generating, setGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const todayIso = getTodayIsoDate();
  const orgName = lang === 'ar' ? props.branding.orgNameAr : props.branding.orgNameEn;

  useEffect(() => {
    document.body.classList.add('printing-report-modal');
    return () => {
      document.body.classList.remove('printing-report-modal');
    };
  }, []);

  useEffect(() => {
    let active = true;
    resolveImageToDataUrl(props.branding.logoDataUrl).then((dataUrl) => {
      if (active) setResolvedLogo(dataUrl);
    });
    return () => {
      active = false;
    };
  }, [props.branding.logoDataUrl]);

  const detailAverage = useMemo(() => {
    if (props.mode !== 'detail') return null;
    if (props.ratings.length > 0) return computeAverageEvaluation(props.ratings);
    if (props.risk.averageEval && props.risk.averageEval.evaluatorCount > 0) {
      return props.risk.averageEval;
    }
    return computeAverageEvaluation([props.risk.currentEval]);
  }, [props]);

  async function handleDownloadPdf() {
    if (!sheetRef.current) return;
    setStatusMessage(null);
    setGenerating(true);
    try {
      const filename =
        props.mode === 'register'
          ? `hazardwatch-risk-report-${todayIso}.pdf`
          : `hazardwatch-risk-${props.risk.riskCode}-${todayIso}.pdf`;
      await exportElementToPdf(sheetRef.current, {
        filename,
        orientation: props.mode === 'register' ? 'landscape' : 'portrait',
        marginMm: 10,
      });
      setStatusMessage({ type: 'success', text: t.dashboard.pdfSuccessMsg });
    } catch (err) {
      console.error('PDF generation failed:', err);
      setStatusMessage({ type: 'error', text: t.dashboard.pdfErrorMsg });
    } finally {
      setGenerating(false);
    }
  }

  function handlePrint() {
    try {
      window.print();
    } catch {
      // Sandboxed iframe may block window.print(); Download PDF remains the primary reliable export
    }
  }

  function formatDate(d?: Date | null): string {
    if (!d) return '—';
    return d.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-preview-title"
    >
      <div className="bg-slate-100 border border-slate-300 rounded-2xl w-full max-w-6xl max-h-[94vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Modal Action Bar (hidden during print) */}
        <div className="bg-white border-b border-slate-200 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 no-print shrink-0">
          <div>
            <h2 id="report-preview-title" className="text-base sm:text-lg font-bold text-slate-900">
              {t.dashboard.reportModalTitle}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{t.dashboard.printHintNote}</p>
          </div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => void handleDownloadPdf()}
              disabled={generating}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              {generating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              <span>{generating ? t.dashboard.downloadingPdfBtn : t.dashboard.downloadPdfBtn}</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="h-4 w-4 text-slate-600" />
              <span>{t.dashboard.printNowBtn}</span>
            </button>
            <button
              type="button"
              onClick={props.onClose}
              aria-label={t.common.close}
              className="p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 rounded-lg cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Status Feedback Banner */}
        {statusMessage && (
          <div
            role={statusMessage.type === 'error' ? 'alert' : 'status'}
            data-testid={
              statusMessage.type === 'success' ? 'pdf-export-success' : 'pdf-export-error'
            }
            className={`px-5 py-2.5 text-xs sm:text-sm font-semibold flex items-center gap-2 border-b no-print shrink-0 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                : 'bg-red-50 text-red-800 border-red-200'
            }`}
          >
            {statusMessage.type === 'success' && (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Scrollable Printable Report Sheet Container */}
        <div className="flex-1 overflow-auto p-4 sm:p-6">
          <div
            ref={sheetRef}
            dir={dir}
            className={`printable-report-sheet bg-white text-slate-900 border border-slate-200 rounded-xl p-6 sm:p-8 mx-auto space-y-6 ${
              props.mode === 'register' ? 'min-w-[920px] max-w-[1120px]' : 'max-w-[840px]'
            }`}
          >
            {/* Branded Report Header */}
            <header className="pb-4 border-b-2 border-slate-900 flex items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <BrandLogo logoUrl={resolvedLogo} orgName={orgName} size="lg" />
                <div>
                  <div className="text-lg font-bold text-slate-900 leading-snug">
                    {t.appName}
                    {orgName && !orgName.toLowerCase().includes('hazardwatch')
                      ? ` — ${orgName.replace(/\s*[—-]\s*HSE\b/i, '')}`
                      : orgName && orgName.toLowerCase() !== 'hazardwatch'
                        ? ` — ${orgName.replace(/^HazardWatch\s*[—-]\s*/i, '')}`
                        : ''}
                  </div>
                  <div className="text-sm font-semibold text-slate-600">
                    {props.mode === 'register'
                      ? t.dashboard.printHeaderTitle
                      : `${t.dashboard.singleRiskReportTitle} — ${props.risk.riskCode}`}
                  </div>
                </div>
              </div>
              <div className="text-end text-xs text-slate-600 font-mono-tabular space-y-0.5 shrink-0">
                <div>
                  {t.dashboard.printGeneratedAt}: {todayIso}
                </div>
                {props.mode === 'register' && (
                  <div>
                    {t.dashboard.printTotalRecords}: {props.risks.length}
                  </div>
                )}
                {props.mode === 'detail' && (
                  <div className="font-sans font-semibold text-slate-800">
                    {t.statuses[props.risk.status]}
                  </div>
                )}
              </div>
            </header>

            {props.mode === 'register' ? (
              <>
                {/* Executive KPI Strip */}
                <div className="grid grid-cols-4 gap-3">
                  <div className="border border-slate-200 rounded-lg p-3">
                    <div className="text-[11px] font-semibold text-slate-500">
                      {t.dashboard.kpiActive}
                    </div>
                    <div className="mt-1 text-2xl font-bold text-slate-900 font-mono-tabular">
                      {props.kpis.totalActive}
                    </div>
                  </div>
                  <div className="border border-red-200 bg-red-50/40 rounded-lg p-3">
                    <div className="text-[11px] font-semibold text-red-700">
                      {t.dashboard.kpiCritical}
                    </div>
                    <div className="mt-1 text-2xl font-bold text-[#DC2626] font-mono-tabular">
                      {props.kpis.criticalAlerts}
                    </div>
                  </div>
                  <div className="border border-amber-200 bg-amber-50/40 rounded-lg p-3">
                    <div className="text-[11px] font-semibold text-amber-800">
                      {t.dashboard.kpiHigh}
                    </div>
                    <div className="mt-1 text-2xl font-bold text-amber-600 font-mono-tabular">
                      {props.kpis.highPriority}
                    </div>
                  </div>
                  <div className="border border-slate-200 rounded-lg p-3">
                    <div className="text-[11px] font-semibold text-slate-600">
                      {t.dashboard.kpiOverdue}
                    </div>
                    <div className="mt-1 text-2xl font-bold text-slate-900 font-mono-tabular">
                      {props.kpis.overdueFollowups}
                    </div>
                  </div>
                </div>

                {/* Compact 5x5 Risk Matrix */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">
                      {t.dashboard.matrixTitle}
                    </h3>
                    <span className="text-xs font-semibold text-slate-500">
                      {props.matrixMode === 'average'
                        ? t.dashboard.toggleAverage
                        : props.matrixMode === 'initial'
                          ? t.dashboard.toggleInitial
                          : t.dashboard.toggleCurrent}
                    </span>
                  </div>
                  <div className="grid grid-cols-[135px_repeat(5,minmax(0,1fr))] gap-1">
                    <div className="bg-slate-100 border border-slate-200 rounded p-1.5 flex items-center justify-center text-[11px] font-bold text-slate-700">
                      {t.dashboard.likelihoodAxis} / {t.dashboard.severityAxis}
                    </div>
                    {SEVERITY_COLS.map((sev) => (
                      <div
                        key={sev.level}
                        className="bg-slate-100 border border-slate-200 rounded p-1.5 text-center"
                      >
                        <div className="text-[11px] font-bold text-slate-900">
                          {lang === 'ar' ? sev.labelAr : sev.labelEn} ({sev.level})
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-1">
                    {LIKELIHOOD_ROWS.map((lik) => (
                      <div
                        key={lik.level}
                        className="grid grid-cols-[135px_repeat(5,minmax(0,1fr))] gap-1"
                      >
                        <div className="bg-slate-100 border border-slate-200 rounded p-1.5 flex flex-col justify-center text-center">
                          <div className="text-[11px] font-bold text-slate-900">
                            {lang === 'ar' ? lik.labelAr : lik.labelEn} ({lik.level})
                          </div>
                          <div className="text-[10px] text-slate-600 font-mono-tabular">
                            {lang === 'ar' ? lik.probabilityAr : lik.probabilityEn}
                          </div>
                        </div>
                        {SEVERITY_COLS.map((sev) => {
                          const score = sev.level * lik.level;
                          const tier = computeRiskTier(score);
                          const meta = TIER_CONFIG[tier];
                          const count = props.matrixCounts[`${sev.level}-${lik.level}`] ?? 0;
                          return (
                            <div
                              key={`${sev.level}-${lik.level}`}
                              style={{
                                backgroundColor: meta.bgHex,
                                color: meta.textHex,
                                borderColor: meta.borderHex,
                              }}
                              className="relative rounded border px-1.5 py-2 flex flex-col items-center justify-center text-center min-h-[54px]"
                            >
                              {count > 0 && (
                                <span className="absolute top-1 end-1 min-w-[20px] h-5 px-1 rounded-full bg-slate-950 text-white text-[10px] font-bold font-mono-tabular inline-flex items-center justify-center">
                                  {count}
                                </span>
                              )}
                              <span className="text-sm font-bold font-mono-tabular leading-none">
                                {score}
                              </span>
                              <span className="text-[10px] font-semibold leading-tight mt-1">
                                {lang === 'ar' ? meta.shortAr : meta.shortEn}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Risk Register Table */}
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    {t.dashboard.registerTitle} ({props.risks.length})
                  </h3>
                  <table className="w-full text-start border-collapse border border-slate-200 text-xs">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-semibold">
                        <th className="py-2 px-2.5 text-start">{t.dashboard.colCode}</th>
                        <th className="py-2 px-2.5 text-start">{t.dashboard.colTitle}</th>
                        <th className="py-2 px-2.5 text-start">{t.dashboard.colDepartment}</th>
                        <th className="py-2 px-2.5 text-center">{t.dashboard.colTeamAvg}</th>
                        <th className="py-2 px-2.5 text-center">{t.dashboard.colScoreTransition}</th>
                        <th className="py-2 px-2.5 text-center">{t.dashboard.colStatus}</th>
                        <th className="py-2 px-2.5 text-end">{t.dashboard.colNextReview}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {props.risks.map((r) => {
                        const avg = getEffectiveRiskMetrics(r, 'average');
                        const avgMeta = TIER_CONFIG[avg.tier];
                        const initMeta = TIER_CONFIG[r.initialEval.tier];
                        const currMeta = TIER_CONFIG[r.currentEval.tier];
                        return (
                          <tr key={r.id}>
                            <td className="py-2 px-2.5 font-mono-tabular font-bold whitespace-nowrap">
                              {r.riskCode}
                            </td>
                            <td className="py-2 px-2.5">
                              <div className="font-semibold text-slate-900">{r.title}</div>
                              <div className="text-[11px] text-slate-500">
                                {t.categories[r.category]} · {r.location}
                              </div>
                            </td>
                            <td className="py-2 px-2.5 whitespace-nowrap">{r.department}</td>
                            <td className="py-2 px-2.5 text-center whitespace-nowrap">
                              <span
                                style={{ backgroundColor: avgMeta.bgHex, color: avgMeta.textHex }}
                                className="inline-flex items-center justify-center min-w-[30px] px-1.5 py-0.5 rounded font-bold font-mono-tabular"
                              >
                                {avg.displayScore}
                              </span>
                              <div className="text-[10px] text-slate-500 mt-0.5">
                                {avg.evaluatorCount}{' '}
                                {avg.evaluatorCount === 1
                                  ? t.dashboard.evaluatorsSingular
                                  : t.dashboard.evaluatorsPlural}
                              </div>
                            </td>
                            <td className="py-2 px-2.5 text-center whitespace-nowrap font-mono-tabular">
                              <span
                                style={{ backgroundColor: initMeta.bgHex, color: initMeta.textHex }}
                                className="inline-block px-1.5 py-0.5 rounded font-bold"
                              >
                                {r.initialEval.score}
                              </span>
                              <span className="mx-1 text-slate-400">→</span>
                              <span
                                style={{ backgroundColor: currMeta.bgHex, color: currMeta.textHex }}
                                className="inline-block px-1.5 py-0.5 rounded font-bold"
                              >
                                {r.currentEval.score}
                              </span>
                            </td>
                            <td className="py-2 px-2.5 text-center whitespace-nowrap">
                              {t.statuses[r.status]}
                            </td>
                            <td className="py-2 px-2.5 text-end font-mono-tabular whitespace-nowrap">
                              {r.nextReviewDate}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              /* Single-Risk Dossier Report */
              <>
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-slate-900">{props.risk.title}</h3>
                  {props.risk.description && (
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {props.risk.description}
                    </p>
                  )}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 text-xs">
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                      <div className="text-slate-500">{t.detail.department}</div>
                      <div className="font-semibold text-slate-900 mt-0.5">
                        {props.risk.department}
                      </div>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                      <div className="text-slate-500">{t.detail.location}</div>
                      <div className="font-semibold text-slate-900 mt-0.5">
                        {props.risk.location}
                      </div>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                      <div className="text-slate-500">{t.detail.category}</div>
                      <div className="font-semibold text-slate-900 mt-0.5">
                        {t.categories[props.risk.category]}
                      </div>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                      <div className="text-slate-500">{t.detail.nextReview}</div>
                      <div className="font-semibold font-mono-tabular text-slate-900 mt-0.5">
                        {props.risk.nextReviewDate}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Consensus Average + Initial / Current Scores */}
                {detailAverage && (
                  <div className="grid grid-cols-3 gap-3">
                    <div
                      style={{
                        backgroundColor: TIER_CONFIG[detailAverage.tier].bgHex,
                        color: TIER_CONFIG[detailAverage.tier].textHex,
                      }}
                      className="rounded-lg p-3.5"
                    >
                      <div className="text-[11px] font-semibold opacity-90">
                        {t.detail.teamAvgScoreLabel} ({detailAverage.evaluatorCount}{' '}
                        {detailAverage.evaluatorCount === 1
                          ? t.dashboard.evaluatorsSingular
                          : t.dashboard.evaluatorsPlural}
                        )
                      </div>
                      <div className="text-2xl font-bold font-mono-tabular mt-1">
                        <span dir="ltr" className="inline-block">
                          {formatDecimalScore(detailAverage.avgScore)} / 25
                        </span>
                      </div>
                      <div className="text-xs font-bold mt-1">
                        {lang === 'ar'
                          ? TIER_CONFIG[detailAverage.tier].labelAr
                          : TIER_CONFIG[detailAverage.tier].labelEn}
                      </div>
                    </div>

                    <div className="border border-slate-200 rounded-lg p-3.5">
                      <div className="text-[11px] font-semibold text-slate-500">
                        {t.detail.initialRisk}
                      </div>
                      <div className="text-2xl font-bold font-mono-tabular text-slate-900 mt-1">
                        <span dir="ltr" className="inline-block">
                          {props.risk.initialEval.score} / 25
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 font-mono-tabular mt-1">
                        {t.detail.finalSevShort} {props.risk.initialEval.severityFinal} ×{' '}
                        {t.detail.likelihoodShort} {props.risk.initialEval.likelihood}
                      </div>
                    </div>

                    <div className="border border-slate-200 rounded-lg p-3.5">
                      <div className="text-[11px] font-semibold text-slate-500">
                        {t.detail.currentRisk}
                      </div>
                      <div className="text-2xl font-bold font-mono-tabular text-slate-900 mt-1">
                        <span dir="ltr" className="inline-block">
                          {props.risk.currentEval.score} / 25
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 font-mono-tabular mt-1">
                        {t.detail.finalSevShort} {props.risk.currentEval.severityFinal} ×{' '}
                        {t.detail.likelihoodShort} {props.risk.currentEval.likelihood}
                      </div>
                    </div>
                  </div>
                )}

                {/* Team Evaluators Table */}
                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-slate-900">
                    {t.detail.teamSectionTitle} ({props.ratings.length})
                  </h4>
                  <table className="w-full text-start border-collapse border border-slate-200 text-xs">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-semibold">
                        <th className="py-2 px-2.5 text-start">{t.detail.colEvaluator}</th>
                        <th className="py-2 px-2 text-center">{t.detail.colPeople}</th>
                        <th className="py-2 px-2 text-center">{t.detail.colProperty}</th>
                        <th className="py-2 px-2 text-center">{t.detail.colFinalSev}</th>
                        <th className="py-2 px-2 text-center">{t.detail.colLikelihood}</th>
                        <th className="py-2 px-2 text-center">{t.detail.colScore}</th>
                        <th className="py-2 px-2.5 text-end">{t.detail.colDate}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {props.ratings.map((r) => {
                        const m = TIER_CONFIG[r.tier];
                        return (
                          <tr key={r.id}>
                            <td className="py-2 px-2.5">
                              <div className="font-semibold text-slate-900">{r.evaluatorName}</div>
                              {r.notes && (
                                <div className="text-[11px] text-slate-600 mt-0.5">{r.notes}</div>
                              )}
                            </td>
                            <td className="py-2 px-2 text-center font-mono-tabular">
                              {r.severityPeople}
                            </td>
                            <td className="py-2 px-2 text-center font-mono-tabular">
                              {r.severityProperty}
                            </td>
                            <td className="py-2 px-2 text-center font-mono-tabular font-bold">
                              {r.severityFinal}
                            </td>
                            <td className="py-2 px-2 text-center font-mono-tabular font-bold">
                              {r.likelihood}
                            </td>
                            <td className="py-2 px-2 text-center">
                              <span
                                style={{ backgroundColor: m.bgHex, color: m.textHex }}
                                className="inline-block px-1.5 py-0.5 rounded font-bold font-mono-tabular"
                              >
                                {r.score}
                              </span>
                            </td>
                            <td className="py-2 px-2.5 text-end font-mono-tabular text-slate-500">
                              {formatDate(r.updatedAt)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mitigation Actions */}
                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-slate-900">
                    {t.detail.actionsTitle} ({props.actions.length})
                  </h4>
                  {props.actions.length === 0 ? (
                    <p className="text-xs text-slate-500">{t.detail.noActions}</p>
                  ) : (
                    <table className="w-full text-start border-collapse border border-slate-200 text-xs">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-semibold">
                          <th className="py-2 px-2.5 text-start">{t.detail.controlMeasure}</th>
                          <th className="py-2 px-2.5 text-start">{t.detail.controlTypeLabel}</th>
                          <th className="py-2 px-2.5 text-start">{t.detail.assignedTo}</th>
                          <th className="py-2 px-2.5 text-center">{t.detail.actionStatus}</th>
                          <th className="py-2 px-2.5 text-end">{t.detail.dueDate}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {props.actions.map((act) => {
                          const ctMeta = act.controlType ? CONTROL_TYPE_META[act.controlType] : null;
                          return (
                            <tr key={act.id}>
                              <td className="py-2 px-2.5 font-medium text-slate-900">
                                {act.controlMeasure}
                              </td>
                              <td className="py-2 px-2.5 text-slate-700 whitespace-nowrap">
                                {ctMeta
                                  ? lang === 'ar'
                                    ? ctMeta.labelAr
                                    : ctMeta.labelEn
                                  : '—'}
                              </td>
                              <td className="py-2 px-2.5 text-slate-700">{act.assignedToName}</td>
                              <td className="py-2 px-2.5 text-center">
                                {t.actionStatuses[act.status]}
                              </td>
                              <td className="py-2 px-2.5 text-end font-mono-tabular">
                                {act.dueDate}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>

                {/* Post-Control Evaluation History */}
                {props.evaluations.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-slate-900">
                      {t.detail.auditTitle} ({props.evaluations.length})
                    </h4>
                    <table className="w-full text-start border-collapse border border-slate-200 text-xs">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-semibold">
                          <th className="py-2 px-2.5 text-start">{t.detail.stageLabel}</th>
                          <th className="py-2 px-2 text-center">{t.detail.colFinalSev}</th>
                          <th className="py-2 px-2 text-center">{t.detail.colLikelihood}</th>
                          <th className="py-2 px-2 text-center">{t.detail.colScore}</th>
                          <th className="py-2 px-2.5 text-start">{t.detail.evaluatedBy}</th>
                          <th className="py-2 px-2.5 text-end">{t.detail.colDate}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {props.evaluations.map((ev) => {
                          const evMeta = TIER_CONFIG[ev.tier];
                          return (
                            <tr key={ev.id}>
                              <td className="py-2 px-2.5">
                                <div className="font-semibold text-slate-900">
                                  {t.stages[ev.stage]}
                                </div>
                                {ev.notes && (
                                  <div className="text-[11px] text-slate-600 mt-0.5">
                                    {ev.notes}
                                  </div>
                                )}
                              </td>
                              <td className="py-2 px-2 text-center font-mono-tabular">
                                {ev.severityFinal}
                              </td>
                              <td className="py-2 px-2 text-center font-mono-tabular">
                                {ev.likelihood}
                              </td>
                              <td className="py-2 px-2 text-center">
                                <span
                                  style={{ backgroundColor: evMeta.bgHex, color: evMeta.textHex }}
                                  className="inline-block px-1.5 py-0.5 rounded font-bold font-mono-tabular"
                                >
                                  {ev.score}
                                </span>
                              </td>
                              <td className="py-2 px-2.5 text-slate-700">{ev.evaluatedByName}</td>
                              <td className="py-2 px-2.5 text-end font-mono-tabular text-slate-500">
                                {formatDate(ev.evaluatedAt)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
