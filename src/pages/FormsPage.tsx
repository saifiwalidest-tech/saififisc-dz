import React, { useMemo, useState } from 'react';
import { ArrowLeft, Bookmark, Download, ExternalLink, FileSpreadsheet, FileText, PenLine } from 'lucide-react';
import { FormFillStudio } from '../components/FormFillStudio';
import { StatusBadge } from '../components/StatusBadge';
import { FORMS_DATA } from '../data/forms';
import { DGI_PDF_MAP, EXTRA_DGI_PDFS } from '../data/pdfCatalog';
import { useApp } from '../context/AppContext';

export const FormsPage: React.FC<{ slug?: string }> = ({ slug }) => {
  const { lang, navigate, bookmarks, toggleBookmark } = useApp();
  const [cat, setCat] = useState('all');
  const [regime, setRegime] = useState('all');
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [q, setQ] = useState('');
  const [detailTab, setDetailTab] = useState<'studio' | 'guide'>('studio');

  const selected = slug ? FORMS_DATA.find((f) => f.slug === slug) : undefined;

  const filtered = useMemo(() => {
    return FORMS_DATA.filter((f) => {
      if (cat !== 'all' && f.category !== cat) return false;
      if (regime !== 'all' && f.regime !== regime && f.regime !== 'tous') return false;
      if (onlyFavs && !bookmarks.includes(`form:${f.code}`)) return false;
      if (q.trim()) {
        const needle = q.toLowerCase();
        return `${f.code} ${f.title.fr} ${f.title.ar} ${f.purpose.fr} ${f.purpose.ar}`.toLowerCase().includes(needle);
      }
      return true;
    });
  }, [cat, regime, onlyFavs, bookmarks, q]);

  if (selected) {
    const bKey = `form:${selected.code}`;
    const saved = bookmarks.includes(bKey);
    const asset = DGI_PDF_MAP[selected.code];
    const isZip = asset?.pdf.endsWith('.zip');

    return (
      <div className="space-y-5">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => navigate('/formulaires')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
            {lang === 'fr' ? 'Retour au catalogue des formulaires' : 'العودة إلى دليل النماذج'}
          </button>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => toggleBookmark(bKey)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                saved
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
              {saved ? (lang === 'fr' ? 'Favori' : 'مفضل') : lang === 'fr' ? 'Ajouter' : 'حفظ'}
            </button>
            {asset?.officialUrl && (
              <a
                href={asset.officialUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:border-emerald-400 dark:border-slate-700"
              >
                {lang === 'fr' ? 'Source DGI' : 'المصدر DGI'}
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>

        {/* Summary Header */}
        <div className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-[#0b192c] px-3 py-1 font-mono text-sm font-bold text-emerald-400">
              {selected.code}
            </span>
            <StatusBadge status={selected.status} lang={lang} />
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              {selected.deadline[lang]}
            </span>
          </div>
          <h1 className="mt-2.5 text-xl font-extrabold text-slate-900 dark:text-white">{selected.title[lang]}</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{selected.purpose[lang]}</p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              onClick={() => setDetailTab('studio')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                detailTab === 'studio' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <PenLine className="h-3.5 w-3.5" />
              {lang === 'fr' ? 'Remplir (Clavier / Stylo)' : 'ملء النموذج (حاسوب / قلم جاف)'}
            </button>
            <button
              onClick={() => setDetailTab('guide')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                detailTab === 'guide' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              {lang === 'fr' ? 'Fiche & instructions' : 'البطاقة وإرشادات الملء'}
            </button>
            {asset && (
              <a
                href={asset.pdf}
                download
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b192c] px-3.5 py-2 text-xs font-semibold text-emerald-400 hover:bg-slate-800"
              >
                {isZip ? <FileSpreadsheet className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
                {isZip
                  ? lang === 'fr'
                    ? 'Télécharger Excel DGI (.zip)'
                    : 'تحميل ملف Excel الرسمي (.zip)'
                  : lang === 'fr'
                  ? 'Télécharger PDF officiel DGI'
                  : 'تحميل PDF الرسمي من DGI'}
              </a>
            )}
            {asset?.jibayatic && (
              <a
                href={asset.jibayatic}
                download
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50/70 px-3 py-2 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
              >
                <Download className="h-3.5 w-3.5" />
                {lang === 'fr' ? 'Version Jibayatic' : 'نسخة جبايتك'}
              </a>
            )}
          </div>
        </div>

        {detailTab === 'studio' ? (
          <FormFillStudio
            form={selected}
            lang={lang}
            localPdfUrl={asset?.pdf}
            noticePdfUrl={asset?.notice}
          />
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900/50">
                <div className="text-[11px] font-semibold uppercase text-slate-400">{lang === 'fr' ? 'Qui dépose ?' : 'الملزمون بالإيداع'}</div>
                <div className="mt-1 text-sm font-medium">{selected.whoFiles[lang]}</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900/50">
                <div className="text-[11px] font-semibold uppercase text-slate-400">{lang === 'fr' ? 'Périodicité' : 'الدورية'}</div>
                <div className="mt-1 text-sm font-medium">{selected.periodicity[lang]}</div>
              </div>
              <div className="rounded-xl bg-emerald-50 p-4 dark:bg-emerald-950/30">
                <div className="text-[11px] font-semibold uppercase text-emerald-700 dark:text-emerald-400">{lang === 'fr' ? 'Date limite' : 'آخر أجل'}</div>
                <div className="mt-1 text-sm font-bold text-emerald-900 dark:text-emerald-200">{selected.deadline[lang]}</div>
              </div>
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div>
                <h2 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">
                  {lang === 'fr' ? 'Comment remplir étape par étape' : 'كيفية الملء خطوة بخطوة'}
                </h2>
                <ol className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {selected.steps.map((st, idx) => (
                    <li key={idx} className="flex gap-2.5">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">
                        {idx + 1}
                      </span>
                      <span>{st[lang]}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="space-y-4">
                <div>
                  <h2 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">
                    {lang === 'fr' ? 'Pièces jointes' : 'الوثائق المرفقة'}
                  </h2>
                  <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
                    {selected.attachments.map((a, i) => (
                      <li key={i}>• {a[lang]}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h2 className="mb-2 text-sm font-bold text-amber-700 dark:text-amber-400">
                    {lang === 'fr' ? 'Erreurs fréquentes' : 'أخطاء شائعة'}
                  </h2>
                  <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
                    {selected.commonErrors.map((e, i) => (
                      <li key={i}>⚠ {e[lang]}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50/50 p-4 text-sm text-rose-900 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-200">
              <strong>{lang === 'fr' ? 'Sanctions / Pénalités :' : 'الجزاءات:'}</strong> {selected.penalties[lang]}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800">
              <span><strong>{selected.legalReference}</strong></span>
              <span>{lang === 'fr' ? `Vérifié le ${selected.lastVerified}` : `آخر تحقق: ${selected.lastVerified}`}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {lang === 'fr' ? 'Formulaires officiels DGI (PDF + Remplissage)' : 'مكتبة النماذج الرسمية DGI (PDF + ملء رقمي وورقي)'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {lang === 'fr'
              ? `${FORMS_DATA.length} formulaires téléchargeables directement en PDF officiel DGI, remplissables au clavier ou imprimables vierges pour remplissage au stylo.`
              : `${FORMS_DATA.length} نموذجاً رسمياً قابلاً للتحميل المباشر بصيغة PDF والملء بالحاسوب أو الطباعة فارغاً للقلم الجاف.`}
          </p>
        </div>
        <button
          onClick={() => setOnlyFavs((p) => !p)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
            onlyFavs
              ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-[#0d1b2e]'
          }`}
        >
          <Bookmark className={`h-3.5 w-3.5 ${onlyFavs ? 'fill-current' : ''}`} />
          {lang === 'fr' ? 'Favoris' : 'المفضلة'} ({bookmarks.filter((b) => b.startsWith('form:')).length})
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={lang === 'fr' ? 'Rechercher G50, G4, G12...' : 'بحث: G50، G4، G12...'}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-[#0d1b2e] sm:w-64"
        />
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-[#0d1b2e]">
          <option value="all">{lang === 'fr' ? 'Toutes catégories' : 'كل الفئات'}</option>
          <option value="mensuel">{lang === 'fr' ? 'Mensuelles' : 'شهرية'}</option>
          <option value="annuel">{lang === 'fr' ? 'Annuelles' : 'سنوية'}</option>
          <option value="ifu">IFU</option>
          <option value="annexes">{lang === 'fr' ? 'Annexes / États' : 'ملاحق وكشوف'}</option>
          <option value="salaires">{lang === 'fr' ? 'Salaires' : 'الأجور'}</option>
          <option value="existence">{lang === 'fr' ? 'Existence / Cessation' : 'الوجود / التوقف'}</option>
          <option value="retenue">{lang === 'fr' ? 'Retenues / Plus-values' : 'اقتطاعات وفوائض'}</option>
        </select>
        <select value={regime} onChange={(e) => setRegime(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-[#0d1b2e]">
          <option value="all">{lang === 'fr' ? 'Tous régimes' : 'جميع الأنظمة'}</option>
          <option value="reel">{lang === 'fr' ? 'Régime réel' : 'النظام الحقيقي'}</option>
          <option value="ifu">IFU</option>
          <option value="simplifie">{lang === 'fr' ? 'Réel simplifié (BNC)' : 'المبسط BNC'}</option>
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((f) => {
          const saved = bookmarks.includes(`form:${f.code}`);
          const asset = DGI_PDF_MAP[f.code];
          const isZip = asset?.pdf.endsWith('.zip');
          return (
            <div
              key={f.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-400 dark:border-slate-800 dark:bg-[#0d1b2e]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => navigate(`/formulaires/${f.slug}`)}
                    className="rounded-lg bg-[#0b192c] px-2.5 py-1 font-mono text-xs font-bold text-emerald-400"
                  >
                    {f.code}
                  </button>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={f.status} lang={lang} />
                    <button onClick={() => toggleBookmark(`form:${f.code}`)} aria-label="Bookmark" className="text-slate-400 hover:text-emerald-600">
                      <Bookmark className={`h-4 w-4 ${saved ? 'fill-emerald-600 text-emerald-600' : ''}`} />
                    </button>
                  </div>
                </div>
                <button onClick={() => navigate(`/formulaires/${f.slug}`)} className="mt-3 text-start">
                  <h2 className="text-sm font-bold text-slate-900 hover:text-emerald-700 dark:text-white dark:hover:text-emerald-400">
                    {f.title[lang]}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{f.purpose[lang]}</p>
                </button>
              </div>

              <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">{f.deadline[lang]}</span>
                  <span>{f.periodicity[lang]}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => navigate(`/formulaires/${f.slug}`)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-500"
                  >
                    <PenLine className="h-3 w-3" />
                    {lang === 'fr' ? 'Remplir / Imprimer' : 'ملء / طباعة'}
                  </button>
                  {asset && (
                    <a
                      href={asset.pdf}
                      download
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <Download className="h-3 w-3" />
                      {isZip ? 'ZIP' : 'PDF'}
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Extra DGI Notices, Annexes & Special Fillable PDFs */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {lang === 'fr'
            ? 'Notices explicatives, Annexes TFPC/TA & Formulaires spéciaux DGI'
            : 'أدلة الملء الرسمية وملاحق TFPC/TA والنماذج الخاصة القابلة للملء'}
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          {lang === 'fr'
            ? `${EXTRA_DGI_PDFS.length} documents officiels supplémentaires hébergés directement pour téléchargement immédiat.`
            : `${EXTRA_DGI_PDFS.length} وثيقة رسمية إضافية متاحة للتحميل المباشر من المنصة.`}
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {EXTRA_DGI_PDFS.map((doc) => (
            <div key={doc.code} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="min-w-0">
                <div className="font-mono text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                  {doc.kind} · {doc.code}
                </div>
                <div className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                  {lang === 'fr' ? doc.labelFr : doc.labelAr}
                </div>
              </div>
              <a
                href={doc.localFile}
                download
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0b192c] px-2.5 py-1.5 text-[11px] font-semibold text-emerald-400 hover:bg-slate-800"
              >
                <Download className="h-3 w-3" /> PDF
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
