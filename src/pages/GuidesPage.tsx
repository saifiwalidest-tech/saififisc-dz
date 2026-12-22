import React, { useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, Circle, Clock } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { GUIDES_DATA } from '../data/guides';
import { useApp } from '../context/AppContext';

export const GuidesPage: React.FC<{ slug?: string }> = ({ slug }) => {
  const { lang, navigate } = useApp();
  const [checked, setChecked] = useState<string[]>([]);
  const selected = slug ? GUIDES_DATA.find((g) => g.slug === slug) : undefined;

  const toggle = (k: string) => setChecked((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));

  if (selected) {
    return (
      <div className="space-y-6">
        <button onClick={() => navigate('/guides')} className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400">
          <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          {lang === 'fr' ? 'Retour aux guides pratiques' : 'العودة إلى الأدلة التطبيقية'}
        </button>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              {selected.category[lang]}
            </span>
            <StatusBadge status={selected.status} lang={lang} />
            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
              <Clock className="h-3.5 w-3.5" /> {selected.durationMin} min
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">{selected.title[lang]}</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{selected.summary[lang]}</p>

          <div className="mt-6 space-y-3">
            {selected.steps.map((st, idx) => {
              const key = `${selected.id}-${idx}`;
              const done = checked.includes(key);
              return (
                <button
                  key={key}
                  onClick={() => toggle(key)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-4 text-start transition ${
                    done ? 'border-emerald-300 bg-emerald-50/40 dark:bg-emerald-950/20' : 'border-slate-200 hover:border-emerald-400 dark:border-slate-800'
                  }`}
                >
                  {done ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" /> : <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-300" />}
                  <div>
                    <div className={`text-sm font-bold ${done ? 'line-through opacity-70' : ''}`}>{st.title[lang]}</div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{st.detail[lang]}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            {selected.relatedForms.map((fc) => (
              <button
                key={fc}
                onClick={() => navigate('/formulaires')}
                className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700 dark:bg-slate-800 dark:text-emerald-300"
              >
                {fc}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          {lang === 'fr' ? 'Guides pratiques pas-à-pas' : 'الأدلة التطبيقية العملية'}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {lang === 'fr'
            ? `${GUIDES_DATA.length} procédures interactives avec check-lists de vérification.`
            : `${GUIDES_DATA.length} دليلاً تفاعلياً مع قوائم تحقق عملية.`}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GUIDES_DATA.map((g) => (
          <button
            key={g.id}
            onClick={() => navigate(`/guides/${g.slug}`)}
            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 text-start shadow-sm transition hover:border-emerald-400 hover:shadow-md dark:border-slate-800 dark:bg-[#0d1b2e]"
          >
            <div className="flex w-full items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                <BookOpen className="h-4 w-4" />
              </div>
              <span className="text-[11px] font-medium text-slate-400">{g.durationMin} min</span>
            </div>
            <h2 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">{g.title[lang]}</h2>
            <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{g.summary[lang]}</p>
            <div className="mt-4 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">{g.category[lang]}</div>
          </button>
        ))}
      </div>
    </div>
  );
};
