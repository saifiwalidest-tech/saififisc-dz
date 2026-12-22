import React, { useState } from 'react';
import {
  BookOpen,
  Bot,
  Calculator,
  Calendar,
  FileText,
  Globe,
  LayoutDashboard,
  Library,
  Menu,
  Moon,
  Newspaper,
  Scale,
  Search,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
  { path: '/', icon: LayoutDashboard, fr: 'Tableau de bord', ar: 'لوحة القيادة' },
  { path: '/impots', icon: Scale, fr: 'Impôts & Régimes', ar: 'الضرائب والأنظمة' },
  { path: '/formulaires', icon: FileText, fr: 'Formulaires DGI', ar: 'النماذج الجبائية' },
  { path: '/calendrier', icon: Calendar, fr: 'Calendrier fiscal', ar: 'التقويم الجبائي' },
  { path: '/simulateurs', icon: Calculator, fr: 'Simulateurs', ar: 'المحاكيات الجبائية' },
  { path: '/scf', icon: Library, fr: 'Comptabilité SCF', ar: 'المحاسبة SCF' },
  { path: '/guides', icon: BookOpen, fr: 'Guides pratiques', ar: 'الأدلة التطبيقية' },
  { path: '/mises-a-jour', icon: Newspaper, fr: 'Mises à jour', ar: 'المستجدات القانونية' },
  { path: '/assistant', icon: Bot, fr: 'Assistant IA (RAG)', ar: 'المساعد الذكي' },
  { path: '/admin', icon: ShieldCheck, fr: 'Administration', ar: 'إدارة المنصة' },
  { path: '/sources', icon: Globe, fr: 'Sources & Parité', ar: 'المصادر والمقارنة' },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang, toggleLang, theme, toggleTheme, route, navigate, setSearchOpen } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (path: string) =>
    path === '/' ? route === '/' : route === path || route.startsWith(`${path}/`);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0b192c] text-slate-200">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <button onClick={() => navigate('/')} className="flex items-center gap-3 text-start">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 ring-1 ring-emerald-400/40">
            <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none">
              <path d="M8 24V8h9a5 5 0 0 1 0 10h-5v6H8Zm4-10h5a1 1 0 0 0 0-2h-5v2Z" fill="#10b981" />
              <rect x="20" y="14" width="4" height="10" rx="1.5" fill="#6ee7b7" />
            </svg>
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-white">SaifiFisc DZ</div>
            <div className="text-[10px] font-medium uppercase tracking-wider text-emerald-400">
              by saifistudio
            </div>
          </div>
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1 text-slate-400 hover:text-white lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <button
              key={item.path}
              onClick={() => {
                navigate(item.path);
                setMobileOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm font-medium transition ${
                active
                  ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-emerald-400' : 'text-slate-400'}`} />
              <span className="truncate">{item[lang]}</span>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 text-[11px] text-slate-400">
        <div className="font-semibold text-slate-200">© 2026 saifistudio</div>
        <div className="mt-1">
          {lang === 'fr'
            ? 'Exercice de référence : 2026'
            : 'السنة الجبائية المرجعية: 2026'}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#07111f] dark:text-slate-100">
      {/* Desktop sidebar */}
      <aside className="no-print fixed inset-y-0 start-0 z-30 hidden w-64 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setMobileOpen(false)} />
          <aside className="fixed inset-y-0 start-0 w-72 shadow-2xl">{sidebarContent}</aside>
        </div>
      )}

      {/* Main content */}
      <div className="lg:ps-64">
        <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/85 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-[#0b192c]/85 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
              aria-label="Menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              onClick={() => setSearchOpen(true)}
              className="flex w-52 items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500 transition hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-400 sm:w-80"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 shrink-0" />
                {lang === 'fr' ? 'Rechercher G50, IBS, 4457...' : 'بحث: G50، IBS، 4457...'}
              </span>
              <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-800 sm:inline">
                Ctrl+K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleLang}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              aria-label="Switch language"
            >
              {lang === 'fr' ? 'العربية' : 'FR'}
            </button>
            <button
              onClick={toggleTheme}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>

        <footer className="no-print border-t border-slate-200 bg-white/60 px-4 py-5 text-xs text-slate-500 dark:border-slate-800 dark:bg-[#0b192c]/40 dark:text-slate-400 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              © 2026 <strong>saifistudio</strong> — SaifiFisc DZ.{' '}
              {lang === 'fr'
                ? 'Réimplémentation fonctionnelle indépendante à titre documentaire.'
                : 'منصة مستقلة موجهة للتوثيق والمساعدة المهنية.'}
            </div>
            <div>
              {lang === 'fr'
                ? 'Vérifiez toujours auprès du JORADP / DGI avant tout dépôt officiel.'
                : 'تحقق دائماً من الجريدة الرسمية ومديرية الضرائب قبل أي إيداع رسمي.'}
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
