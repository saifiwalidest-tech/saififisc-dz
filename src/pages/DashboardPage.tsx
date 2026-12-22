import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Calculator,
  Calendar,
  ExternalLink,
  FileText,
  Scale,
  Search,
  Sparkles,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { FORMS_DATA } from '../data/forms';
import { GUIDES_DATA } from '../data/guides';
import { SCF_ACCOUNTS } from '../data/scf';
import { OFFICIAL_SOURCES } from '../data/sources';
import { TAXES_DATA } from '../data/taxes';
import { useApp } from '../context/AppContext';
import { getUpcomingDeadlines } from '../engines/calendarEngine';

export const DashboardPage: React.FC = () => {
  const { lang, navigate, setSearchOpen, updates } = useApp();

  const upcoming = useMemo(() => getUpcomingDeadlines(5), []);
  const topTaxes = TAXES_DATA.slice(0, 6);
  const topForms = FORMS_DATA.filter((f) => ['G50', 'G4', 'G12', 'G12 bis', 'G29', 'G8'].includes(f.code));

  const stats = [
    { label: lang === 'fr' ? 'Impôts & Régimes' : 'الضرائب والأنظمة', value: TAXES_DATA.length, route: '/impots', icon: Scale },
    { label: lang === 'fr' ? 'Formulaires DGI' : 'النماذج الجبائية', value: FORMS_DATA.length, route: '/formulaires', icon: FileText },
    { label: lang === 'fr' ? 'Comptes SCF' : 'حسابات SCF', value: SCF_ACCOUNTS.length, route: '/scf', icon: Calculator },
    { label: lang === 'fr' ? 'Guides pratiques' : 'الأدلة التطبيقية', value: GUIDES_DATA.length, route: '/guides', icon: BookOpen },
  ];

  const quickSims = [
    { id: 'tva', label: lang === 'fr' ? 'Calculateur TVA' : 'حاسبة TVA' },
    { id: 'irg-salaires', label: lang === 'fr' ? 'IRG Salaires (Art. 104)' : 'حاسبة IRG الأجور' },
    { id: 'ibs', label: lang === 'fr' ? 'Calculateur IBS' : 'حاسبة IBS' },
    { id: 'ifu', label: lang === 'fr' ? 'IFU & Auto-entrepreneur' : 'IFU والمقاول الذاتي' },
    { id: 'brut-net', label: lang === 'fr' ? 'Salaire Brut / Net' : 'الأجر الخام / الصافي' },
    { id: 'social', label: lang === 'fr' ? 'CNAS / CASNOS' : 'اشتراكات الضمان الاجتماعي' },
  ];

  return (
    <div className="space-y-6">
      {/* Hero banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0b192c] via-[#0f2544] to-emerald-950 p-6 text-white shadow-lg sm:p-8">
        <div className="relative z-10 max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
            <Sparkles className="h-3.5 w-3.5" />
            {lang === 'fr' ? 'Plateforme FinTech & LegalTech · Exercice 2026' : 'منصة المحاسبة والجباية الجزائرية · سنة 2026'}
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {lang === 'fr'
              ? 'Comptabilité SCF & Fiscalité algérienne, centralisées et vérifiées'
              : 'المحاسبة وفق SCF والجباية الجزائرية في منصة واحدة موثقة'}
          </h1>
          <p className="mt-2 text-sm text-slate-300 sm:text-base">
            {lang === 'fr'
              ? 'Fiches fiscales, formulaires DGI, calendrier dynamique, 11 simulateurs certifiés, plan comptable SCF et assistant documentaire.'
              : 'بطاقات ضريبية، نماذج DGI، تقويم ديناميكي، 11 محاكياً دقيقاً، دليل حسابات SCF ومساعد ذكي موثق.'}
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              <Search className="h-4 w-4" />
              {lang === 'fr' ? 'Recherche globale (Ctrl+K)' : 'بحث شامل (Ctrl+K)'}
            </button>
            <button
              onClick={() => navigate('/simulateurs')}
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20"
            >
              <Calculator className="h-4 w-4" />
              {lang === 'fr' ? 'Ouvrir les simulateurs' : 'فتح المحاكيات'}
            </button>
            <button
              onClick={() => navigate('/assistant')}
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20"
            >
              <Bot className="h-4 w-4" />
              {lang === 'fr' ? 'Assistant IA' : 'المساعد الذكي'}
            </button>
          </div>
        </div>
      </section>

      {/* Live DB-linked KPIs */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.route}
              onClick={() => navigate(s.route)}
              className="group rounded-2xl border border-slate-200 bg-white p-5 text-start shadow-sm transition hover:border-emerald-400 hover:shadow-md dark:border-slate-800 dark:bg-[#0d1b2e]"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:text-emerald-600 rtl:rotate-180" />
              </div>
              <div className="mt-4 text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                {s.value}
              </div>
              <div className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">{s.label}</div>
            </button>
          );
        })}
      </section>

      {/* Quick Simulators */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {lang === 'fr' ? 'Raccourcis vers les simulateurs' : 'اختصارات المحاكيات الجبائية'}
          </h2>
          <button onClick={() => navigate('/simulateurs')} className="text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400">
            {lang === 'fr' ? 'Tout voir (11)' : 'عرض الكل (11)'}
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {quickSims.map((sim) => (
            <button
              key={sim.id}
              onClick={() => navigate(`/simulateurs/${sim.id}`)}
              className="flex flex-col items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-start text-xs font-semibold text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50/60 hover:text-emerald-800 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-emerald-600"
            >
              <Calculator className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>{sim.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Main 2-column grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Upcoming deadlines */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Calendar className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              {lang === 'fr' ? 'Prochaines échéances' : 'الآجال القادمة'}
            </h2>
            <button onClick={() => navigate('/calendrier')} className="text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400">
              {lang === 'fr' ? 'Calendrier' : 'التقويم'}
            </button>
          </div>
          <div className="space-y-2.5">
            {upcoming.map((occ) => (
              <div
                key={occ.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {occ.rule.title[lang]}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {occ.rule.formCode ? `${occ.rule.formCode} · ` : ''}
                    {occ.rule.legalReference}
                  </div>
                </div>
                <span className="shrink-0 rounded-lg bg-navy-900 px-2 py-1 font-mono text-[11px] font-semibold text-white dark:bg-emerald-600">
                  {occ.dateIso}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Top forms */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <FileText className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              {lang === 'fr' ? 'Formulaires les plus utilisés' : 'النماذج الأكثر استعمالاً'}
            </h2>
            <button onClick={() => navigate('/formulaires')} className="text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400">
              {lang === 'fr' ? `Tous (${FORMS_DATA.length})` : `الكل (${FORMS_DATA.length})`}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {topForms.map((f) => (
              <button
                key={f.id}
                onClick={() => navigate(`/formulaires/${f.slug}`)}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-start transition hover:border-emerald-400 dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400">{f.code}</div>
                <div className="mt-1 line-clamp-2 text-[11px] text-slate-600 dark:text-slate-300">
                  {f.title[lang]}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Recent legal updates */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {lang === 'fr' ? 'Mises à jour récentes' : 'آخر المستجدات القانونية'}
            </h2>
            <button onClick={() => navigate('/mises-a-jour')} className="text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400">
              {lang === 'fr' ? 'Historique' : 'السجل'}
            </button>
          </div>
          <div className="space-y-3">
            {updates.slice(0, 3).map((u) => (
              <div key={u.id} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-slate-400">{u.publishedAt}</span>
                  <StatusBadge status={u.status} lang={lang} />
                </div>
                <div className="mt-1 text-xs font-semibold text-slate-900 dark:text-slate-100">{u.title[lang]}</div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Main taxes grid */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {lang === 'fr' ? 'Principaux impôts et régimes' : 'أهم الضرائب والأنظمة الجبائية'}
          </h2>
          <button onClick={() => navigate('/impots')} className="text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400">
            {lang === 'fr' ? `Voir les ${TAXES_DATA.length} fiches` : `عرض جميع البطاقات (${TAXES_DATA.length})`}
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topTaxes.map((tax) => (
            <button
              key={tax.id}
              onClick={() => navigate(`/impots/${tax.slug}`)}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 text-start shadow-sm transition hover:border-emerald-400 hover:shadow-md dark:border-slate-800 dark:bg-[#0d1b2e]"
            >
              <div className="flex w-full items-center justify-between">
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  {tax.code}
                </span>
                <StatusBadge status={tax.status} lang={lang} />
              </div>
              <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">{tax.name[lang]}</h3>
              <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{tax.shortDesc[lang]}</p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] font-medium text-slate-500 dark:border-slate-800">
                <span>{tax.legalReference}</span>
                <span className="text-emerald-600 dark:text-emerald-400">{tax.articleNumber}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Official sources strip */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {lang === 'fr' ? 'Accès direct aux sources officielles' : 'روابط مباشرة إلى المصادر الرسمية'}
          </h2>
          <button onClick={() => navigate('/sources')} className="text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400">
            {lang === 'fr' ? 'Voir toutes les sources' : 'عرض كافة المصادر'}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {OFFICIAL_SOURCES.map((s) => (
            <a
              key={s.id}
              href={s.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <span>{s.code}</span>
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};
