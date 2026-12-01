import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  ClipboardCheck,
  Edit3,
  Image as ImageIcon,
  Plus,
  Printer,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import type {
  ActionStatus,
  BrandingSettings,
  ControlType,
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
  addDaysIsoDate,
  calculateEvaluation,
  computeAverageEvaluation,
  formatDecimalScore,
  getTodayIsoDate,
  isDateOverdue,
  LIKELIHOOD_CRITERIA,
  RISK_CATEGORIES,
  RISK_STATUSES,
  SEVERITY_CRITERIA,
  TIER_CONFIG,
} from '../utils/riskScoring';
import {
  computeControlEffectiveness,
  CONTROL_HIERARCHY_ORDER,
  CONTROL_TYPE_META,
  getRecommendedMitigations,
  type RecommendedControl,
} from '../utils/mitigationGuide';
import { compressImageFile } from '../utils/imageCompression';
import { useLanguage } from '../context/LanguageContext';
import { ReportPreviewModal } from './ReportPreviewModal';

interface RiskDetailViewProps {
  branding: BrandingSettings;
  profile: UserProfile;
  risk: RiskRecord;
  evaluations: RiskEvaluation[];
  actions: MitigationAction[];
  ratings: RiskRating[];
  onBack: () => void;
  onUpdateStatus: (status: RiskStatus) => Promise<void>;
  onUpdateDetails: (updates: {
    title: string;
    description: string;
    department: string;
    location: string;
    category: RiskCategory;
    nextReviewDate: string;
    photoDataUrl: string;
  }) => Promise<void>;
  onDeleteRisk: () => Promise<void>;
  onAddAction: (input: {
    controlMeasure: string;
    assignedToName: string;
    dueDate: string;
    controlType?: ControlType;
  }) => Promise<void>;
  onUpdateAction: (
    actionId: string,
    updates: {
      controlMeasure?: string;
      assignedToName?: string;
      dueDate?: string;
      status?: ActionStatus;
      evidencePhotoDataUrl?: string;
      controlType?: ControlType;
    }
  ) => Promise<void>;
  onLogReEvaluation: (input: {
    stage: 'followup' | 'residual';
    severityPeople: ScaleScore;
    severityProperty: ScaleScore;
    likelihood: ScaleScore;
    notes: string;
    nextReviewDate: string;
    nextStatus?: RiskStatus;
  }) => Promise<void>;
  onSubmitRating: (input: {
    evaluatorName?: string;
    evaluatorDepartment?: string;
    severityPeople: ScaleScore;
    severityProperty: ScaleScore;
    likelihood: ScaleScore;
    notes: string;
  }) => Promise<void>;
}

export function RiskDetailView({
  branding,
  profile,
  risk,
  evaluations,
  actions,
  ratings,
  onBack,
  onUpdateStatus,
  onUpdateDetails,
  onDeleteRisk,
  onAddAction,
  onUpdateAction,
  onLogReEvaluation,
  onSubmitRating,
}: RiskDetailViewProps) {
  const { lang, isRtl, t } = useLanguage();
  const todayIso = getTodayIsoDate();

  const isAdmin = profile.role === 'admin';
  const isReviewerOrAdmin = profile.role === 'reviewer' || profile.role === 'admin';
  const isClosedLocked = risk.status === 'closed' && !isAdmin;
  const canEditDetails =
    !isClosedLocked && (isReviewerOrAdmin || risk.createdByUid === profile.uid);
  const [actionError, setActionError] = useState('');

  // Edit Details Modal state
  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState(risk.title);
  const [editDesc, setEditDesc] = useState(risk.description);
  const [editDept, setEditDept] = useState(risk.department);
  const [editLoc, setEditLoc] = useState(risk.location);
  const [editCat, setEditCat] = useState<RiskCategory>(risk.category);
  const [editNextReview, setEditNextReview] = useState(risk.nextReviewDate);
  const [editPhoto, setEditPhoto] = useState(risk.photoDataUrl);
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete confirmation modal
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Add Action inline form
  const [showAddAction, setShowAddAction] = useState(false);
  const [newMeasure, setNewMeasure] = useState('');
  const [newControlType, setNewControlType] = useState<ControlType>('engineering');
  const [newOwner, setNewOwner] = useState('');
  const [newDue, setNewDue] = useState(() => addDaysIsoDate(7));
  const [savingAction, setSavingAction] = useState(false);

  // Mitigation Guide visibility (expanded by default when risk isn't acceptable yet)
  const [guideOpen, setGuideOpen] = useState(() => risk.currentEval.score > 6);

  // Edit Action inline state
  const [editingActionId, setEditingActionId] = useState<string | null>(null);
  const [editActionMeasure, setEditActionMeasure] = useState('');
  const [editActionType, setEditActionType] = useState<ControlType>('engineering');
  const [editActionOwner, setEditActionOwner] = useState('');
  const [editActionDue, setEditActionDue] = useState('');

  // Evidence lightbox
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

  // Re-Evaluation modal state
  const [reEvalOpen, setReEvalOpen] = useState(false);
  const [reStage, setReStage] = useState<'followup' | 'residual'>('residual');
  const [rePeople, setRePeople] = useState<ScaleScore>(risk.currentEval.severityPeople);
  const [reProperty, setReProperty] = useState<ScaleScore>(risk.currentEval.severityProperty);
  const [reLikelihood, setReLikelihood] = useState<ScaleScore>(risk.currentEval.likelihood);
  const [reNotes, setReNotes] = useState('');
  const [reNextReview, setReNextReview] = useState(() => addDaysIsoDate(14));
  const [reNextStatus, setReNextStatus] = useState<'' | RiskStatus>('');
  const [savingReEval, setSavingReEval] = useState(false);

  // Team Rating modal state (available to everyone without sign-in)
  const [ratingOpen, setRatingOpen] = useState(false);
  const [ratingEvaluatorName, setRatingEvaluatorName] = useState(profile.displayName);
  const [ratingEvaluatorDept, setRatingEvaluatorDept] = useState(profile.department);
  const [ratingPeople, setRatingPeople] = useState<ScaleScore>(risk.currentEval.severityPeople);
  const [ratingProperty, setRatingProperty] = useState<ScaleScore>(risk.currentEval.severityProperty);
  const [ratingLikelihood, setRatingLikelihood] = useState<ScaleScore>(risk.currentEval.likelihood);
  const [ratingNotes, setRatingNotes] = useState('');
  const [savingRating, setSavingRating] = useState(false);
  const [ratingError, setRatingError] = useState('');
  const [detailReportOpen, setDetailReportOpen] = useState(false);

  const rePreview = useMemo(
    () => calculateEvaluation(rePeople, reProperty, reLikelihood),
    [rePeople, reProperty, reLikelihood]
  );

  const ratingPreview = useMemo(
    () => calculateEvaluation(ratingPeople, ratingProperty, ratingLikelihood),
    [ratingPeople, ratingProperty, ratingLikelihood]
  );

  const normalizedMyName = profile.displayName.trim().toLowerCase();
  const myRating = useMemo(
    () =>
      ratings.find(
        (r) =>
          r.uid === profile.uid ||
          r.evaluatorName.trim().toLowerCase() === normalizedMyName
      ) ?? null,
    [ratings, profile.uid, normalizedMyName]
  );

  const liveAverage = useMemo(() => {
    if (ratings.length > 0) {
      return computeAverageEvaluation(ratings);
    }
    if (risk.averageEval && risk.averageEval.evaluatorCount > 0) {
      return risk.averageEval;
    }
    return computeAverageEvaluation([risk.currentEval]);
  }, [ratings, risk.averageEval, risk.currentEval]);

  const sortedRatings = useMemo(
    () =>
      [...ratings].sort(
        (a, b) => (b.updatedAt?.getTime() ?? 0) - (a.updatedAt?.getTime() ?? 0)
      ),
    [ratings]
  );

  const completedControlsCount = useMemo(
    () => actions.filter((a) => a.status === 'completed').length,
    [actions]
  );

  const hasPostControlEval = useMemo(
    () => evaluations.some((ev) => ev.stage === 'followup' || ev.stage === 'residual'),
    [evaluations]
  );

  const effectiveness = useMemo(
    () =>
      computeControlEffectiveness(
        risk.initialEval.score,
        risk.currentEval.score,
        completedControlsCount,
        actions.length,
        hasPostControlEval
      ),
    [
      risk.initialEval.score,
      risk.currentEval.score,
      completedControlsCount,
      actions.length,
      hasPostControlEval,
    ]
  );

  const playbook = useMemo(
    () => getRecommendedMitigations(risk.category, risk.currentEval.tier),
    [risk.category, risk.currentEval.tier]
  );

  const existingMeasuresLower = useMemo(
    () => new Set(actions.map((a) => a.controlMeasure.trim().toLowerCase())),
    [actions]
  );

  const avgMeta = TIER_CONFIG[liveAverage.tier];
  const initialMeta = TIER_CONFIG[risk.initialEval.tier];
  const currentMeta = TIER_CONFIG[risk.currentEval.tier];
  const riskOverdue = isDateOverdue(risk.nextReviewDate, risk.status, todayIso);

  function openEditModal() {
    setEditTitle(risk.title);
    setEditDesc(risk.description);
    setEditDept(risk.department);
    setEditLoc(risk.location);
    setEditCat(risk.category);
    setEditNextReview(risk.nextReviewDate);
    setEditPhoto(risk.photoDataUrl);
    setEditOpen(true);
  }

  async function handleSaveDetails(e: React.FormEvent) {
    e.preventDefault();
    if (!editTitle.trim() || !editLoc.trim() || !editNextReview) return;
    setActionError('');
    setSavingEdit(true);
    try {
      await onUpdateDetails({
        title: editTitle.trim(),
        description: editDesc.trim(),
        department: editDept,
        location: editLoc.trim(),
        category: editCat,
        nextReviewDate: editNextReview,
        photoDataUrl: editPhoto,
      });
      setEditOpen(false);
    } catch {
      setActionError(t.detail.saveErrorBanner);
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleEditPhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, {
        maxBytes: 245 * 1024,
        maxDimension: 1280,
      });
      setEditPhoto(compressed);
    } catch {
      // ignore invalid file
    }
    e.target.value = '';
  }

  function handleApplySuggestedControl(rec: RecommendedControl) {
    setNewMeasure(lang === 'ar' ? rec.measureAr : rec.measureEn);
    setNewControlType(rec.controlType);
    if (!newOwner.trim()) {
      setNewOwner(profile.displayName || '');
    }
    setShowAddAction(true);
  }

  async function handleAddActionSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newMeasure.trim() || !newOwner.trim() || !newDue) return;
    setActionError('');
    setSavingAction(true);
    try {
      await onAddAction({
        controlMeasure: newMeasure.trim(),
        assignedToName: newOwner.trim(),
        dueDate: newDue,
        controlType: newControlType,
      });
      setNewMeasure('');
      setNewControlType('engineering');
      setNewOwner('');
      setNewDue(addDaysIsoDate(7));
      setShowAddAction(false);
    } catch {
      setActionError(t.detail.saveErrorBanner);
    } finally {
      setSavingAction(false);
    }
  }

  function startEditAction(act: MitigationAction) {
    setEditingActionId(act.id);
    setEditActionMeasure(act.controlMeasure);
    setEditActionType(act.controlType ?? 'engineering');
    setEditActionOwner(act.assignedToName);
    setEditActionDue(act.dueDate);
  }

  async function saveEditedAction(actionId: string) {
    if (!editActionMeasure.trim() || !editActionOwner.trim() || !editActionDue) return;
    setActionError('');
    try {
      await onUpdateAction(actionId, {
        controlMeasure: editActionMeasure.trim(),
        assignedToName: editActionOwner.trim(),
        dueDate: editActionDue,
        controlType: editActionType,
      });
      setEditingActionId(null);
    } catch {
      setActionError(t.detail.saveErrorBanner);
    }
  }

  async function handleEvidenceUpload(
    actionId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setActionError('');
    try {
      const compressed = await compressImageFile(file, {
        maxBytes: 245 * 1024,
        maxDimension: 1200,
      });
      await onUpdateAction(actionId, { evidencePhotoDataUrl: compressed });
    } catch {
      setActionError(t.detail.saveErrorBanner);
    }
    e.target.value = '';
  }

  function openRatingModal() {
    setRatingError('');
    setRatingEvaluatorName(myRating?.evaluatorName || profile.displayName);
    setRatingEvaluatorDept(myRating?.evaluatorDepartment || profile.department);
    if (myRating) {
      setRatingPeople(myRating.severityPeople);
      setRatingProperty(myRating.severityProperty);
      setRatingLikelihood(myRating.likelihood);
      setRatingNotes(myRating.notes);
    } else {
      setRatingPeople(risk.currentEval.severityPeople);
      setRatingProperty(risk.currentEval.severityProperty);
      setRatingLikelihood(risk.currentEval.likelihood);
      setRatingNotes('');
    }
    setRatingOpen(true);
  }

  async function handleSubmitRatingForm(e: React.FormEvent) {
    e.preventDefault();
    setRatingError('');
    setSavingRating(true);
    try {
      await onSubmitRating({
        evaluatorName: ratingEvaluatorName.trim() || profile.displayName,
        evaluatorDepartment: ratingEvaluatorDept || profile.department,
        severityPeople: ratingPeople,
        severityProperty: ratingProperty,
        likelihood: ratingLikelihood,
        notes: ratingNotes.trim(),
      });
      setRatingOpen(false);
    } catch {
      setRatingError(t.detail.saveErrorBanner);
    } finally {
      setSavingRating(false);
    }
  }

  function openReEvalModal(defaultStage: 'followup' | 'residual' = 'residual') {
    setReStage(defaultStage);
    setRePeople(risk.currentEval.severityPeople);
    setReProperty(risk.currentEval.severityProperty);
    setReLikelihood(risk.currentEval.likelihood);
    setReNotes('');
    setReNextReview(addDaysIsoDate(14));
    setReNextStatus('');
    setReEvalOpen(true);
  }

  async function handleSubmitReEval(e: React.FormEvent) {
    e.preventDefault();
    if (!reNextReview) return;
    setActionError('');
    setSavingReEval(true);
    try {
      await onLogReEvaluation({
        stage: reStage,
        severityPeople: rePeople,
        severityProperty: reProperty,
        likelihood: reLikelihood,
        notes: reNotes.trim(),
        nextReviewDate: reNextReview,
        nextStatus: reNextStatus || undefined,
      });
      setReEvalOpen(false);
    } catch {
      setActionError(t.detail.saveErrorBanner);
    } finally {
      setSavingReEval(false);
    }
  }

  async function handleConfirmDelete() {
    setActionError('');
    setDeleting(true);
    try {
      await onDeleteRisk();
    } catch {
      setActionError(t.detail.saveErrorBanner);
    } finally {
      setDeleting(false);
      setDeleteConfirmOpen(false);
    }
  }

  async function handleStatusChange(nextStatus: RiskStatus) {
    setActionError('');
    try {
      await onUpdateStatus(nextStatus);
    } catch {
      setActionError(t.detail.saveErrorBanner);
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
    <div className="space-y-6">
      {/* Top Breadcrumb & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 self-start cursor-pointer"
        >
          <ArrowLeft className={`h-4 w-4 ${isRtl ? 'rotate-180' : ''}`} />
          <span>{t.detail.backToDashboard}</span>
        </button>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => setDetailReportOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{t.dashboard.printReport}</span>
          </button>
          {canEditDetails && (
            <button
              type="button"
              onClick={openEditModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>{t.detail.editDetails}</span>
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => setDeleteConfirmOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.detail.deleteRisk}</span>
            </button>
          )}
        </div>
      </div>

      {actionError && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm font-medium text-red-800 flex items-center justify-between gap-3"
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError('')}
            aria-label={t.common.close}
            className="p-1 text-red-700 hover:bg-red-100 rounded cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {isClosedLocked && (
        <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200 text-xs sm:text-sm text-slate-700">
          {t.detail.closedLockNotice}
        </div>
      )}

      {/* Hazard Overview Header Card */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
              <span className="font-mono-tabular font-bold text-slate-800">{risk.riskCode}</span>
              <span aria-hidden="true">·</span>
              <span>{t.categories[risk.category]}</span>
              <span aria-hidden="true">·</span>
              <span>{risk.department}</span>
              <span aria-hidden="true">·</span>
              <span>
                {t.detail.reportedBy}: {risk.createdByName}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
              {risk.title}
            </h1>
            {risk.description && (
              <p className="text-sm text-slate-600 leading-relaxed pt-1 max-w-3xl">
                {risk.description}
              </p>
            )}
            <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
              <div>
                <span className="text-slate-400">{t.detail.location}:</span>{' '}
                <span className="font-semibold text-slate-800">{risk.location}</span>
              </div>
              <div>
                <span className="text-slate-400">{t.detail.nextReview}:</span>{' '}
                <span
                  className={`font-mono-tabular font-semibold ${
                    riskOverdue ? 'text-red-700' : 'text-slate-800'
                  }`}
                >
                  {risk.nextReviewDate} {riskOverdue ? `(${t.dashboard.overdueTag})` : ''}
                </span>
              </div>
            </div>
          </div>

          {/* Status Selector */}
          <div className="w-full lg:w-56 shrink-0">
            <label
              htmlFor="risk-status-select"
              className="block text-xs font-semibold text-slate-600 mb-1.5"
            >
              {t.detail.statusLabel}
            </label>
            <select
              id="risk-status-select"
              disabled={isClosedLocked}
              value={risk.status}
              onChange={(e) => void handleStatusChange(e.target.value as RiskStatus)}
              className="w-full px-3 py-2 text-sm font-semibold border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-600 disabled:bg-slate-100 disabled:text-slate-500"
            >
              {RISK_STATUSES.map((st) => (
                <option
                  key={st}
                  value={st}
                  disabled={st === 'closed' && !isReviewerOrAdmin}
                >
                  {t.statuses[st]}
                </option>
              ))}
            </select>
            {!isReviewerOrAdmin && (
              <p className="mt-1.5 text-[11px] text-slate-500">
                {t.detail.closeRestrictedHint}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Score Progression Bar + Site Photo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section
          data-testid="control-effectiveness-card"
          className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">{t.detail.progressionTitle}</h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                <span
                  data-testid="control-effectiveness-status"
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-semibold border ${
                    effectiveness.status === 'controlled'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : effectiveness.status === 'reduced'
                        ? 'bg-sky-50 text-sky-800 border-sky-200'
                        : effectiveness.status === 'increased'
                          ? 'bg-red-50 text-red-800 border-red-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {effectiveness.status === 'controlled'
                    ? t.detail.controlStatusControlled
                    : effectiveness.status === 'reduced'
                      ? t.detail.controlStatusReduced
                      : effectiveness.status === 'pending_eval'
                        ? t.detail.controlStatusPendingEval
                        : effectiveness.status === 'increased'
                          ? t.detail.controlStatusIncreased
                          : t.detail.controlStatusUnchanged}
                </span>
                <span className="font-mono-tabular text-slate-500">
                  {t.detail.controlsAppliedLabel}:{' '}
                  <strong className="text-slate-800">
                    {effectiveness.completedControls}/{effectiveness.totalControls}
                  </strong>
                </span>
                {effectiveness.delta < 0 && (
                  <span
                    data-testid="control-reduction-percent"
                    className="font-mono-tabular font-bold text-emerald-700"
                  >
                    −{effectiveness.reductionPercent}% ({t.detail.reductionLabel}{' '}
                    {Math.abs(effectiveness.delta)})
                  </span>
                )}
                {effectiveness.delta > 0 && (
                  <span className="font-mono-tabular font-bold text-red-700">
                    +{effectiveness.delta} ({t.detail.increasedLabel})
                  </span>
                )}
              </div>
            </div>

            {isReviewerOrAdmin && !isClosedLocked && (
              <button
                type="button"
                onClick={() => openReEvalModal('residual')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors self-start shrink-0 cursor-pointer"
              >
                <ClipboardCheck className="h-4 w-4" />
                <span>{t.detail.evaluateAfterControlsBtn}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-4">
            {/* Before Controls (Initial) Score Block */}
            <div className="border border-slate-200 rounded-xl p-4">
              <div className="text-xs font-semibold text-slate-500">{t.detail.initialRisk}</div>
              <div className="mt-2.5 flex items-center gap-3">
                <span
                  style={{ backgroundColor: initialMeta.bgHex, color: initialMeta.textHex }}
                  className="h-12 w-12 rounded-lg font-mono-tabular text-xl font-bold flex items-center justify-center shrink-0"
                >
                  {risk.initialEval.score}
                </span>
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {lang === 'ar' ? initialMeta.labelAr : initialMeta.labelEn}
                  </div>
                  <div className="text-xs text-slate-500 font-mono-tabular mt-0.5">
                    {t.detail.finalSevShort} {risk.initialEval.severityFinal} ×{' '}
                    {t.detail.likelihoodShort} {risk.initialEval.likelihood}
                  </div>
                </div>
              </div>
              <div className="mt-3 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${(risk.initialEval.score / 25) * 100}%`,
                    backgroundColor: initialMeta.bgHex,
                  }}
                />
              </div>
            </div>

            <div className="flex justify-center text-slate-400">
              <ArrowRight className={`h-5 w-5 ${isRtl ? 'rotate-180' : ''}`} />
            </div>

            {/* After Controls (Residual) Score Block */}
            <div className="border border-slate-200 rounded-xl p-4">
              <div className="text-xs font-semibold text-slate-500">{t.detail.currentRisk}</div>
              <div className="mt-2.5 flex items-center gap-3">
                <span
                  data-testid="detail-current-score"
                  style={{ backgroundColor: currentMeta.bgHex, color: currentMeta.textHex }}
                  className="h-12 w-12 rounded-lg font-mono-tabular text-xl font-bold flex items-center justify-center shrink-0"
                >
                  {risk.currentEval.score}
                </span>
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {lang === 'ar' ? currentMeta.labelAr : currentMeta.labelEn}
                  </div>
                  <div className="text-xs text-slate-500 font-mono-tabular mt-0.5">
                    {t.detail.finalSevShort} {risk.currentEval.severityFinal} ×{' '}
                    {t.detail.likelihoodShort} {risk.currentEval.likelihood}
                  </div>
                </div>
              </div>
              <div className="mt-3 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${(risk.currentEval.score / 25) * 100}%`,
                    backgroundColor: currentMeta.bgHex,
                  }}
                />
              </div>
            </div>
          </div>

          {!isReviewerOrAdmin && (
            <p className="text-xs text-slate-500">{t.detail.reviewerEvalHint}</p>
          )}
        </section>

        {/* Site Photo Panel */}
        <section className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
          <h2 className="text-sm font-bold text-slate-900 mb-3">{t.detail.sitePhotoTitle}</h2>
          {risk.photoDataUrl ? (
            <button
              type="button"
              onClick={() => setPreviewImageUrl(risk.photoDataUrl)}
              className="flex-1 overflow-hidden rounded-lg border border-slate-200 cursor-pointer group"
            >
              <img
                src={risk.photoDataUrl}
                alt={risk.title}
                className="w-full h-44 object-cover group-hover:scale-[1.02] transition-transform"
              />
            </button>
          ) : (
            <div className="flex-1 min-h-[150px] rounded-lg bg-slate-50 border border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 p-4 text-center">
              <ImageIcon className="h-7 w-7 mb-2" />
              <span className="text-xs">{t.detail.noPhoto}</span>
            </div>
          )}
        </section>
      </div>

      {/* Multi-Evaluator Team Risk Assessments & Consensus Average */}
      <section
        className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5"
        aria-labelledby="team-evaluations-heading"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2
              id="team-evaluations-heading"
              className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2"
            >
              <Users className="h-5 w-5 text-slate-700 shrink-0" />
              <span>{t.detail.teamSectionTitle}</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {t.detail.teamSectionSubtitle}
            </p>
          </div>

          {!isClosedLocked && (
            <button
              type="button"
              onClick={openRatingModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserCheck className="h-4 w-4" />
              <span>
                {myRating ? t.detail.updateMyRatingBtn : t.detail.submitMyRatingBtn}
              </span>
            </button>
          )}
        </div>

        {/* Consensus Average Metric Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
          {/* Colored Average Score Card */}
          <div
            style={{ backgroundColor: avgMeta.bgHex, color: avgMeta.textHex }}
            className="col-span-2 lg:col-span-1 rounded-xl p-4 flex flex-col justify-between"
          >
            <div className="text-xs font-semibold opacity-90">
              {t.detail.teamAvgScoreLabel}
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span
                data-testid="team-avg-score"
                className="text-3xl font-bold font-mono-tabular leading-none"
              >
                {formatDecimalScore(liveAverage.avgScore)}
              </span>
              <span className="text-xs font-mono-tabular opacity-80">/ 25</span>
            </div>
            <div className="text-xs font-bold mt-2 leading-tight">
              {lang === 'ar' ? avgMeta.labelAr : avgMeta.labelEn}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between">
            <div className="text-xs font-semibold text-slate-500">
              {t.detail.teamEvaluatorsLabel}
            </div>
            <div
              data-testid="team-evaluator-count"
              className="mt-2 text-2xl font-bold text-slate-900 font-mono-tabular"
            >
              {liveAverage.evaluatorCount}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {liveAverage.evaluatorCount === 1
                ? t.dashboard.evaluatorsSingular
                : t.dashboard.evaluatorsPlural}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between">
            <div className="text-xs font-semibold text-slate-500">
              {t.detail.avgPeopleLabel}
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900 font-mono-tabular">
              {formatDecimalScore(liveAverage.avgSeverityPeople)}
              <span className="text-xs font-normal text-slate-500"> / 5</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1">{t.detail.peopleShort}</div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between">
            <div className="text-xs font-semibold text-slate-500">
              {t.detail.avgPropertyLabel}
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900 font-mono-tabular">
              {formatDecimalScore(liveAverage.avgSeverityProperty)}
              <span className="text-xs font-normal text-slate-500"> / 5</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1">{t.detail.propertyShort}</div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between">
            <div className="text-xs font-semibold text-slate-500">
              {t.detail.avgFinalSevLabel} × {t.detail.avgLikelihoodLabel}
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900 font-mono-tabular">
              {formatDecimalScore(liveAverage.avgSeverityFinal)} ×{' '}
              {formatDecimalScore(liveAverage.avgLikelihood)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 font-mono-tabular">
              ({liveAverage.roundedSeverity} × {liveAverage.roundedLikelihood})
            </div>
          </div>
        </div>

        {/* Individual Evaluators Table */}
        {sortedRatings.length === 0 ? (
          <p className="py-4 text-sm text-slate-500 text-center">{t.detail.noTeamRatings}</p>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-start border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-4 text-start">{t.detail.colEvaluator}</th>
                  <th className="py-2.5 px-3 text-center whitespace-nowrap">{t.detail.colPeople}</th>
                  <th className="py-2.5 px-3 text-center whitespace-nowrap">{t.detail.colProperty}</th>
                  <th className="py-2.5 px-3 text-center whitespace-nowrap">{t.detail.colFinalSev}</th>
                  <th className="py-2.5 px-3 text-center whitespace-nowrap">{t.detail.colLikelihood}</th>
                  <th className="py-2.5 px-3 text-center whitespace-nowrap">{t.detail.colScore}</th>
                  <th className="py-2.5 px-4 text-end whitespace-nowrap">{t.detail.colDate}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedRatings.map((r) => {
                  const rMeta = TIER_CONFIG[r.tier];
                  const isMine =
                    r.uid === profile.uid ||
                    r.evaluatorName.trim().toLowerCase() === normalizedMyName;
                  return (
                    <tr
                      key={r.id}
                      className={isMine ? 'bg-sky-50/40' : 'hover:bg-slate-50/70'}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-slate-900">{r.evaluatorName}</span>
                          {isMine && (
                            <span className="px-1.5 py-0.5 text-[10px] font-bold bg-slate-900 text-white rounded">
                              {t.detail.yourRatingBadge}
                            </span>
                          )}
                        </div>
                        {r.evaluatorDepartment && (
                          <div className="text-xs text-slate-500 mt-0.5">
                            {r.evaluatorDepartment}
                          </div>
                        )}
                        {r.notes && (
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed max-w-xl">
                            {r.notes}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-3 text-center font-mono-tabular text-slate-700">
                        {r.severityPeople}
                      </td>
                      <td className="py-3 px-3 text-center font-mono-tabular text-slate-700">
                        {r.severityProperty}
                      </td>
                      <td className="py-3 px-3 text-center font-mono-tabular font-bold text-slate-900">
                        {r.severityFinal}
                      </td>
                      <td className="py-3 px-3 text-center font-mono-tabular font-bold text-slate-900">
                        {r.likelihood}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span
                          style={{ backgroundColor: rMeta.bgHex, color: rMeta.textHex }}
                          className="inline-flex items-center justify-center min-w-[32px] px-2 py-0.5 rounded text-xs font-bold font-mono-tabular"
                        >
                          {r.score}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-end text-xs font-mono-tabular text-slate-500 whitespace-nowrap">
                        {formatDate(r.updatedAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* How to Mitigate This Risk — ISO 45001 Hierarchy of Controls Playbook */}
      <section
        data-testid="mitigation-guide-section"
        className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
        aria-labelledby="mitigation-guide-heading"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2
              id="mitigation-guide-heading"
              className="text-base font-bold text-slate-900 flex items-center gap-2"
            >
              <ShieldCheck className="h-5 w-5 text-emerald-700 shrink-0" />
              <span>{t.detail.howToMitigateTitle}</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {t.detail.howToMitigateSubtitle}
            </p>
          </div>
          <button
            type="button"
            aria-expanded={guideOpen}
            onClick={() => setGuideOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg self-start sm:self-auto shrink-0 cursor-pointer"
          >
            <span>{guideOpen ? t.detail.hideGuideBtn : t.detail.showGuideBtn}</span>
            {guideOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>

        {/* Tier Urgency & Target Residual Banner */}
        <div
          className={`p-3.5 rounded-xl border text-xs sm:text-sm leading-relaxed ${
            risk.currentEval.tier === 'critical'
              ? 'bg-red-50 border-red-200 text-red-900'
              : risk.currentEval.tier === 'high'
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : risk.currentEval.tier === 'review'
                  ? 'bg-sky-50 border-sky-200 text-sky-900'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          <p className="font-semibold">
            {lang === 'ar' ? playbook.urgencyAr : playbook.urgencyEn}
          </p>
          <p className="mt-1 text-xs opacity-90">
            {lang === 'ar' ? playbook.targetHintAr : playbook.targetHintEn}
          </p>
        </div>

        {guideOpen && (
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            {playbook.controls.map((rec) => {
              const meta = CONTROL_TYPE_META[rec.controlType];
              const measureText = lang === 'ar' ? rec.measureAr : rec.measureEn;
              const impactText = lang === 'ar' ? rec.impactAr : rec.impactEn;
              const alreadyAdded =
                existingMeasuresLower.has(rec.measureEn.trim().toLowerCase()) ||
                existingMeasuresLower.has(rec.measureAr.trim().toLowerCase());

              return (
                <div
                  key={rec.id}
                  className="p-3.5 sm:p-4 bg-white hover:bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold border rounded ${meta.badgeClass}`}
                      >
                        {meta.rank}. {lang === 'ar' ? meta.labelAr : meta.labelEn}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {lang === 'ar' ? meta.descAr : meta.descEn}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 leading-snug">
                      {measureText}
                    </p>
                    <p className="text-xs text-slate-500">{impactText}</p>
                  </div>

                  {!isClosedLocked && (
                    <div className="shrink-0">
                      {alreadyAdded ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg">
                          <Check className="h-3.5 w-3.5" />
                          <span>{t.detail.addedToPlanTag}</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleApplySuggestedControl(rec)}
                          aria-label={`${t.detail.addToActionPlanBtn}: ${measureText}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>{t.detail.addToActionPlanBtn}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Mitigation Actions Checklist */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900">
            {t.detail.actionsTitle}{' '}
            <span className="font-mono-tabular text-xs font-semibold text-slate-500">
              ({completedControlsCount}/{actions.length})
            </span>
          </h2>
          {!isClosedLocked && (
            <button
              type="button"
              onClick={() => setShowAddAction((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg self-start sm:self-auto cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t.detail.addActionBtn}</span>
            </button>
          )}
        </div>

        {/* Inline Add Action Form */}
        {showAddAction && (
          <form
            onSubmit={handleAddActionSubmit}
            className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
          >
            <div>
              <label htmlFor="new-measure" className="block text-xs font-semibold text-slate-700 mb-1">
                {t.detail.controlMeasure} *
              </label>
              <input
                id="new-measure"
                type="text"
                required
                maxLength={500}
                value={newMeasure}
                onChange={(e) => setNewMeasure(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="new-control-type" className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.detail.controlTypeLabel}
                </label>
                <select
                  id="new-control-type"
                  value={newControlType}
                  onChange={(e) => setNewControlType(e.target.value as ControlType)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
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
              <div>
                <label htmlFor="new-owner" className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.detail.assignedTo} *
                </label>
                <input
                  id="new-owner"
                  type="text"
                  required
                  maxLength={120}
                  value={newOwner}
                  onChange={(e) => setNewOwner(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
              <div>
                <label htmlFor="new-due" className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.detail.dueDate} *
                </label>
                <input
                  id="new-due"
                  type="date"
                  required
                  value={newDue}
                  onChange={(e) => setNewDue(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                disabled={savingAction}
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                {t.detail.saveAction}
              </button>
              <button
                type="button"
                onClick={() => setShowAddAction(false)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                {t.common.cancel}
              </button>
            </div>
          </form>
        )}

        {/* Actions List */}
        {actions.length === 0 ? (
          <p className="py-6 text-sm text-slate-500 text-center">{t.detail.noActions}</p>
        ) : (
          <div className="divide-y divide-slate-100 mt-2">
            {actions.map((act) => {
              const overdue = isDateOverdue(act.dueDate, act.status, todayIso);
              const isCompleted = act.status === 'completed';
              const isEditing = editingActionId === act.id;
              const ctMeta = act.controlType ? CONTROL_TYPE_META[act.controlType] : null;

              return (
                <div key={act.id} className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  {isEditing ? (
                    <div className="flex-1 space-y-2.5">
                      <input
                        type="text"
                        value={editActionMeasure}
                        onChange={(e) => setEditActionMeasure(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <select
                          value={editActionType}
                          onChange={(e) => setEditActionType(e.target.value as ControlType)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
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
                        <input
                          type="text"
                          value={editActionOwner}
                          onChange={(e) => setEditActionOwner(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                        <input
                          type="date"
                          value={editActionDue}
                          onChange={(e) => setEditActionDue(e.target.value)}
                          className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void saveEditedAction(act.id)}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg cursor-pointer"
                        >
                          {t.common.save}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingActionId(null)}
                          className="px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 rounded-lg cursor-pointer"
                        >
                          {t.common.cancel}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-3 flex-1">
                      <button
                        type="button"
                        disabled={!isReviewerOrAdmin || isClosedLocked}
                        onClick={() =>
                          void onUpdateAction(act.id, {
                            status: isCompleted ? 'in_progress' : 'completed',
                          })
                        }
                        aria-label={
                          isCompleted
                            ? `${t.detail.reopenAction}: ${act.controlMeasure}`
                            : `${t.detail.markCompleted}: ${act.controlMeasure}`
                        }
                        className={`mt-0.5 shrink-0 transition-colors ${
                          isReviewerOrAdmin && !isClosedLocked
                            ? 'cursor-pointer hover:text-emerald-700'
                            : 'opacity-60 cursor-not-allowed'
                        } ${isCompleted ? 'text-emerald-600' : 'text-slate-400'}`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="h-5 w-5" />
                        ) : (
                          <Circle className="h-5 w-5" />
                        )}
                      </button>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {ctMeta && (
                            <span
                              className={`inline-flex items-center px-1.5 py-0.5 text-[11px] font-semibold border rounded ${ctMeta.badgeClass}`}
                            >
                              {lang === 'ar' ? ctMeta.labelAr : ctMeta.labelEn}
                            </span>
                          )}
                          <span
                            className={`text-sm font-semibold ${
                              isCompleted ? 'line-through text-slate-500' : 'text-slate-900'
                            }`}
                          >
                            {act.controlMeasure}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                          <span>{act.assignedToName}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-mono-tabular ${
                              overdue ? 'text-red-700 font-bold' : ''
                            }`}
                          >
                            {t.detail.dueDate}: {act.dueDate}{' '}
                            {overdue ? `(${t.dashboard.overdueTag})` : ''}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-slate-700">
                            {t.actionStatuses[act.status]}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Action Controls & Evidence */}
                  {!isEditing && (
                    <div className="flex items-center gap-2 flex-wrap shrink-0">
                      {act.evidencePhotoDataUrl && (
                        <button
                          type="button"
                          onClick={() => setPreviewImageUrl(act.evidencePhotoDataUrl)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-sky-800 bg-sky-50 hover:bg-sky-100 rounded-lg cursor-pointer"
                        >
                          <ImageIcon className="h-3.5 w-3.5" />
                          <span>{t.detail.viewEvidence}</span>
                        </button>
                      )}

                      {!isClosedLocked && (isReviewerOrAdmin || !isCompleted) && (
                        <>
                          <label className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer">
                            <Camera className="h-3.5 w-3.5" />
                            <span>{t.detail.uploadEvidence}</span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              onChange={(e) => void handleEvidenceUpload(act.id, e)}
                              className="sr-only"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => startEditAction(act)}
                            aria-label={`Edit ${act.controlMeasure}`}
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Next-step prompt when ≥1 mitigation control is applied */}
        {completedControlsCount > 0 && isReviewerOrAdmin && !isClosedLocked && (
          <div className="mt-4 p-3.5 rounded-xl bg-sky-50 border border-sky-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-xs sm:text-sm font-medium text-sky-950">
              {t.detail.readyToEvaluateHint}
            </p>
            <button
              type="button"
              onClick={() => openReEvalModal('residual')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg shrink-0 self-start sm:self-auto cursor-pointer"
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>{t.detail.evaluateAfterControlsBtn}</span>
            </button>
          </div>
        )}
      </section>

      {/* Re-Evaluation Audit Log */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900">
            {t.detail.auditTitle}{' '}
            <span className="font-mono-tabular text-xs font-semibold text-slate-500">
              ({evaluations.length})
            </span>
          </h2>
          {isReviewerOrAdmin && !isClosedLocked && (
            <button
              type="button"
              onClick={() => openReEvalModal('residual')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg self-start sm:self-auto cursor-pointer"
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>{t.detail.logReEvalBtn}</span>
            </button>
          )}
        </div>

        <ol className="mt-4 space-y-4">
          {[...evaluations]
            .sort((a, b) => (b.evaluatedAt?.getTime() ?? 0) - (a.evaluatedAt?.getTime() ?? 0))
            .map((ev) => {
            const evMeta = TIER_CONFIG[ev.tier];
            return (
              <li
                key={ev.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-start gap-4"
              >
                <div
                  style={{ backgroundColor: evMeta.bgHex, color: evMeta.textHex }}
                  className="h-11 w-11 rounded-lg font-mono-tabular text-lg font-bold flex items-center justify-center shrink-0"
                >
                  {ev.score}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-bold text-slate-900">
                      {t.stages[ev.stage]} —{' '}
                      <span>{lang === 'ar' ? evMeta.labelAr : evMeta.labelEn}</span>
                    </div>
                    <div className="text-xs font-mono-tabular text-slate-500">
                      {formatDate(ev.evaluatedAt)}
                    </div>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 font-mono-tabular">
                    <span>
                      {t.detail.peopleShort}: {ev.severityPeople}
                    </span>
                    <span>·</span>
                    <span>
                      {t.detail.propertyShort}: {ev.severityProperty}
                    </span>
                    <span>·</span>
                    <span className="font-bold text-slate-900">
                      {t.detail.finalSevShort}: {ev.severityFinal}
                    </span>
                    <span>·</span>
                    <span className="font-bold text-slate-900">
                      {t.detail.likelihoodShort}: {ev.likelihood}
                    </span>
                  </div>
                  {ev.notes && (
                    <p className="mt-2 text-sm text-slate-700 leading-relaxed">{ev.notes}</p>
                  )}
                  <div className="mt-2 text-xs text-slate-500">
                    {t.detail.evaluatedBy}: {ev.evaluatedByName} · {t.detail.nextReview}:{' '}
                    <span className="font-mono-tabular">{ev.nextReviewDate}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Log Re-Evaluation Modal */}
      {reEvalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reeval-modal-title"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-100">
              <h3 id="reeval-modal-title" className="text-lg font-bold text-slate-900">
                {t.detail.reEvalModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setReEvalOpen(false)}
                aria-label={t.common.close}
                className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReEval} className="space-y-4">
              {/* Applied & Planned Controls Context Summary */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800">
                    {t.detail.appliedControlsInModalTitle}
                  </span>
                  <span className="text-xs font-mono-tabular font-semibold text-slate-600">
                    {completedControlsCount}/{actions.length} {t.actionStatuses.completed}
                  </span>
                </div>
                {actions.length === 0 || completedControlsCount === 0 ? (
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {t.detail.noCompletedControlsYet}
                  </p>
                ) : null}
                {actions.length > 0 && (
                  <ul className="space-y-1.5 max-h-32 overflow-y-auto pt-0.5">
                    {actions.map((act) => {
                      const done = act.status === 'completed';
                      const ctMeta = act.controlType ? CONTROL_TYPE_META[act.controlType] : null;
                      return (
                        <li
                          key={act.id}
                          className="flex items-start gap-2 text-xs text-slate-700"
                        >
                          {done ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                          )}
                          <span className={done ? 'font-medium text-slate-900' : 'text-slate-500'}>
                            {ctMeta ? `[${lang === 'ar' ? ctMeta.labelAr : ctMeta.labelEn}] ` : ''}
                            {act.controlMeasure}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="re-stage" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.detail.stageLabel}
                  </label>
                  <select
                    id="re-stage"
                    value={reStage}
                    onChange={(e) => setReStage(e.target.value as 'followup' | 'residual')}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="residual">{t.stages.residual}</option>
                    <option value="followup">{t.stages.followup}</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="re-next-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.detail.newNextReviewDate}
                  </label>
                  <input
                    id="re-next-date"
                    type="date"
                    required
                    value={reNextReview}
                    onChange={(e) => setReNextReview(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="re-next-status" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.detail.optionalStatusUpdateLabel}
                  </label>
                  <select
                    id="re-next-status"
                    value={reNextStatus}
                    onChange={(e) => setReNextStatus(e.target.value as '' | RiskStatus)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="">{t.detail.keepCurrentStatusOption}</option>
                    <option value="in_progress">{t.statuses.in_progress}</option>
                    <option value="monitoring">{t.statuses.monitoring}</option>
                    <option value="closed">{t.statuses.closed}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="re-people" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.addRisk.peopleSeverityTitle}
                  </label>
                  <select
                    id="re-people"
                    value={rePeople}
                    onChange={(e) => setRePeople(Number(e.target.value) as ScaleScore)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {SEVERITY_CRITERIA.map((s) => (
                      <option key={s.level} value={s.level}>
                        {s.level} — {lang === 'ar' ? s.labelAr : s.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="re-property" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.addRisk.propertySeverityTitle}
                  </label>
                  <select
                    id="re-property"
                    value={reProperty}
                    onChange={(e) => setReProperty(Number(e.target.value) as ScaleScore)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {SEVERITY_CRITERIA.map((s) => (
                      <option key={s.level} value={s.level}>
                        {s.level} — {lang === 'ar' ? s.labelAr : s.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="re-likelihood" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.addRisk.likelihoodTitle}
                  </label>
                  <select
                    id="re-likelihood"
                    value={reLikelihood}
                    onChange={(e) => setReLikelihood(Number(e.target.value) as ScaleScore)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {LIKELIHOOD_CRITERIA.map((l) => (
                      <option key={l.level} value={l.level}>
                        {l.level} — {lang === 'ar' ? l.labelAr : l.labelEn} ({l.probabilityEn})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Live Before Controls → After Controls Comparison Box */}
              {(() => {
                const modalEff = computeControlEffectiveness(
                  risk.initialEval.score,
                  rePreview.score,
                  completedControlsCount,
                  actions.length,
                  true
                );
                return (
                  <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/70 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700">
                      <span>{t.detail.beforeVsAfterPreviewTitle}</span>
                      {modalEff.delta < 0 ? (
                        <span className="font-mono-tabular font-bold text-emerald-700">
                          −{modalEff.reductionPercent}% (−{Math.abs(modalEff.delta)})
                        </span>
                      ) : modalEff.delta > 0 ? (
                        <span className="font-mono-tabular font-bold text-red-700">
                          +{modalEff.delta}
                        </span>
                      ) : (
                        <span className="font-mono-tabular text-slate-500">0%</span>
                      )}
                    </div>
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                      <div className="flex items-center gap-2.5 bg-white border border-slate-200 rounded-lg p-2.5">
                        <span
                          style={{ backgroundColor: initialMeta.bgHex, color: initialMeta.textHex }}
                          className="h-10 w-10 rounded-lg font-mono-tabular text-lg font-bold flex items-center justify-center shrink-0"
                        >
                          {risk.initialEval.score}
                        </span>
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-slate-500">
                            {t.detail.beforeControlsLabel}
                          </div>
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {lang === 'ar' ? initialMeta.labelAr : initialMeta.labelEn}
                          </div>
                        </div>
                      </div>

                      <ArrowRight className={`h-4 w-4 text-slate-400 ${isRtl ? 'rotate-180' : ''}`} />

                      <div
                        style={{
                          backgroundColor: TIER_CONFIG[rePreview.tier].bgHex,
                          color: TIER_CONFIG[rePreview.tier].textHex,
                        }}
                        className="flex items-center justify-between gap-2.5 rounded-lg p-2.5"
                      >
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold opacity-90">
                            {t.detail.afterControlsLabel} ({rePreview.severityFinal}×{rePreview.likelihood})
                          </div>
                          <div className="text-xs font-bold truncate">
                            {lang === 'ar'
                              ? TIER_CONFIG[rePreview.tier].labelAr
                              : TIER_CONFIG[rePreview.tier].labelEn}
                          </div>
                        </div>
                        <span className="text-2xl font-bold font-mono-tabular shrink-0">
                          {rePreview.score}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {rePreview.tier === 'critical' && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-800 flex items-center gap-2">
                  <AlertOctagon className="h-4 w-4 text-red-600 shrink-0" />
                  <span>{t.addRisk.stopWorkWarning}</span>
                </div>
              )}

              <div>
                <label htmlFor="re-notes" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.detail.notesLabel}
                </label>
                <textarea
                  id="re-notes"
                  rows={3}
                  maxLength={2000}
                  value={reNotes}
                  onChange={(e) => setReNotes(e.target.value)}
                  placeholder={t.detail.notesPlaceholder}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setReEvalOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={savingReEval}
                  className="px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg disabled:opacity-60 cursor-pointer"
                >
                  {savingReEval ? t.common.loading : t.detail.submitReEval}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Risk Details Modal */}
      {editOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">{t.detail.editDetails}</h3>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                aria-label={t.common.close}
                className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveDetails} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.addRisk.riskTitle}
                </label>
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.addRisk.description}
                </label>
                <textarea
                  rows={3}
                  maxLength={3000}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.addRisk.department}
                  </label>
                  <select
                    value={editDept}
                    onChange={(e) => setEditDept(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {Array.from(new Set([...branding.departments, risk.department])).map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.addRisk.location}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={200}
                    value={editLoc}
                    onChange={(e) => setEditLoc(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.addRisk.category}
                  </label>
                  <select
                    value={editCat}
                    onChange={(e) => setEditCat(e.target.value as RiskCategory)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {RISK_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {t.categories[c]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.addRisk.nextReviewDate}
                  </label>
                  <input
                    type="date"
                    required
                    value={editNextReview}
                    onChange={(e) => setEditNextReview(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3 pt-1">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer">
                  <Camera className="h-3.5 w-3.5" />
                  <span>{t.addRisk.uploadPhoto}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleEditPhotoUpload}
                    className="sr-only"
                  />
                </label>
                {editPhoto && (
                  <button
                    type="button"
                    onClick={() => setEditPhoto('')}
                    className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                  >
                    {t.addRisk.removePhoto}
                  </button>
                )}
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-4 py-2 text-sm font-semibold text-white bg-slate-900 rounded-lg cursor-pointer"
                >
                  {t.detail.saveDetails}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal (Admin Only) */}
      {deleteConfirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">{t.detail.confirmDeleteTitle}</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{t.detail.confirmDeleteBody}</p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmOpen(false)}
                className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
              >
                {deleting ? t.common.loading : t.common.delete}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submit / Update Team Member Risk Evaluation Modal */}
      {ratingOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="team-rating-modal-title"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-100">
              <div>
                <h3 id="team-rating-modal-title" className="text-lg font-bold text-slate-900">
                  {t.detail.ratingModalTitle}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{t.detail.ratingModalSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setRatingOpen(false)}
                aria-label={t.common.close}
                className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {ratingError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800"
              >
                {ratingError}
              </div>
            )}

            <form onSubmit={handleSubmitRatingForm} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="team-rating-name"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.nav.yourNameLabel} *
                  </label>
                  <input
                    id="team-rating-name"
                    type="text"
                    required
                    maxLength={120}
                    value={ratingEvaluatorName}
                    onChange={(e) => setRatingEvaluatorName(e.target.value)}
                    placeholder={t.nav.yourNamePlaceholder}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="team-rating-dept"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.nav.yourDepartmentLabel}
                  </label>
                  <select
                    id="team-rating-dept"
                    value={ratingEvaluatorDept}
                    onChange={(e) => setRatingEvaluatorDept(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
                  >
                    {Array.from(
                      new Set([...branding.departments, profile.department].filter(Boolean))
                    ).map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="team-rating-people"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.addRisk.peopleSeverityTitle}
                  </label>
                  <select
                    id="team-rating-people"
                    value={ratingPeople}
                    onChange={(e) => setRatingPeople(Number(e.target.value) as ScaleScore)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {SEVERITY_CRITERIA.map((s) => (
                      <option key={s.level} value={s.level}>
                        {s.level} — {lang === 'ar' ? s.labelAr : s.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="team-rating-property"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.addRisk.propertySeverityTitle}
                  </label>
                  <select
                    id="team-rating-property"
                    value={ratingProperty}
                    onChange={(e) => setRatingProperty(Number(e.target.value) as ScaleScore)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {SEVERITY_CRITERIA.map((s) => (
                      <option key={s.level} value={s.level}>
                        {s.level} — {lang === 'ar' ? s.labelAr : s.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="team-rating-likelihood"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.addRisk.likelihoodTitle}
                  </label>
                  <select
                    id="team-rating-likelihood"
                    value={ratingLikelihood}
                    onChange={(e) => setRatingLikelihood(Number(e.target.value) as ScaleScore)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {LIKELIHOOD_CRITERIA.map((l) => (
                      <option key={l.level} value={l.level}>
                        {l.level} — {lang === 'ar' ? l.labelAr : l.labelEn} ({l.probabilityEn})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Live Score Preview for User's Independent Rating */}
              <div
                style={{
                  backgroundColor: TIER_CONFIG[ratingPreview.tier].bgHex,
                  color: TIER_CONFIG[ratingPreview.tier].textHex,
                }}
                className="rounded-xl p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="text-xs font-semibold opacity-90">
                    {t.addRisk.previewFinalSev} {ratingPreview.severityFinal} ×{' '}
                    {t.addRisk.previewLikelihood} {ratingPreview.likelihood}
                  </div>
                  <div className="text-sm font-bold mt-0.5">
                    {lang === 'ar'
                      ? TIER_CONFIG[ratingPreview.tier].labelAr
                      : TIER_CONFIG[ratingPreview.tier].labelEn}
                  </div>
                </div>
                <div className="text-3xl font-bold font-mono-tabular">{ratingPreview.score}</div>
              </div>

              {ratingPreview.tier === 'critical' && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-800 flex items-center gap-2">
                  <AlertOctagon className="h-4 w-4 text-red-600 shrink-0" />
                  <span>{t.addRisk.stopWorkWarning}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="team-rating-notes"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  {t.detail.ratingNotesLabel}
                </label>
                <textarea
                  id="team-rating-notes"
                  rows={3}
                  maxLength={2000}
                  value={ratingNotes}
                  onChange={(e) => setRatingNotes(e.target.value)}
                  placeholder={t.detail.ratingNotesPlaceholder}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setRatingOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={savingRating}
                  className="px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg disabled:opacity-60 cursor-pointer"
                >
                  {savingRating ? t.common.loading : t.detail.saveRatingBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Evidence / Site Photo Lightbox */}
      {previewImageUrl && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewImageUrl(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-white rounded-xl p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewImageUrl(null)}
              aria-label={t.common.close}
              className="absolute top-3 end-3 p-1.5 bg-slate-900/80 text-white rounded-lg cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={previewImageUrl}
              alt="Inspection photo full preview"
              className="w-full max-h-[80vh] object-contain rounded-lg"
            />
          </div>
        </div>
      )}

      {detailReportOpen && (
        <ReportPreviewModal
          mode="detail"
          branding={branding}
          risk={risk}
          ratings={ratings}
          evaluations={evaluations}
          actions={actions}
          onClose={() => setDetailReportOpen(false)}
        />
      )}
    </div>
  );
}
