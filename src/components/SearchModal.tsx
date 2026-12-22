import React, { useMemo, useState } from 'react';
import { ArrowRight, FileText, BookOpen, Calculator, Calendar, Scale, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { globalSearch, type SearchResultType } from '../engines/searchEngine';

const TYPE_META: Record<SearchResultType, { icon: React.ReactNode; fr: string; ar: string }> = {
  tax: { icon: <Scale className="h-4 w-4" />, fr: 'Impôt', ar: 'ضريبة' },
  form: { icon: <FileText className="h-4 w-4" />, fr: 'Formulaire', ar: 'نموذج' },
  guide: { icon: <BookOpen className="h-4 w-4" />, fr: 'Guide', ar: 'دليل' },
  account: { icon: <Calculator className="h-4 w-4" />, fr: 'Compte SCF', ar: 'حساب SCF' },
  deadline: { icon: <Calendar className="h-4 w-4" />, fr: 'Échéance', ar: 'أجل' },
  update: { icon: <Scale className="h-4 w-4" />, fr: 'Mise à jour', ar: 'مستجد' },
};

export const SearchModal: React.FC = () => {
  const { searchOpen, setSearchOpen, lang, navigate } = useApp();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<SearchResultType | 'all'>('all');

  const hits = useMemo(() => globalSearch(query, lang, typeFilter), [query, lang, typeFilter]);

  if (!searchOpen) return null;

  const suggestions = ['G50', 'IBS', 'IRG 104', 'IFU', '4457', 'G12 bis', 'CNAS'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 p-4 pt-16 backdrop-blur-sm"
      onClick={() => setSearchOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'fr' ? 'Recherche globale' : 'بحث شامل'}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0d1b2e]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'fr'
                ? 'Rechercher un impôt, G50, compte SCF (4457), article 104...'
                : 'ابحث عن ضريبة أو نموذج G50 أو حساب 4457 أو مادة قانونية...'
            }
            className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
          <button
            onClick={() => setSearchOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-slate-100 px-4 py-2 dark:border-slate-800/80">
          {(['all', 'form', 'tax', 'guide', 'account', 'deadline', 'update'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                typeFilter === t
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {t === 'all' ? (lang === 'fr' ? 'Tous' : 'الكل') : TYPE_META[t][lang]}
            </button>
          ))}
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {!query.trim() ? (
            <div className="p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                {lang === 'fr' ? 'Recherches rapides' : 'عمليات بحث سريعة'}
              </p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => setQuery(s)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : hits.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              {lang === 'fr'
                ? 'Aucun résultat trouvé. Essayez un code (G50, IBS, 4457).'
                : 'لم يتم العثور على نتائج. جرّب رمزاً مثل G50 أو IBS أو 4457.'}
            </div>
          ) : (
            <div className="space-y-1">
              {hits.map((h) => (
                <button
                  key={h.id}
                  onClick={() => {
                    navigate(h.route);
                    setSearchOpen(false);
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-start transition hover:bg-slate-100 dark:hover:bg-slate-800/80"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                      {TYPE_META[h.type].icon}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                          {h.code}
                        </span>
                        <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {h.title}
                        </span>
                      </div>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">{h.subtitle}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 rtl:rotate-180" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
