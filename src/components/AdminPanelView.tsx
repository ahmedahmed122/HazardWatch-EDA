import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileUp,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import type { BrandingSettings } from '../types/risk';
import { compressImageFile } from '../utils/imageCompression';
import { useLanguage } from '../context/LanguageContext';
import { BrandLogo } from './BrandLogo';

interface AdminPanelViewProps {
  branding: BrandingSettings;
  onSaveBranding: (settings: Omit<BrandingSettings, 'updatedAt'>) => Promise<void>;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => void;
}

export function AdminPanelView({
  branding,
  onSaveBranding,
  onExportBackup,
  onImportBackup,
}: AdminPanelViewProps) {
  const { lang, t } = useLanguage();

  const [orgNameEn, setOrgNameEn] = useState(branding.orgNameEn);
  const [orgNameAr, setOrgNameAr] = useState(branding.orgNameAr);
  const [logoDataUrl, setLogoDataUrl] = useState(branding.logoDataUrl);
  const [departments, setDepartments] = useState<string[]>(branding.departments);
  const [newDepartment, setNewDepartment] = useState('');
  const [logoError, setLogoError] = useState('');
  const [backupError, setBackupError] = useState('');
  const [savingBranding, setSavingBranding] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setOrgNameEn(branding.orgNameEn);
    setOrgNameAr(branding.orgNameAr);
    setLogoDataUrl(branding.logoDataUrl);
    setDepartments(branding.departments);
  }, [branding]);

  const previewOrgName =
    lang === 'ar' ? orgNameAr || branding.orgNameAr : orgNameEn || branding.orgNameEn;

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoError('');
    try {
      const compressed = await compressImageFile(file, {
        maxBytes: 195 * 1024,
        maxDimension: 512,
        allowSvg: true,
      });
      setLogoDataUrl(compressed);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      setLogoError(
        code === 'UNSUPPORTED_FORMAT'
          ? t.addRisk.photoErrorFormat
          : t.addRisk.photoErrorSize
      );
    }
    e.target.value = '';
  }

  function handleAddDepartment() {
    const trimmed = newDepartment.trim();
    if (!trimmed) return;
    if (departments.includes(trimmed) || departments.length >= 40) return;
    setDepartments((prev) => [...prev, trimmed]);
    setNewDepartment('');
  }

  function handleRemoveDepartment(dept: string) {
    if (departments.length <= 1) return;
    setDepartments((prev) => prev.filter((d) => d !== dept));
  }

  async function handleBackupFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBackupError('');
    try {
      const text = await file.text();
      onImportBackup(text);
    } catch {
      setBackupError(t.admin.backupImportError);
    }
    e.target.value = '';
  }

  async function handleSaveBrandingSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSavingBranding(true);
    setSavedNotice(false);
    try {
      await onSaveBranding({
        orgNameEn: orgNameEn.trim() || branding.orgNameEn,
        orgNameAr: orgNameAr.trim() || branding.orgNameAr,
        logoDataUrl,
        autoApproveUsers: true,
        departments,
      });
      setSavedNotice(true);
    } finally {
      setSavingBranding(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.admin.title}</h1>
        <p className="text-sm text-slate-500 mt-1">{t.admin.subtitle}</p>
      </div>

      <form onSubmit={handleSaveBrandingSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
            <div className="pb-3 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">{t.admin.brandingTitle}</h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                {t.admin.brandingSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="brand-en" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.admin.orgNameEn}
                </label>
                <input
                  id="brand-en"
                  type="text"
                  required
                  maxLength={120}
                  value={orgNameEn}
                  onChange={(e) => setOrgNameEn(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
              <div>
                <label htmlFor="brand-ar" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.admin.orgNameAr}
                </label>
                <input
                  id="brand-ar"
                  type="text"
                  required
                  dir="rtl"
                  maxLength={120}
                  value={orgNameAr}
                  onChange={(e) => setOrgNameAr(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
            </div>

            {/* Custom Logo Upload */}
            <div className="pt-2">
              <div className="text-xs font-semibold text-slate-700">{t.admin.logoSection}</div>
              <p className="text-xs text-slate-500 mt-0.5 mb-3">{t.admin.logoHint}</p>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer transition-colors">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{t.admin.uploadLogo}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml,image/webp"
                    onChange={handleLogoUpload}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setLogoDataUrl('')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t.admin.resetLogo}</span>
                </button>
              </div>
              {logoError && <p className="mt-2 text-xs text-red-700">{logoError}</p>}
            </div>
          </section>

          {/* Managed Departments */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="pb-3 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">{t.admin.departmentsTitle}</h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                {t.admin.departmentsHint}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                maxLength={120}
                value={newDepartment}
                onChange={(e) => setNewDepartment(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddDepartment();
                  }
                }}
                placeholder={t.admin.addDepartmentPlaceholder}
                className="flex-1 px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
              <button
                type="button"
                onClick={handleAddDepartment}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>{t.admin.addDepartmentBtn}</span>
              </button>
            </div>

            <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
              {departments.map((dept) => (
                <li
                  key={dept}
                  className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-sm text-slate-800"
                >
                  <span>{dept}</span>
                  <button
                    type="button"
                    disabled={departments.length <= 1}
                    onClick={() => handleRemoveDepartment(dept)}
                    aria-label={`Remove ${dept}`}
                    className="p-1 text-slate-400 hover:text-red-600 disabled:opacity-30 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Live Brand Preview & Save Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
            <div className="text-xs font-semibold text-slate-500">Live Brand Preview</div>

            <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 flex items-center gap-3">
              <BrandLogo logoUrl={logoDataUrl} orgName={previewOrgName} size="md" />
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 truncate">{orgNameEn}</div>
                <div className="text-xs text-slate-600 truncate" dir="rtl">
                  {orgNameAr}
                </div>
              </div>
            </div>

            {savedNotice && (
              <div
                role="status"
                className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{t.admin.savedSuccess}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={savingBranding}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-60 cursor-pointer"
            >
              {savingBranding ? t.common.loading : t.admin.saveBrandingBtn}
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3.5">
            <div>
              <h2 className="text-sm font-bold text-slate-900">{t.admin.backupTitle}</h2>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{t.admin.backupHint}</p>
            </div>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={onExportBackup}
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-3.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{t.admin.exportBackupBtn}</span>
              </button>
              <label className="w-full inline-flex items-center justify-center gap-2 py-2 px-3.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer">
                <FileUp className="h-3.5 w-3.5" />
                <span>{t.admin.importBackupBtn}</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={handleBackupFileUpload}
                  className="sr-only"
                />
              </label>
            </div>
            {backupError && <p className="text-xs text-red-700">{backupError}</p>}
          </div>
        </aside>
      </form>
    </div>
  );
}
