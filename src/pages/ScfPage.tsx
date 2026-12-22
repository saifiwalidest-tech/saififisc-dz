import React, { useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle, Plus, Trash2 } from 'lucide-react';
import { ACCOUNTING_EXAMPLES, SCF_ACCOUNTS, SCF_CLASSES } from '../data/scf';
import { useApp } from '../context/AppContext';
import { formatDA } from '../utils/format';

interface DraftLine {
  id: string;
  account: string;
  label: string;
  debit: number;
  credit: number;
}

export const ScfPage: React.FC = () => {
  const { lang } = useApp();
  const [tab, setTab] = useState<'plan' | 'ecritures' | 'journal' | 'etats'>('plan');
  const [classFilter, setClassFilter] = useState<number>(0);
  const [q, setQ] = useState('');

  const [draft, setDraft] = useState<DraftLine[]>([
    { id: '1', account: '411', label: 'Clients', debit: 119000, credit: 0 },
    { id: '2', account: '700', label: 'Ventes de marchandises', debit: 0, credit: 100000 },
    { id: '3', account: '4457', label: 'TVA collectée (19%)', debit: 0, credit: 19000 },
  ]);

  const filteredAccounts = useMemo(() => {
    return SCF_ACCOUNTS.filter((a) => {
      if (classFilter !== 0 && a.classNum !== classFilter) return false;
      if (q.trim()) {
        const needle = q.toLowerCase();
        return `${a.number} ${a.label.fr} ${a.label.ar} ${a.functioning.fr}`.toLowerCase().includes(needle);
      }
      return true;
    });
  }, [classFilter, q]);

  const totalDebit = draft.reduce((s, l) => s + (Number(l.debit) || 0), 0);
  const totalCredit = draft.reduce((s, l) => s + (Number(l.credit) || 0), 0);
  const balanced = Math.abs(totalDebit - totalCredit) < 0.01 && totalDebit > 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          {lang === 'fr' ? 'Système Comptable Financier (SCF)' : 'النظام المحاسبي المالي (SCF)'}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {lang === 'fr'
            ? 'Plan comptable classes 1–7, écritures types, contrôle d’équilibre Débit/Crédit et états financiers.'
            : 'دليل الحسابات (الأصناف 1 إلى 7)، القيود النموذجية، مدقق توازن المدين والدائن والقوائم المالية.'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          ['plan', 'Plan comptable', 'دليل الحسابات'],
          ['ecritures', 'Écritures types', 'القيود النموذجية'],
          ['journal', 'Vérificateur Débit/Crédit', 'مدقق التوازن'],
          ['etats', 'États financiers & clôture', 'القوائم المالية والإقفال'],
        ].map(([k, fr, ar]) => (
          <button
            key={k}
            onClick={() => setTab(k as typeof tab)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              tab === k
                ? 'bg-[#0b192c] text-emerald-400 dark:bg-emerald-600 dark:text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-[#0d1b2e] dark:text-slate-200'
            }`}
          >
            {lang === 'fr' ? fr : ar}
          </button>
        ))}
      </div>

      {tab === 'plan' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={lang === 'fr' ? 'Numéro ou libellé (ex: 4457, Banque)...' : 'رقم الحساب أو اسمه (مثال: 4457)...'}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-[#0d1b2e] sm:w-72"
            />
            <button
              onClick={() => setClassFilter(0)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${classFilter === 0 ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}
            >
              {lang === 'fr' ? 'Toutes' : 'الكل'}
            </button>
            {SCF_CLASSES.map((c) => (
              <button
                key={c.num}
                onClick={() => setClassFilter(c.num)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${classFilter === c.num ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}
              >
                {lang === 'fr' ? `Classe ${c.num}` : `صنف ${c.num}`}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
            <table className="w-full text-start text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-900/60">
                <tr>
                  <th className="px-4 py-3 text-start">{lang === 'fr' ? 'Compte' : 'الحساب'}</th>
                  <th className="px-4 py-3 text-start">{lang === 'fr' ? 'Intitulé' : 'الاسم'}</th>
                  <th className="px-4 py-3 text-start">{lang === 'fr' ? 'Solde normal' : 'الطبيعة'}</th>
                  <th className="px-4 py-3 text-start">{lang === 'fr' ? 'Fonctionnement' : 'آلية العمل'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredAccounts.map((a) => (
                  <tr key={a.number} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40">
                    <td className="px-4 py-3 font-mono font-bold text-emerald-700 dark:text-emerald-400">{a.number}</td>
                    <td className="px-4 py-3 font-semibold">{a.label[lang]}</td>
                    <td className="px-4 py-3 text-xs uppercase text-slate-500">{a.normalBalance}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">{a.functioning[lang]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'ecritures' && (
        <div className="grid gap-4 lg:grid-cols-2">
          {ACCOUNTING_EXAMPLES.map((ex) => {
            const sumD = ex.lines.reduce((s, l) => s + l.debit, 0);
            const sumC = ex.lines.reduce((s, l) => s + l.credit, 0);
            return (
              <div key={ex.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
                <div className="flex items-center justify-between">
                  <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {ex.code}
                  </span>
                  <span className="text-xs text-slate-400">{ex.category[lang]}</span>
                </div>
                <h3 className="mt-2 text-base font-bold">{ex.title[lang]}</h3>
                <p className="mt-1 text-xs text-slate-500">{ex.description[lang]}</p>

                <table className="mt-4 w-full text-xs">
                  <thead className="border-b border-slate-200 text-slate-400 dark:border-slate-800">
                    <tr>
                      <th className="py-1.5 text-start">{lang === 'fr' ? 'Cpte' : 'حساب'}</th>
                      <th className="py-1.5 text-start">{lang === 'fr' ? 'Libellé' : 'البيان'}</th>
                      <th className="py-1.5 text-end">{lang === 'fr' ? 'Débit' : 'مدين'}</th>
                      <th className="py-1.5 text-end">{lang === 'fr' ? 'Crédit' : 'دائن'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {ex.lines.map((l, i) => (
                      <tr key={i}>
                        <td className="py-2 font-mono font-bold">{l.account}</td>
                        <td className="py-2">{l.label[lang]}</td>
                        <td className="py-2 text-end font-mono">{l.debit ? formatDA(l.debit, 0) : '—'}</td>
                        <td className="py-2 text-end font-mono">{l.credit ? formatDA(l.credit, 0) : '—'}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 font-bold dark:bg-slate-900/50">
                      <td colSpan={2} className="px-2 py-2">{lang === 'fr' ? 'Total équilibré' : 'المجموع المتوازن'}</td>
                      <td className="py-2 text-end font-mono text-emerald-700 dark:text-emerald-400">{formatDA(sumD, 0)}</td>
                      <td className="py-2 text-end font-mono text-emerald-700 dark:text-emerald-400">{formatDA(sumC, 0)}</td>
                    </tr>
                  </tbody>
                </table>
                <div className="mt-3 text-[11px] text-slate-500">{ex.legalNote[lang]}</div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'journal' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold">
              {lang === 'fr' ? 'Saisie & contrôle d’équilibre Débit = Crédit' : 'إدخال القيد وفحص توازن المدين والدائن'}
            </h2>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                balanced
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
              }`}
            >
              {balanced ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
              {balanced
                ? lang === 'fr' ? 'Écriture équilibrée' : 'القيد متوازن'
                : lang === 'fr' ? `Écart : ${formatDA(Math.abs(totalDebit - totalCredit))}` : `الفرق: ${formatDA(Math.abs(totalDebit - totalCredit))}`}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2 text-start">{lang === 'fr' ? 'Compte' : 'حساب'}</th>
                  <th className="py-2 text-start">{lang === 'fr' ? 'Libellé' : 'البيان'}</th>
                  <th className="py-2 text-end">{lang === 'fr' ? 'Débit (DA)' : 'مدين'}</th>
                  <th className="py-2 text-end">{lang === 'fr' ? 'Crédit (DA)' : 'دائن'}</th>
                  <th className="w-10" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {draft.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2 pe-2">
                      <input
                        value={l.account}
                        onChange={(e) => setDraft((p) => p.map((x) => (x.id === l.id ? { ...x, account: e.target.value } : x)))}
                        className="w-20 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-mono dark:border-slate-700 dark:bg-slate-900"
                      />
                    </td>
                    <td className="py-2 pe-2">
                      <input
                        value={l.label}
                        onChange={(e) => setDraft((p) => p.map((x) => (x.id === l.id ? { ...x, label: e.target.value } : x)))}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </td>
                    <td className="py-2 pe-2">
                      <input
                        type="number"
                        min={0}
                        value={l.debit}
                        onChange={(e) => setDraft((p) => p.map((x) => (x.id === l.id ? { ...x, debit: Number(e.target.value) } : x)))}
                        className="w-28 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-end font-mono dark:border-slate-700 dark:bg-slate-900"
                      />
                    </td>
                    <td className="py-2 pe-2">
                      <input
                        type="number"
                        min={0}
                        value={l.credit}
                        onChange={(e) => setDraft((p) => p.map((x) => (x.id === l.id ? { ...x, credit: Number(e.target.value) } : x)))}
                        className="w-28 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-end font-mono dark:border-slate-700 dark:bg-slate-900"
                      />
                    </td>
                    <td className="py-2 text-end">
                      <button onClick={() => setDraft((p) => p.filter((x) => x.id !== l.id))} className="text-slate-400 hover:text-rose-500">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => setDraft((p) => [...p, { id: String(Date.now()), account: '', label: '', debit: 0, credit: 0 }])}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              <Plus className="h-3.5 w-3.5" />
              {lang === 'fr' ? 'Ajouter une ligne' : 'إضافة سطر'}
            </button>
            <div className="flex gap-6 font-mono text-sm font-bold">
              <span>Débit : {formatDA(totalDebit, 0)}</span>
              <span>Crédit : {formatDA(totalCredit, 0)}</span>
            </div>
          </div>
        </div>
      )}

      {tab === 'etats' && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            { t: { fr: 'Journal & Grand Livre', ar: 'اليومية ودفتر الأستاذ' }, d: { fr: 'Enregistrement chronologique quotidien puis regroupement par numéro de compte SCF.', ar: 'التسجيل الزمني اليومي ثم التجميع حسب أرقام الحسابات.' } },
            { t: { fr: 'Balance générale', ar: 'ميزان المراجعة' }, d: { fr: 'Tableau de synthèse des mouvements et soldes débiteurs/créditeurs de toutes les classes 1 à 7.', ar: 'ملخص الحركات والأرصدة المدينة والدائنة لجميع الأصناف.' } },
            { t: { fr: 'Bilan (Actif / Passif)', ar: 'الميزانية (أصول / خصوم)' }, d: { fr: 'Photographie du patrimoine : Actifs non courants/courants (classes 2, 3, 4, 5) = Capitaux propres + Dettes.', ar: 'صورة ذمة المؤسسة: الأصول = رؤوس الأموال الخاصة + الديون.' } },
            { t: { fr: 'Compte de résultat (TCR)', ar: 'جدول حسابات النتائج' }, d: { fr: 'Mesure la performance annuelle : Produits (classe 7) − Charges (classe 6) = Résultat net.', ar: 'قياس الأداء السنوي: المنتوجات − الأعباء = النتيجة الصافية.' } },
            { t: { fr: 'Tableau des flux de trésorerie (TFT)', ar: 'جدول تدفقات الخزينة' }, d: { fr: 'Analyse les flux opérationnels, d’investissement et de financement sur l’exercice.', ar: 'تحليل تدفقات الاستغلال والاستثمار والتمويل.' } },
            { t: { fr: 'Travaux de clôture & régularisations', ar: 'أعمال الإقفال والتسويات' }, d: { fr: 'Amortissements, provisions, dépréciation des stocks, charges/produits constatés d’avance.', ar: 'الاهتلاكات والمؤونات وتقييم المخزونات والتسويات.' } },
          ].map((card, i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
              <h3 className="text-sm font-bold text-emerald-700 dark:text-emerald-400">{card.t[lang]}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{card.d[lang]}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
