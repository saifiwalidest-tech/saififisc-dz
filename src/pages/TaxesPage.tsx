import React, { useMemo, useState } from 'react';
import { ArrowLeft, Bookmark, ExternalLink, FileText } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { TAXES_DATA } from '../data/taxes';
import { useApp } from '../context/AppContext';

export const TaxesPage: React.FC<{ slug?: string }> = ({ slug }) => {
  const { lang, navigate, bookmarks, toggleBookmark } = useApp();
  const [cat, setCat] = useState<string>('all');
  const [q, setQ] = useState('');

  const selected = slug ? TAXES_DATA.find((t) => t.slug === slug) : undefined;

  const filtered = useMemo(() => {
    return TAXES_DATA.filter((t) => {
      if (cat !== 'all' && t.category !== cat) return false;
      if (q.trim()) {
        const needle = q.toLowerCase();
        return `${t.code} ${t.name.fr} ${t.name.ar} ${t.shortDesc.fr} ${t.shortDesc.ar}`.toLowerCase().includes(needle);
      }
      return true;
    });
  }, [cat, q]);

  if (selected) {
    const bKey = `tax:${selected.code}`;
    const saved = bookmarks.includes(bKey);
    return (
      <div className="space-y-6">
        <button
          onClick={() => navigate('/impots')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          {lang === 'fr' ? 'Retour à la bibliothèque fiscale' : 'العودة إلى المكتبة الجبائية'}
        </button>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  {selected.code}
                </span>
                <StatusBadge status={selected.status} lang={lang} />
                <span className="text-xs text-slate-500">
                  {lang === 'fr' ? `Exercice ${selected.fiscalYear}` : `سنة ${selected.fiscalYear}`}
                </span>
              </div>
              <h1 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">{selected.name[lang]}</h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{selected.definition[lang]}</p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => toggleBookmark(bKey)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  saved
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'border-slate-200 text-slate-700 hover:border-emerald-400 dark:border-slate-700 dark:text-slate-200'
                }`}
              >
                <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
                {saved ? (lang === 'fr' ? 'Enregistré' : 'محفوظ') : lang === 'fr' ? 'Favori' : 'حفظ'}
              </button>
              <a
                href={selected.officialSourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b192c] px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-emerald-600"
              >
                <span>{lang === 'fr' ? 'Source officielle' : 'المصدر الرسمي'}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900/50">
              <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                {lang === 'fr' ? 'Personnes imposables' : 'الأشخاص الخاضعون'}
              </h2>
              <p className="mt-1.5 text-sm text-slate-800 dark:text-slate-200">{selected.taxablePersons[lang]}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900/50">
              <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                {lang === 'fr' ? 'Base imposable / Assiette' : 'الوعاء الضريبي'}
              </h2>
              <p className="mt-1.5 text-sm text-slate-800 dark:text-slate-200">{selected.taxBase[lang]}</p>
            </div>
          </div>

          {/* Rates table */}
          <div className="mt-6">
            <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">
              {lang === 'fr' ? 'Taux et barèmes' : 'المعدلات والسلالم'}
            </h2>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-start text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-900/60">
                  <tr>
                    <th className="px-4 py-2.5 text-start">{lang === 'fr' ? 'Catégorie / Tranche' : 'الفئة / الشريحة'}</th>
                    <th className="px-4 py-2.5 text-start">{lang === 'fr' ? 'Taux' : 'المعدل'}</th>
                    <th className="px-4 py-2.5 text-start">{lang === 'fr' ? 'Conditions' : 'الشروط'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {selected.rates.map((r, i) => (
                    <tr key={i}>
                      <td className="px-4 py-2.5 font-medium">{r.label[lang]}</td>
                      <td className="px-4 py-2.5 font-mono font-bold text-emerald-700 dark:text-emerald-400">{r.rate}</td>
                      <td className="px-4 py-2.5 text-xs text-slate-500">{r.condition ? r.condition[lang] : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {lang === 'fr' ? 'Méthode de calcul' : 'طريقة الحساب'}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{selected.calculationMethod[lang]}</p>
              <h3 className="mt-4 text-sm font-bold text-slate-900 dark:text-white">
                {lang === 'fr' ? 'Échéances' : 'الآجال القانونية'}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{selected.deadlines[lang]}</p>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/25">
              <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-300">
                {lang === 'fr' ? 'Exemple pratique' : 'مثال تطبيقي'}: {selected.example.title[lang]}
              </h3>
              <ul className="mt-2 space-y-1 text-xs text-emerald-950/80 dark:text-emerald-200/90">
                {selected.example.steps.map((st, idx) => (
                  <li key={idx}>• {st[lang]}</li>
                ))}
              </ul>
              <p className="mt-3 rounded-lg bg-white/80 px-3 py-2 text-xs font-bold text-emerald-800 dark:bg-slate-900/70 dark:text-emerald-300">
                {selected.example.result[lang]}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {lang === 'fr' ? 'Exonérations et abattements' : 'الإعفاءات والتخفيضات'}
              </h3>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                {selected.exemptions.map((e, i) => (
                  <li key={i}>• {e[lang]}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {lang === 'fr' ? 'Déclarations associées' : 'التصريحات المرتبطة'}
              </h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {selected.requiredForms.map((fc) => (
                  <button
                    key={fc}
                    onClick={() => navigate('/formulaires')}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-bold text-emerald-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:text-emerald-300"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    {fc}
                  </button>
                ))}
              </div>
              <p className="mt-4 text-xs text-slate-500">
                <strong>{lang === 'fr' ? 'Exceptions :' : 'استثناءات:'}</strong> {selected.exceptions[lang]}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800">
            <span>
              <strong>{selected.legalReference}</strong> — {selected.articleNumber}
            </span>
            <span>
              {lang === 'fr' ? `Dernière vérification : ${selected.lastVerified}` : `آخر تحقق: ${selected.lastVerified}`}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          {lang === 'fr' ? 'Bibliothèque fiscale algérienne' : 'المكتبة الجبائية الجزائرية'}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {lang === 'fr'
            ? `${TAXES_DATA.length} fiches détaillées couvrant les impôts directs, indirects, droits, cotisations et régimes fiscaux.`
            : `${TAXES_DATA.length} بطاقة مفصلة تشمل الضرائب المباشرة وغير المباشرة والحقوق والاشتراكات والأنظمة.`}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={lang === 'fr' ? 'Filtrer par nom ou sigle...' : 'تصفية حسب الاسم أو الرمز...'}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-[#0d1b2e] sm:w-72"
        />
        <div className="flex flex-wrap gap-1.5">
          {[
            ['all', 'Tous', 'الكل'],
            ['direct', 'Directs', 'مباشرة'],
            ['indirect', 'Indirects', 'غير مباشرة'],
            ['droits', 'Droits', 'حقوق'],
            ['local', 'Local', 'محلية'],
            ['social', 'Social', 'اجتماعية'],
            ['regime', 'Régimes', 'أنظمة'],
          ].map(([key, fr, ar]) => (
            <button
              key={key}
              onClick={() => setCat(key)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                cat === key
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-emerald-400 dark:border-slate-700 dark:bg-[#0d1b2e] dark:text-slate-300'
              }`}
            >
              {lang === 'fr' ? fr : ar}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((t) => (
          <button
            key={t.id}
            onClick={() => navigate(`/impots/${t.slug}`)}
            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 text-start shadow-sm transition hover:border-emerald-400 hover:shadow-md dark:border-slate-800 dark:bg-[#0d1b2e]"
          >
            <div className="flex w-full items-center justify-between">
              <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                {t.code}
              </span>
              <StatusBadge status={t.status} lang={lang} />
            </div>
            <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-white">{t.name[lang]}</h2>
            <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{t.shortDesc[lang]}</p>
            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
              {t.requiredForms.slice(0, 4).map((fc) => (
                <span key={fc} className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {fc}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
