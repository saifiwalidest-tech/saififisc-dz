import React from 'react';
import { ExternalLink } from 'lucide-react';
import { EXPERT_REVIEW_ITEMS, FEATURE_PARITY_MATRIX, OFFICIAL_SOURCES } from '../data/sources';
import { useApp } from '../context/AppContext';

export const SourcesPage: React.FC = () => {
  const { lang } = useApp();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          {lang === 'fr' ? 'Sources officielles & Matrice de parité' : 'المصادر الرسمية ومصفوفة المقارنة'}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {lang === 'fr'
            ? 'Référentiel des institutions algériennes, comparaison fonctionnelle avec yuba-soft.com/fr/fiscalite-algerienne/ et points à relire par un expert.'
            : 'قائمة المؤسسات الجزائرية الرسمية ومقارنة الوظائف مع الموقع المرجعي وسجل المراجعة المهنية.'}
        </p>
      </div>

      {/* Official Sources */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {OFFICIAL_SOURCES.map((s) => (
          <a
            key={s.id}
            href={s.url}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-400 dark:border-slate-800 dark:bg-[#0d1b2e]"
          >
            <div className="flex items-center justify-between">
              <span className="rounded bg-[#0b192c] px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-400">
                {s.code}
              </span>
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
            </div>
            <h2 className="mt-3 text-sm font-bold">{s.name[lang]}</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{s.description[lang]}</p>
          </a>
        ))}
      </section>

      {/* Feature Parity Matrix */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
        <h2 className="mb-4 text-base font-bold">
          {lang === 'fr' ? 'Feature Parity Matrix (Référence vs SaifiFisc DZ)' : 'مصفوفة مقارنة الوظائف'}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50 uppercase text-slate-500 dark:bg-slate-900/60">
              <tr>
                <th className="px-4 py-2.5 text-start">{lang === 'fr' ? 'Fonctionnalité' : 'الوظيفة'}</th>
                <th className="px-4 py-2.5 text-start">{lang === 'fr' ? 'Site de référence' : 'الموقع المرجعي'}</th>
                <th className="px-4 py-2.5 text-start">SaifiFisc DZ</th>
                <th className="px-4 py-2.5 text-start">{lang === 'fr' ? 'Détails' : 'التفاصيل'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {FEATURE_PARITY_MATRIX.map((row, i) => (
                <tr key={i}>
                  <td className="px-4 py-2.5 font-semibold">{row.feature}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        row.referenceSite === 'Présent'
                          ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          : row.referenceSite === 'Partiel'
                          ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}
                    >
                      {row.referenceSite}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      {row.saifiFisc}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-slate-500">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Expert Review Ledger */}
      <section className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5 dark:border-amber-900/60 dark:bg-amber-950/20">
        <h2 className="mb-3 text-base font-bold text-amber-900 dark:text-amber-300">
          {lang === 'fr' ? 'Registre des points à valider par un expert fiscal' : 'سجل المعلومات الجبائية التي تحتاج مراجعة خبير'}
        </h2>
        <div className="space-y-2.5 text-xs">
          {EXPERT_REVIEW_ITEMS.map((item) => (
            <div key={item.id} className="rounded-xl bg-white/80 p-3 dark:bg-slate-900/60">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-white">{item.topic}</span>
                <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                  {item.priority}
                </span>
              </div>
              <p className="mt-1 text-slate-600 dark:text-slate-300">{item.reason}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
