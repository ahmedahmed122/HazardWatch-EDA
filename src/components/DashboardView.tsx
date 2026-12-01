import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Database,
  Download,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Users,
} from 'lucide-react';
import type {
  BrandingSettings,
  MatrixCellFilter,
  MatrixMode,
  RiskRecord,
  RiskTier,
  UserProfile,
} from '../types/risk';
import {
  buildMatrixCounts,
  buildRiskRegisterCsv,
  computeDashboardKPIs,
  filterRisks,
  findDuplicateRiskCodeFixes,
  getEffectiveRiskMetrics,
  getTodayIsoDate,
  isDateOverdue,
  RISK_CATEGORIES,
  RISK_STATUSES,
  TIER_CONFIG,
  type DuplicateRiskCodeFix,
} from '../utils/riskScoring';
import { useLanguage } from '../context/LanguageContext';
import { BrandLogo } from './BrandLogo';
import { RiskMatrix } from './RiskMatrix';
import { ReportPreviewModal } from './ReportPreviewModal';

interface DashboardViewProps {
  branding: BrandingSettings;
  profile: UserProfile;
  risks: RiskRecord[];
  loading: boolean;
  loadError?: string | null;
  onOpenRisk: (riskId: string) => void;
  onAddRisk: () => void;
  onSeedSampleRisks: () => Promise<void>;
  onFixDuplicateCodes?: (fixes: DuplicateRiskCodeFix[]) => Promise<void>;
}

const STATUS_STYLE: Record<string, string> = {
  open: 'bg-red-50 text-red-800 border-red-200',
  in_progress: 'bg-amber-50 text-amber-800 border-amber-200',
  monitoring: 'bg-sky-50 text-sky-800 border-sky-200',
  closed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

export function DashboardView({
  branding,
  profile,
  risks,
  loading,
  loadError,
  onOpenRisk,
  onAddRisk,
  onSeedSampleRisks,
  onFixDuplicateCodes,
}: DashboardViewProps) {
  const { lang, isRtl, t } = useLanguage();
  const [matrixMode, setMatrixMode] = useState<MatrixMode>('average');
  const [matrixCell, setMatrixCell] = useState<MatrixCellFilter | null>(null);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [tierFilter, setTierFilter] = useState('all');
  const [seeding, setSeeding] = useState(false);
  const [seedError, setSeedError] = useState('');
  const [fixingDuplicates, setFixingDuplicates] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);

  const duplicateCodeFixes = useMemo(() => findDuplicateRiskCodeFixes(risks), [risks]);

  const orgName = lang === 'ar' ? branding.orgNameAr : branding.orgNameEn;
  const todayIso = getTodayIsoDate();

  const kpis = useMemo(() => computeDashboardKPIs(risks, todayIso), [risks, todayIso]);

  const matrixCounts = useMemo(
    () => buildMatrixCounts(risks, matrixMode, statusFilter === 'closed'),
    [risks, matrixMode, statusFilter]
  );

  const departmentOptions = useMemo(() => {
    const set = new Set<string>(branding.departments);
    risks.forEach((r) => {
      if (r.department) set.add(r.department);
    });
    return Array.from(set);
  }, [branding.departments, risks]);

  const filteredRisks = useMemo(
    () =>
      filterRisks(risks, {
        search,
        department: departmentFilter,
        category: categoryFilter,
        status: statusFilter,
        tier: tierFilter,
        matrixMode,
        matrixCell,
      }),
    [risks, search, departmentFilter, categoryFilter, statusFilter, tierFilter, matrixMode, matrixCell]
  );

  const hasActiveFilters =
    Boolean(search.trim()) ||
    departmentFilter !== 'all' ||
    categoryFilter !== 'all' ||
    statusFilter !== 'all' ||
    tierFilter !== 'all' ||
    matrixCell !== null;

  function resetFilters() {
    setSearch('');
    setDepartmentFilter('all');
    setCategoryFilter('all');
    setStatusFilter('all');
    setTierFilter('all');
    setMatrixCell(null);
  }

  function handleFilterCritical() {
    setMatrixCell(null);
    setTierFilter('critical');
    setStatusFilter('all');
  }

  function handleExportCsv() {
    const csv = buildRiskRegisterCsv(filteredRisks, lang);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hazardwatch-risk-register-${todayIso}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function handlePrintReport() {
    setReportModalOpen(true);
  }

  async function handleSeed() {
    setSeedError('');
    setSeeding(true);
    try {
      await onSeedSampleRisks();
    } catch {
      setSeedError(t.detail.saveErrorBanner);
    } finally {
      setSeeding(false);
    }
  }

  async function handleFixDuplicates() {
    if (!onFixDuplicateCodes || duplicateCodeFixes.length === 0) return;
    setSeedError('');
    setFixingDuplicates(true);
    try {
      await onFixDuplicateCodes(duplicateCodeFixes);
    } catch {
      setSeedError(t.detail.saveErrorBanner);
    } finally {
      setFixingDuplicates(false);
    }
  }

  function renderScoreBadge(score: string | number, tier: RiskTier) {
    const meta = TIER_CONFIG[tier];
    return (
      <span
        style={{ backgroundColor: meta.bgHex, color: meta.textHex }}
        className="inline-flex items-center justify-center min-w-[34px] px-2 py-0.5 rounded text-xs font-bold font-mono-tabular"
        title={lang === 'ar' ? meta.labelAr : meta.labelEn}
      >
        {score}
      </span>
    );
  }

  return (
    <div className="space-y-6">
      {/* Print-Only Branded Executive Report Header */}
      <div className="print-only pb-4 mb-4 border-b-2 border-slate-900">
        <div className="flex items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <BrandLogo logoUrl={branding.logoDataUrl} orgName={orgName} size="lg" />
            <div>
              <h1 className="text-xl font-bold text-slate-900">{orgName}</h1>
              <div className="text-sm font-semibold text-slate-700">
                {t.dashboard.printHeaderTitle}
              </div>
            </div>
          </div>
          <div className="text-end text-xs text-slate-600 font-mono-tabular">
            <div>
              {t.dashboard.printGeneratedAt}: {todayIso}
            </div>
            <div>
              {t.dashboard.printTotalRecords}: {filteredRisks.length}
            </div>
          </div>
        </div>
      </div>

      {/* Screen Page Header + Primary Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight text-balance">
            {t.dashboard.title}
          </h1>
          <p className="text-sm text-slate-500 mt-1">{t.dashboard.subtitle}</p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredRisks.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
          >
            <Download className="h-4 w-4 text-slate-600" />
            <span>{t.dashboard.exportCsv}</span>
          </button>
          <button
            type="button"
            onClick={handlePrintReport}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="h-4 w-4 text-slate-600" />
            <span>{t.dashboard.printReport}</span>
          </button>
          <button
            type="button"
            onClick={onAddRisk}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{t.nav.addRisk}</span>
          </button>
        </div>
      </div>

      {(loadError || seedError) && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm font-medium text-red-800 no-print"
        >
          {loadError || seedError}
        </div>
      )}

      {/* Duplicate Risk Code Detection & Repair Banner */}
      {duplicateCodeFixes.length > 0 && (
        <div
          role="status"
          data-testid="duplicate-codes-banner"
          className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 no-print"
        >
          <div className="space-y-1">
            <div className="text-sm font-bold">
              {t.dashboard.duplicateCodesTitle} ({duplicateCodeFixes.length})
            </div>
            <p className="text-xs text-amber-900 leading-relaxed">
              {t.dashboard.duplicateCodesBody}
            </p>
          </div>
          {profile.role === 'admin' && onFixDuplicateCodes && (
            <button
              type="button"
              disabled={fixingDuplicates}
              onClick={() => void handleFixDuplicates()}
              className="px-4 py-2 text-xs font-bold text-white bg-amber-800 hover:bg-amber-900 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-center disabled:opacity-60 cursor-pointer"
            >
              {fixingDuplicates
                ? t.dashboard.fixingDuplicateCodesBtn
                : t.dashboard.fixDuplicateCodesBtn}
            </button>
          )}
        </div>
      )}

      {/* Prominent Critical Stop-Work Banner (Whenever any active risk sits in 16-25) */}
      {kpis.criticalAlerts > 0 && (
        <div
          role="alert"
          data-testid="stop-work-banner"
          className="bg-[#DC2626] text-white rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertOctagon className="h-6 w-6 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm sm:text-base font-bold leading-snug">
                {t.dashboard.stopWorkTitle}
              </h2>
              <p className="text-xs sm:text-sm text-red-50 mt-1">
                <span className="font-mono-tabular font-bold">{kpis.criticalAlerts}</span>{' '}
                {t.dashboard.stopWorkBody}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleFilterCritical}
            className="px-3.5 py-2 bg-white text-red-700 hover:bg-red-50 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer no-print"
          >
            {t.dashboard.stopWorkAction}
          </button>
        </div>
      )}

      {/* 4 KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="text-xs font-semibold text-slate-500">{t.dashboard.kpiActive}</div>
          <div
            data-testid="kpi-active"
            className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900 font-mono-tabular"
          >
            {kpis.totalActive}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="text-xs font-semibold text-red-700">{t.dashboard.kpiCritical}</div>
          <div
            data-testid="kpi-critical"
            className="mt-2 text-2xl sm:text-3xl font-bold text-[#DC2626] font-mono-tabular"
          >
            {kpis.criticalAlerts}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="text-xs font-semibold text-amber-800">{t.dashboard.kpiHigh}</div>
          <div
            data-testid="kpi-high"
            className="mt-2 text-2xl sm:text-3xl font-bold text-amber-600 font-mono-tabular"
          >
            {kpis.highPriority}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="text-xs font-semibold text-slate-600">{t.dashboard.kpiOverdue}</div>
          <div
            data-testid="kpi-overdue"
            className={`mt-2 text-2xl sm:text-3xl font-bold font-mono-tabular ${
              kpis.overdueFollowups > 0 ? 'text-red-700' : 'text-slate-900'
            }`}
          >
            {kpis.overdueFollowups}
          </div>
        </div>
      </div>

      {/* Interactive 5x5 Risk Matrix */}
      <RiskMatrix
        counts={matrixCounts}
        mode={matrixMode}
        selectedCell={matrixCell}
        onModeChange={setMatrixMode}
        onSelectCell={setMatrixCell}
      />

      {/* Risk Register Table Card */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-baseline gap-2.5">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                {t.dashboard.registerTitle}
              </h2>
              <span className="text-xs font-mono-tabular text-slate-500">
                ({filteredRisks.length} / {risks.length})
              </span>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900 whitespace-nowrap self-start sm:self-auto cursor-pointer no-print"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t.dashboard.clearFilters}</span>
              </button>
            )}
          </div>

          {/* Search & Dropdown Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 no-print">
            <div className="relative sm:col-span-2">
              <Search className="h-4 w-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label={t.dashboard.searchPlaceholder}
                placeholder={t.dashboard.searchPlaceholder}
                className="w-full ps-9 pe-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>

            <select
              aria-label={t.dashboard.allDepartments}
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
            >
              <option value="all">{t.dashboard.allDepartments}</option>
              {departmentOptions.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            <select
              aria-label={t.dashboard.allCategories}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
            >
              <option value="all">{t.dashboard.allCategories}</option>
              {RISK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t.categories[cat]}
                </option>
              ))}
            </select>

            <select
              aria-label={t.dashboard.allStatuses}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
            >
              <option value="all">{t.dashboard.allStatuses}</option>
              {RISK_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {t.statuses[st]}
                </option>
              ))}
            </select>

            <select
              aria-label={t.dashboard.allTiers}
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
            >
              <option value="all">{t.dashboard.allTiers}</option>
              {(['critical', 'high', 'review', 'acceptable'] as RiskTier[]).map((tk) => (
                <option key={tk} value={tk}>
                  {lang === 'ar' ? TIER_CONFIG[tk].labelAr : TIER_CONFIG[tk].labelEn}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-12 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : risks.length === 0 ? (
          /* Empty Register State */
          <div className="p-10 text-center max-w-md mx-auto">
            <h3 className="text-base font-bold text-slate-900">{t.dashboard.emptyTitle}</h3>
            <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{t.dashboard.emptyBody}</p>
            <div className="mt-5 flex items-center justify-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={onAddRisk}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>{t.nav.addRisk}</span>
              </button>
              {profile.role === 'admin' && (
                <button
                  type="button"
                  disabled={seeding}
                  onClick={handleSeed}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg disabled:opacity-60 cursor-pointer"
                >
                  <Database className="h-4 w-4" />
                  <span>{seeding ? t.dashboard.seedingData : t.dashboard.seedSampleData}</span>
                </button>
              )}
            </div>
          </div>
        ) : filteredRisks.length === 0 ? (
          /* Empty Filtered State */
          <div className="p-10 text-center max-w-md mx-auto">
            <h3 className="text-base font-bold text-slate-900">{t.dashboard.emptyFilteredTitle}</h3>
            <p className="text-sm text-slate-500 mt-1.5">{t.dashboard.emptyFilteredBody}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t.dashboard.clearFilters}</span>
            </button>
          </div>
        ) : (
          /* Register Data Table */
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 text-start whitespace-nowrap">{t.dashboard.colCode}</th>
                  <th className="py-3 px-4 text-start">{t.dashboard.colTitle}</th>
                  <th className="py-3 px-4 text-start whitespace-nowrap">{t.dashboard.colDepartment}</th>
                  <th className="py-3 px-4 text-start whitespace-nowrap">{t.dashboard.colTeamAvg}</th>
                  <th className="py-3 px-4 text-start whitespace-nowrap">{t.dashboard.colScoreTransition}</th>
                  <th className="py-3 px-4 text-start whitespace-nowrap">{t.dashboard.colStatus}</th>
                  <th className="py-3 px-4 text-start whitespace-nowrap">{t.dashboard.colNextReview}</th>
                  <th className="py-3 px-4 text-end whitespace-nowrap no-print">{t.dashboard.colAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredRisks.map((risk) => {
                  const overdue = isDateOverdue(risk.nextReviewDate, risk.status, todayIso);
                  const delta = risk.currentEval.score - risk.initialEval.score;
                  const avgMetrics = getEffectiveRiskMetrics(risk, 'average');

                  return (
                    <tr
                      key={risk.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono-tabular text-xs font-bold text-slate-700 whitespace-nowrap">
                        {risk.riskCode}
                      </td>
                      <td className="py-3.5 px-4 max-w-md">
                        <div className="font-semibold text-slate-900 leading-snug">
                          {risk.title}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {t.categories[risk.category]} · {risk.location}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs sm:text-sm text-slate-700 whitespace-nowrap">
                        {risk.department}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex flex-col items-start gap-1">
                          {renderScoreBadge(avgMetrics.displayScore, avgMetrics.tier)}
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 font-mono-tabular">
                            <Users className="h-3 w-3 text-slate-400" />
                            <span>
                              {avgMetrics.evaluatorCount}{' '}
                              {avgMetrics.evaluatorCount === 1
                                ? t.dashboard.evaluatorsSingular
                                : t.dashboard.evaluatorsPlural}
                            </span>
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {renderScoreBadge(risk.initialEval.score, risk.initialEval.tier)}
                          {delta < 0 ? (
                            <ArrowDownRight
                              className="h-4 w-4 text-emerald-600 shrink-0"
                              aria-label="Reduced"
                            />
                          ) : delta > 0 ? (
                            <ArrowUpRight
                              className="h-4 w-4 text-red-600 shrink-0"
                              aria-label="Increased"
                            />
                          ) : (
                            <ArrowRight
                              className={`h-3.5 w-3.5 text-slate-400 shrink-0 ${isRtl ? 'rotate-180' : ''}`}
                              aria-label="Unchanged"
                            />
                          )}
                          {renderScoreBadge(risk.currentEval.score, risk.currentEval.tier)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                            STATUS_STYLE[risk.status] || 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {t.statuses[risk.status]}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap font-mono-tabular text-xs">
                        <div
                          className={
                            overdue ? 'text-red-700 font-bold' : 'text-slate-700'
                          }
                        >
                          {risk.nextReviewDate}
                        </div>
                        {overdue && (
                          <div className="text-[11px] font-sans font-semibold text-red-600">
                            {t.dashboard.overdueTag}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-end whitespace-nowrap no-print">
                        <button
                          type="button"
                          onClick={() => onOpenRisk(risk.id)}
                          aria-label={`${t.dashboard.viewDetails} ${risk.riskCode}`}
                          className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-900 hover:text-white rounded-lg transition-colors cursor-pointer"
                        >
                          {t.dashboard.viewDetails}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {reportModalOpen && (
        <ReportPreviewModal
          mode="register"
          branding={branding}
          risks={filteredRisks}
          kpis={kpis}
          matrixCounts={matrixCounts}
          matrixMode={matrixMode}
          onClose={() => setReportModalOpen(false)}
        />
      )}
    </div>
  );
}
