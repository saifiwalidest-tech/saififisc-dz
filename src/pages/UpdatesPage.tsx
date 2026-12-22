import React, { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';

export const UpdatesPage: React.FC = () => {
  const { lang, updates } = useApp();
  const [statusFilter, setStatusFilter] = useState<'all' | 'en_vigueur' | 'a_verifier' | 'historique'>('all');

  const filtered = updates.filter((u) => statusFilter === 'all' || u.status === statusFilter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          {lang === 'fr' ? 'Mises à jour juridiques et fiscales' : 'المستجدات القانونية والجبائية'}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {lang === 'fr'
            ? 'Historique chronologique, comparaison avant/après et distinction des textes en vigueur.'
            : 'السجل الزمني للمستجدات ومقارنة الأحكام السابقة والجديدة.'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          ['all', 'Tous', 'الكل'],
          ['en_vigueur', 'En vigueur', 'ساري المفعول'],
          ['a_verifier', 'À vérifier', 'قيد التحقق'],
          ['historique', 'Historique', 'تاريخي'],
        ].map(([k, fr, ar]) => (
          <button
            key={k}
            onClick={() => setStatusFilter(k as typeof statusFilter)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              statusFilter === k ? 'bg-emerald-600 text-white' : 'border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#0d1b2e]'
            }`}
          >
            {lang === 'fr' ? fr : ar}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.map((u) => (
          <article key={u.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold text-slate-500">{u.publishedAt}</span>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {u.sourceName}
                </span>
              </div>
              <StatusBadge status={u.status} lang={lang} />
            </div>

            <h2 className="mt-2 text-base font-bold text-slate-900 dark:text-white">{u.title[lang]}</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{u.summary[lang]}</p>

            {(u.oldRule || u.newRule) && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {u.oldRule && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-700 dark:bg-slate-900/50">
                    <div className="font-bold text-slate-500">{lang === 'fr' ? 'Ancienne disposition' : 'الحكم السابق'}</div>
                    <div className="mt-1 text-slate-700 dark:text-slate-300">{u.oldRule[lang]}</div>
                  </div>
                )}
                {u.newRule && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 text-xs dark:border-emerald-900/60 dark:bg-emerald-950/20">
                    <div className="font-bold text-emerald-700 dark:text-emerald-400">{lang === 'fr' ? 'Nouvelle disposition' : 'الحكم الجديد'}</div>
                    <div className="mt-1 text-emerald-900 dark:text-emerald-200">{u.newRule[lang]}</div>
                  </div>
                )}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
              <div className="flex flex-wrap gap-1.5">
                {u.impactedForms.map((f) => (
                  <span key={f} className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold dark:bg-slate-800">{f}</span>
                ))}
              </div>
              <a href={u.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline dark:text-emerald-400">
                {lang === 'fr' ? 'Source officielle' : 'المصدر الرسمي'} <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
