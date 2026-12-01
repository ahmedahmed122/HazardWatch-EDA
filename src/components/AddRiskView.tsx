import React, { useMemo, useState } from 'react';
import { AlertOctagon, Camera, Check, ShieldCheck, Trash2 } from 'lucide-react';
import type {
  BrandingSettings,
  ControlType,
  RiskCategory,
  ScaleScore,
} from '../types/risk';
import {
  addDaysIsoDate,
  calculateEvaluation,
  LIKELIHOOD_CRITERIA,
  RISK_CATEGORIES,
  SEVERITY_CRITERIA,
  TIER_CONFIG,
} from '../utils/riskScoring';
import {
  CONTROL_HIERARCHY_ORDER,
  CONTROL_TYPE_META,
  getRecommendedMitigations,
} from '../utils/mitigationGuide';
import { compressImageFile } from '../utils/imageCompression';
import type { CreateRiskInput } from '../services/riskService';
import { useLanguage } from '../context/LanguageContext';

interface AddRiskViewProps {
  branding: BrandingSettings;
  nextRiskCode: string;
  onSubmit: (input: CreateRiskInput) => Promise<void>;
  onCancel: () => void;
}

export function AddRiskView({
  branding,
  nextRiskCode,
  onSubmit,
  onCancel,
}: AddRiskViewProps) {
  const { lang, t } = useLanguage();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [department, setDepartment] = useState(branding.departments[0] || '');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState<RiskCategory>('Chemical');
  const [nextReviewDate, setNextReviewDate] = useState(() => addDaysIsoDate(14));
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [photoError, setPhotoError] = useState('');

  const [severityPeople, setSeverityPeople] = useState<ScaleScore>(3);
  const [severityProperty, setSeverityProperty] = useState<ScaleScore>(2);
  const [likelihood, setLikelihood] = useState<ScaleScore>(3);

  const [controlMeasure, setControlMeasure] = useState('');
  const [controlType, setControlType] = useState<ControlType>('engineering');
  const [assignedToName, setAssignedToName] = useState('');
  const [actionDueDate, setActionDueDate] = useState(() => addDaysIsoDate(7));

  const [validationError, setValidationError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const preview = useMemo(
    () => calculateEvaluation(severityPeople, severityProperty, likelihood),
    [severityPeople, severityProperty, likelihood]
  );
  const tierMeta = TIER_CONFIG[preview.tier];
  const recommendedPlaybook = useMemo(
    () => getRecommendedMitigations(category, preview.tier),
    [category, preview.tier]
  );

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');
    try {
      const compressed = await compressImageFile(file, {
        maxBytes: 245 * 1024,
        maxDimension: 1280,
        allowSvg: false,
      });
      setPhotoDataUrl(compressed);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      setPhotoError(
        code === 'UNSUPPORTED_FORMAT'
          ? t.addRisk.photoErrorFormat
          : t.addRisk.photoErrorSize
      );
    }
    e.target.value = '';
  }

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    setValidationError('');

    if (!title.trim() || !department.trim() || !location.trim() || !nextReviewDate) {
      setValidationError(t.addRisk.validationRequired);
      return;
    }

    const hasPartialAction =
      controlMeasure.trim().length > 0 || assignedToName.trim().length > 0;
    const initialAction =
      hasPartialAction && controlMeasure.trim() && assignedToName.trim() && actionDueDate
        ? {
            controlMeasure: controlMeasure.trim(),
            controlType,
            assignedToName: assignedToName.trim(),
            dueDate: actionDueDate,
          }
        : null;

    setSubmitting(true);
    try {
      await onSubmit({
        riskCode: nextRiskCode,
        title: title.trim(),
        description: description.trim(),
        department: department.trim(),
        location: location.trim(),
        category,
        nextReviewDate,
        photoDataUrl,
        severityPeople,
        severityProperty,
        likelihood,
        initialNotes: description.trim() || title.trim(),
        initialAction,
      });
    } catch (err) {
      console.error('Failed to save risk assessment:', err);
      setValidationError(t.detail.saveErrorBanner);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-mono-tabular font-semibold text-slate-700">{nextRiskCode}</span>
            <span aria-hidden="true">·</span>
            <span>{t.addRisk.codeAutoAssignedHint}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {t.addRisk.title}
          </h1>
          <p className="text-sm text-slate-500 mt-1">{t.addRisk.subtitle}</p>
        </div>
      </div>

      {validationError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm font-medium text-red-800"
        >
          {validationError}
        </div>
      )}

      <form onSubmit={handleFormSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Form Column */}
        <div className="lg:col-span-8 space-y-6">
          {/* Section 1: Hazard Identification */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
              {t.addRisk.hazardSection}
            </h2>

            <div>
              <label htmlFor="risk-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.addRisk.riskTitle} *
              </label>
              <input
                id="risk-title"
                type="text"
                required
                maxLength={200}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t.addRisk.riskTitlePlaceholder}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>

            <div>
              <label htmlFor="risk-desc" className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.addRisk.description}
              </label>
              <textarea
                id="risk-desc"
                rows={3}
                maxLength={3000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t.addRisk.descriptionPlaceholder}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="risk-dept" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.addRisk.department} *
                </label>
                <select
                  id="risk-dept"
                  required
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
                >
                  {branding.departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="risk-loc" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.addRisk.location} *
                </label>
                <input
                  id="risk-loc"
                  type="text"
                  required
                  maxLength={200}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={t.addRisk.locationPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>

              <div>
                <label htmlFor="risk-cat" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.addRisk.category} *
                </label>
                <select
                  id="risk-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as RiskCategory)}
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
                >
                  {RISK_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {t.categories[cat]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="risk-review-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.addRisk.nextReviewDate} *
                </label>
                <input
                  id="risk-review-date"
                  type="date"
                  required
                  value={nextReviewDate}
                  onChange={(e) => setNextReviewDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
            </div>

            {/* Site Photo Upload */}
            <div className="pt-2">
              <div className="text-xs font-semibold text-slate-700 mb-1">{t.addRisk.sitePhoto}</div>
              <p className="text-xs text-slate-500 mb-2.5">{t.addRisk.sitePhotoHint}</p>
              {photoDataUrl ? (
                <div className="flex items-start gap-4">
                  <img
                    src={photoDataUrl}
                    alt="Uploaded site hazard preview"
                    className="h-28 w-40 object-cover rounded-lg border border-slate-200"
                  />
                  <button
                    type="button"
                    onClick={() => setPhotoDataUrl('')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{t.addRisk.removePhoto}</span>
                  </button>
                </div>
              ) : (
                <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer transition-colors">
                  <Camera className="h-4 w-4 text-slate-600" />
                  <span>{t.addRisk.uploadPhoto}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePhotoChange}
                    className="sr-only"
                  />
                </label>
              )}
              {photoError && <p className="mt-2 text-xs text-red-700">{photoError}</p>}
            </div>
          </section>

          {/* Section 2: Initial 5x5 Scoring Criteria */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
            <div className="pb-3 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">{t.addRisk.scoringSection}</h2>
              <p className="text-xs text-slate-500 mt-1">{t.addRisk.formulaHint}</p>
            </div>

            {/* People Severity (1-5) */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-sm font-bold text-slate-800">{t.addRisk.peopleSeverityTitle}</h3>
                <span className="text-xs font-mono-tabular font-semibold text-slate-600">
                  {severityPeople} / 5
                </span>
              </div>
              <div className="space-y-2">
                {SEVERITY_CRITERIA.map((item) => {
                  const selected = severityPeople === item.level;
                  return (
                    <button
                      key={`people-${item.level}`}
                      type="button"
                      onClick={() => setSeverityPeople(item.level)}
                      aria-pressed={selected}
                      className={`w-full text-start p-3 rounded-lg border transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                        selected
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-800 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`h-6 w-6 rounded font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0 ${
                            selected ? 'bg-white text-slate-900' : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {item.level}
                        </span>
                        <div>
                          <div className="text-xs sm:text-sm font-bold">
                            {lang === 'ar' ? item.labelAr : item.labelEn}{' '}
                            <span className="font-normal opacity-75">
                              ({lang === 'ar' ? item.labelEn : item.labelAr})
                            </span>
                          </div>
                          <div className={`text-xs mt-0.5 ${selected ? 'text-slate-200' : 'text-slate-600'}`}>
                            {lang === 'ar' ? item.peopleAr : item.peopleEn}
                          </div>
                        </div>
                      </div>
                      {selected && <Check className="h-4 w-4 shrink-0 mt-1" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Property & Environment Severity (1-5) */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-sm font-bold text-slate-800">{t.addRisk.propertySeverityTitle}</h3>
                <span className="text-xs font-mono-tabular font-semibold text-slate-600">
                  {severityProperty} / 5
                </span>
              </div>
              <div className="space-y-2">
                {SEVERITY_CRITERIA.map((item) => {
                  const selected = severityProperty === item.level;
                  return (
                    <button
                      key={`prop-${item.level}`}
                      type="button"
                      onClick={() => setSeverityProperty(item.level)}
                      aria-pressed={selected}
                      className={`w-full text-start p-3 rounded-lg border transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                        selected
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-800 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`h-6 w-6 rounded font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0 ${
                            selected ? 'bg-white text-slate-900' : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {item.level}
                        </span>
                        <div>
                          <div className="text-xs sm:text-sm font-bold">
                            {lang === 'ar' ? item.labelAr : item.labelEn}{' '}
                            <span className="font-normal opacity-75">
                              ({lang === 'ar' ? item.labelEn : item.labelAr})
                            </span>
                          </div>
                          <div className={`text-xs mt-0.5 ${selected ? 'text-slate-200' : 'text-slate-600'}`}>
                            {lang === 'ar' ? item.propertyAr : item.propertyEn}
                          </div>
                        </div>
                      </div>
                      {selected && <Check className="h-4 w-4 shrink-0 mt-1" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Computed Final Severity Strip */}
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs sm:text-sm">
              <span className="font-semibold text-slate-700">
                {t.addRisk.finalSeverityComputed}: max({severityPeople}, {severityProperty})
              </span>
              <span className="font-mono-tabular font-bold text-slate-900 text-base">
                {preview.severityFinal} / 5
              </span>
            </div>

            {/* Likelihood (1-5) */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-sm font-bold text-slate-800">{t.addRisk.likelihoodTitle}</h3>
                <span className="text-xs font-mono-tabular font-semibold text-slate-600">
                  {likelihood} / 5
                </span>
              </div>
              <div className="space-y-2">
                {LIKELIHOOD_CRITERIA.map((item) => {
                  const selected = likelihood === item.level;
                  return (
                    <button
                      key={`lik-${item.level}`}
                      type="button"
                      onClick={() => setLikelihood(item.level)}
                      aria-pressed={selected}
                      className={`w-full text-start p-3 rounded-lg border transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                        selected
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-800 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`h-6 w-6 rounded font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0 ${
                            selected ? 'bg-white text-slate-900' : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {item.level}
                        </span>
                        <div>
                          <div className="text-xs sm:text-sm font-bold">
                            {lang === 'ar' ? item.labelAr : item.labelEn}{' '}
                            <span className="font-mono-tabular font-semibold opacity-80">
                              ({lang === 'ar' ? item.probabilityAr : item.probabilityEn})
                            </span>
                          </div>
                          <div className={`text-xs mt-0.5 ${selected ? 'text-slate-200' : 'text-slate-600'}`}>
                            {lang === 'ar' ? item.descriptionAr : item.descriptionEn}
                          </div>
                        </div>
                      </div>
                      {selected && <Check className="h-4 w-4 shrink-0 mt-1" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Section 3: Optional Initial Mitigation Action + Recommended Controls */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="pb-3 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">{t.addRisk.initialActionSection}</h2>
              <p className="text-xs text-slate-500 mt-0.5">{t.addRisk.initialActionHint}</p>
            </div>

            {/* Category-tailored quick suggestions */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <ShieldCheck className="h-4 w-4 text-sky-700 shrink-0" />
                <span>
                  {t.addRisk.suggestedControlsTitle} ({t.categories[category]})
                </span>
              </div>
              <div className="space-y-1.5">
                {recommendedPlaybook.controls.slice(0, 3).map((rec) => {
                  const meta = CONTROL_TYPE_META[rec.controlType];
                  const measureText = lang === 'ar' ? rec.measureAr : rec.measureEn;
                  return (
                    <div
                      key={rec.id}
                      className="flex items-start justify-between gap-3 bg-white border border-slate-200 rounded-lg p-2.5"
                    >
                      <div className="min-w-0 space-y-1">
                        <span
                          className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded border ${meta.badgeClass}`}
                        >
                          {meta.rank}. {lang === 'ar' ? meta.labelAr : meta.labelEn}
                        </span>
                        <div className="text-xs text-slate-700 leading-snug">{measureText}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setControlMeasure(measureText);
                          setControlType(rec.controlType);
                        }}
                        className="px-2.5 py-1 text-xs font-semibold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-md shrink-0 cursor-pointer"
                      >
                        {t.addRisk.useSuggestionBtn}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="init-measure" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.addRisk.controlMeasure}
                </label>
                <input
                  id="init-measure"
                  type="text"
                  maxLength={500}
                  value={controlMeasure}
                  onChange={(e) => setControlMeasure(e.target.value)}
                  placeholder={t.addRisk.controlMeasurePlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>

              <div>
                <label htmlFor="init-control-type" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.addRisk.controlTypeLabel}
                </label>
                <select
                  id="init-control-type"
                  value={controlType}
                  onChange={(e) => setControlType(e.target.value as ControlType)}
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
                >
                  {CONTROL_HIERARCHY_ORDER.map((ct) => {
                    const m = CONTROL_TYPE_META[ct];
                    return (
                      <option key={ct} value={ct}>
                        {m.rank}. {lang === 'ar' ? m.labelAr : m.labelEn}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="init-owner" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.addRisk.assignedTo}
                </label>
                <input
                  id="init-owner"
                  type="text"
                  maxLength={120}
                  value={assignedToName}
                  onChange={(e) => setAssignedToName(e.target.value)}
                  placeholder={t.addRisk.assignedToPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>

              <div>
                <label htmlFor="init-due" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.addRisk.dueDate}
                </label>
                <input
                  id="init-due"
                  type="date"
                  value={actionDueDate}
                  onChange={(e) => setActionDueDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Sticky Live Score Preview & Submit Sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-22 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-900">{t.addRisk.previewTitle}</h2>
            </div>

            {/* Colored Tier Block */}
            <div
              data-testid="score-preview-card"
              style={{ backgroundColor: tierMeta.bgHex, color: tierMeta.textHex }}
              className="p-6 text-center"
            >
              <div className="text-xs font-semibold uppercase tracking-wider opacity-85">
                {t.addRisk.previewScore}
              </div>
              <div
                data-testid="score-preview-value"
                className="text-5xl font-bold font-mono-tabular my-2"
              >
                {preview.score}
              </div>
              <div className="text-base font-bold">
                {lang === 'ar' ? tierMeta.labelAr : tierMeta.labelEn}
              </div>
              <div className="text-xs opacity-90 mt-0.5">
                {lang === 'ar' ? tierMeta.labelEn : tierMeta.labelAr}
              </div>
            </div>

            <div className="p-5 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">{t.addRisk.previewFinalSev}</span>
                <span className="font-mono-tabular font-bold text-slate-900">
                  {preview.severityFinal} (max {severityPeople}, {severityProperty})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">{t.addRisk.previewLikelihood}</span>
                <span className="font-mono-tabular font-bold text-slate-900">
                  {preview.likelihood}
                </span>
              </div>

              {preview.tier === 'critical' && (
                <div
                  role="alert"
                  className="mt-3 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-800 flex items-start gap-2"
                >
                  <AlertOctagon className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{t.addRisk.stopWorkWarning}</span>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex flex-col gap-2.5">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? t.addRisk.submittingBtn : t.addRisk.submitBtn}
                </button>
                <button
                  type="button"
                  onClick={onCancel}
                  className="w-full py-2 px-4 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  {t.addRisk.cancelBtn}
                </button>
              </div>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
