import React, { useEffect, useState } from 'react';
import { Globe, Menu, Pencil, X } from 'lucide-react';
import type { AppView, BrandingSettings, UserProfile } from '../types/risk';
import { useLanguage } from '../context/LanguageContext';
import { BrandLogo } from './BrandLogo';

interface TopNavProps {
  branding: BrandingSettings;
  profile: UserProfile;
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onUpdateLocalProfile: (updates: { displayName: string; department: string }) => void;
}

export function TopNav({
  branding,
  profile,
  activeView,
  onNavigate,
  onUpdateLocalProfile,
}: TopNavProps) {
  const { lang, t, toggleLang } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [identityOpen, setIdentityOpen] = useState(false);
  const [draftName, setDraftName] = useState(profile.displayName);
  const [draftDept, setDraftDept] = useState(profile.department);

  useEffect(() => {
    setDraftName(profile.displayName);
    setDraftDept(profile.department);
  }, [profile.displayName, profile.department]);

  const orgName = lang === 'ar' ? branding.orgNameAr : branding.orgNameEn;
  const initials = (profile.displayName || 'TM')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const navItems: { id: AppView; label: string }[] = [
    { id: 'dashboard', label: t.nav.dashboard },
    { id: 'add-risk', label: t.nav.addRisk },
    { id: 'admin', label: t.nav.admin },
  ];

  function handleNav(view: AppView) {
    onNavigate(view);
    setMobileMenuOpen(false);
    setIdentityOpen(false);
  }

  function handleSaveIdentity(e: React.FormEvent) {
    e.preventDefault();
    const cleanedName = draftName.trim();
    if (!cleanedName) return;
    onUpdateLocalProfile({
      displayName: cleanedName,
      department: draftDept || branding.departments[0] || '',
    });
    setIdentityOpen(false);
  }

  const departmentOptions = Array.from(
    new Set([...branding.departments, profile.department].filter(Boolean))
  );

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Custom Logo + HazardWatch App Title */}
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-3 min-w-0 text-start cursor-pointer"
        >
          <BrandLogo logoUrl={branding.logoDataUrl} orgName={orgName} size="sm" />
          <div className="min-w-0 leading-tight">
            <div className="text-sm sm:text-base font-bold text-slate-900 truncate">
              {t.appName}
            </div>
            {orgName && !orgName.toLowerCase().includes('hazardwatch') ? (
              <div className="text-[11px] text-slate-500 truncate max-w-[190px] sm:max-w-[260px]">
                {orgName.replace(/\s*[—-]\s*HSE\b/i, '')}
              </div>
            ) : orgName && orgName.toLowerCase() !== 'hazardwatch' ? (
              <div className="text-[11px] text-slate-500 truncate max-w-[190px] sm:max-w-[260px]">
                {orgName.replace(/^HazardWatch\s*[—-]\s*/i, '')}
              </div>
            ) : null}
          </div>
        </button>

        {/* Zone 2: Clean Typography Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-6 h-full" aria-label="Primary">
          {navItems.map((item) => {
            const isActive =
              activeView === item.id ||
              (activeView === 'risk-detail' && item.id === 'dashboard');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative h-full inline-flex items-center gap-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-slate-900'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 inset-x-0 h-0.5 bg-slate-900" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language Switcher & Lightweight Local Evaluator Identity (No Sign-In) */}
        <div className="hidden md:flex items-center gap-3 shrink-0 relative">
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-slate-600" />
            <span>{t.switchLanguage}</span>
          </button>

          <div className="h-5 w-px bg-slate-200" aria-hidden="true" />

          <button
            type="button"
            onClick={() => setIdentityOpen((v) => !v)}
            aria-expanded={identityOpen}
            aria-label={t.nav.evaluatorIdentityTitle}
            className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition-colors text-start cursor-pointer"
          >
            <div className="h-8 w-8 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="leading-tight max-w-[150px]">
              <div className="text-xs font-semibold text-slate-900 truncate">
                {profile.displayName}
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                {profile.department || t.nav.evaluatorIdentityTitle}
              </div>
            </div>
            <Pencil className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          </button>

          {identityOpen && (
            <div
              role="dialog"
              aria-label={t.nav.evaluatorIdentityTitle}
              className="absolute top-full end-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-lg p-4 z-40"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-slate-900">
                  {t.nav.evaluatorIdentityTitle}
                </span>
                <button
                  type="button"
                  onClick={() => setIdentityOpen(false)}
                  aria-label={t.common.close}
                  className="p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed mb-3">
                {t.nav.evaluatorIdentityHint}
              </p>
              <form onSubmit={handleSaveIdentity} className="space-y-3">
                <div>
                  <label htmlFor="nav-local-name" className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.nav.yourNameLabel}
                  </label>
                  <input
                    id="nav-local-name"
                    type="text"
                    required
                    maxLength={120}
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder={t.nav.yourNamePlaceholder}
                    className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                </div>
                <div>
                  <label htmlFor="nav-local-dept" className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.nav.yourDepartmentLabel}
                  </label>
                  <select
                    id="nav-local-dept"
                    value={draftDept}
                    onChange={(e) => setDraftDept(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
                  >
                    {departmentOptions.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIdentityOpen(false)}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                  >
                    {t.common.cancel}
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
                  >
                    {t.nav.saveIdentityBtn}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLang}
            className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg whitespace-nowrap cursor-pointer"
          >
            {t.switchLanguage}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="p-2 text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2">
          {navItems.map((item) => {
            const isActive =
              activeView === item.id ||
              (activeView === 'risk-detail' && item.id === 'dashboard');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-semibold rounded-lg cursor-pointer ${
                  isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>{item.label}</span>
              </button>
            );
          })}
          <form
            onSubmit={(e) => {
              handleSaveIdentity(e);
              setMobileMenuOpen(false);
            }}
            className="pt-3 mt-2 border-t border-slate-200 space-y-2.5"
          >
            <div className="text-xs font-bold text-slate-800">{t.nav.evaluatorIdentityTitle}</div>
            <input
              type="text"
              required
              maxLength={120}
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder={t.nav.yourNamePlaceholder}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <select
              value={draftDept}
              onChange={(e) => setDraftDept(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {departmentOptions.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="w-full py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg cursor-pointer"
            >
              {t.nav.saveIdentityBtn}
            </button>
          </form>
        </div>
      )}
    </header>
  );
}
