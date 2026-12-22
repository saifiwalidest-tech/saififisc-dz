import React, { useMemo, useState } from 'react';
import { Calendar as CalIcon, CheckCircle2, Circle, Download, Plus, Printer, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildIcsContent, generateDeadlinesForYear } from '../engines/calendarEngine';
import { downloadTextFile, exportToCsv } from '../utils/format';

const MONTHS_FR = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const MONTHS_AR = ['جانفي', 'فيفري', 'مارس', 'أفريل', 'ماي', 'جوان', 'جويلية', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

export const CalendarPage: React.FC = () => {
  const { lang, completedDeadlines, toggleDeadlineDone, reminders, addReminder, toggleReminder, deleteReminder } = useApp();
  const [year, setYear] = useState(2026);
  const [view, setView] = useState<'year' | 'month' | 'week'>('year');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [category, setCategory] = useState<'all' | 'fiscal' | 'social' | 'parafiscal'>('all');
  const [regime, setRegime] = useState('all');
  const [entityType, setEntityType] = useState('all');
  const [remDate, setRemDate] = useState('2026-12-28');
  const [remTitle, setRemTitle] = useState('');

  const allOccurrences = useMemo(
    () => generateDeadlinesForYear(year, { category, regime, entityType }),
    [year, category, regime, entityType],
  );

  const visible = useMemo(() => {
    if (view === 'month') return allOccurrences.filter((o) => o.month === month);
    if (view === 'week') {
      const now = new Date();
      const in14 = new Date(now.getTime() + 14 * 86400000);
      const from = now.toISOString().slice(0, 10);
      const to = in14.toISOString().slice(0, 10);
      const next = allOccurrences.filter((o) => o.dateIso >= from && o.dateIso <= to);
      return next.length > 0 ? next : allOccurrences.slice(0, 8);
    }
    return allOccurrences;
  }, [allOccurrences, view, month]);

  const months = lang === 'fr' ? MONTHS_FR : MONTHS_AR;

  const handleExportIcs = () => {
    downloadTextFile(`saififisc-calendrier-${year}.ics`, buildIcsContent(allOccurrences, lang), 'text/calendar;charset=utf-8');
  };

  const handleExportCsv = () => {
    exportToCsv(
      `saififisc-calendrier-${year}.csv`,
      ['Date', 'Code', 'Catégorie', 'Titre', 'Formulaire', 'Référence'],
      allOccurrences.map((o) => [o.dateIso, o.rule.code, o.rule.category, o.rule.title[lang], o.rule.formCode || '', o.rule.legalReference]),
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {lang === 'fr' ? 'Calendrier fiscal et social' : 'التقويم الجبائي والاجتماعي'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {lang === 'fr'
              ? `${allOccurrences.length} échéances générées dynamiquement par règles légales pour ${year}.`
              : `${allOccurrences.length} موعداً قانونياً مولّداً آلياً لسنة ${year}.`}
          </p>
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <button
            onClick={handleExportIcs}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            <Download className="h-3.5 w-3.5" />
            ICS
          </button>
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold hover:border-emerald-400 dark:border-slate-700 dark:bg-[#0d1b2e]"
          >
            <Download className="h-3.5 w-3.5" />
            Excel / CSV
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold hover:border-emerald-400 dark:border-slate-700 dark:bg-[#0d1b2e]"
          >
            <Printer className="h-3.5 w-3.5" />
            PDF
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="no-print flex flex-wrap items-center gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d1b2e]">
        <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
          {(['year', 'month', 'week'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                view === v ? 'bg-white text-emerald-700 shadow-sm dark:bg-emerald-600 dark:text-white' : 'text-slate-500'
              }`}
            >
              {v === 'year' ? (lang === 'fr' ? 'Année' : 'سنة') : v === 'month' ? (lang === 'fr' ? 'Mois' : 'شهر') : lang === 'fr' ? 'Prochains' : 'قريب'}
            </button>
          ))}
        </div>

        <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900">
          {[2025, 2026, 2027].map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>

        {view === 'month' && (
          <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900">
            {months.map((m, idx) => (
              <option key={m} value={idx + 1}>{m}</option>
            ))}
          </select>
        )}

        <select value={category} onChange={(e) => setCategory(e.target.value as typeof category)} className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900">
          <option value="all">{lang === 'fr' ? 'Fiscal + Social' : 'جبائي + اجتماعي'}</option>
          <option value="fiscal">{lang === 'fr' ? 'Fiscal (DGI)' : 'جبائي DGI'}</option>
          <option value="social">{lang === 'fr' ? 'Social (CNAS/CASNOS)' : 'اجتماعي'}</option>
          <option value="parafiscal">CACOBATPH</option>
        </select>

        <select value={regime} onChange={(e) => setRegime(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900">
          <option value="all">{lang === 'fr' ? 'Tous régimes' : 'جميع الأنظمة'}</option>
          <option value="reel">{lang === 'fr' ? 'Régime réel' : 'النظام الحقيقي'}</option>
          <option value="ifu">IFU</option>
          <option value="auto_entrepreneur">{lang === 'fr' ? 'Auto-entrepreneur' : 'مقاول ذاتي'}</option>
          <option value="simplifie">BNC</option>
        </select>

        <select value={entityType} onChange={(e) => setEntityType(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900">
          <option value="all">{lang === 'fr' ? 'Toutes entités' : 'جميع الكيانات'}</option>
          <option value="societe">{lang === 'fr' ? 'Société (SARL/SPA/EURL)' : 'شركة'}</option>
          <option value="ei">{lang === 'fr' ? 'Entreprise individuelle' : 'مؤسسة فردية'}</option>
          <option value="liberal">{lang === 'fr' ? 'Profession libérale' : 'مهنة حرة'}</option>
          <option value="btph">BTPH</option>
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-2.5 lg:col-span-2">
          {visible.slice(0, 60).map((occ) => {
            const done = completedDeadlines.includes(occ.id);
            const catColor =
              occ.rule.category === 'fiscal'
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                : occ.rule.category === 'social'
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300';

            return (
              <div
                key={occ.id}
                className={`flex items-start justify-between gap-3 rounded-xl border bg-white p-4 transition dark:bg-[#0d1b2e] ${
                  done ? 'border-emerald-300/60 opacity-65' : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleDeadlineDone(occ.id)}
                    className="mt-0.5 text-slate-400 hover:text-emerald-600"
                    aria-label="Toggle completed"
                  >
                    {done ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : <Circle className="h-5 w-5" />}
                  </button>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${catColor}`}>
                        {occ.rule.category}
                      </span>
                      {occ.rule.formCode && (
                        <span className="font-mono text-[11px] font-bold text-slate-700 dark:text-slate-300">
                          {occ.rule.formCode}
                        </span>
                      )}
                    </div>
                    <h3 className={`mt-1 text-sm font-bold ${done ? 'line-through' : ''}`}>{occ.rule.title[lang]}</h3>
                    <p className="mt-0.5 text-xs text-slate-500">{occ.rule.description[lang]}</p>
                    <div className="mt-1 text-[11px] text-slate-400">{occ.rule.legalReference}</div>
                  </div>
                </div>
                <span className="shrink-0 rounded-lg bg-[#0b192c] px-2.5 py-1.5 font-mono text-xs font-bold text-emerald-400">
                  {occ.dateIso}
                </span>
              </div>
            );
          })}
        </div>

        {/* Personal reminders */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <CalIcon className="h-4 w-4 text-emerald-600" />
            {lang === 'fr' ? 'Mes rappels' : 'تذكيراتي الشخصية'}
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!remTitle.trim()) return;
              addReminder(remDate, remTitle.trim());
              setRemTitle('');
            }}
            className="mt-4 space-y-2"
          >
            <input
              type="date"
              value={remDate}
              onChange={(e) => setRemDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
            <input
              value={remTitle}
              onChange={(e) => setRemTitle(e.target.value)}
              placeholder={lang === 'fr' ? 'Ex: Préparer G50 client SARL...' : 'مثال: تحضير تصريح G50...'}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              <Plus className="h-3.5 w-3.5" />
              {lang === 'fr' ? 'Ajouter un rappel' : 'إضافة تذكير'}
            </button>
          </form>

          <div className="mt-4 space-y-2">
            {reminders.length === 0 ? (
              <p className="text-xs text-slate-400">
                {lang === 'fr' ? 'Aucun rappel personnalisé.' : 'لا توجد تذكيرات مضافة بعد.'}
              </p>
            ) : (
              reminders.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-900">
                  <button onClick={() => toggleReminder(r.id)} className={`text-start ${r.done ? 'line-through opacity-50' : ''}`}>
                    <div className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400">{r.dateIso}</div>
                    <div className="font-medium">{r.title}</div>
                  </button>
                  <button onClick={() => deleteReminder(r.id)} className="text-slate-400 hover:text-rose-500" aria-label="Delete">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
