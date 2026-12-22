import React, { useEffect, useState } from 'react';
import { Download, PenLine, Printer, RotateCcw, Save, Monitor } from 'lucide-react';
import type { FiscalFormItem, Lang } from '../types/domain';
import { formatDA, round2 } from '../utils/format';

interface IdentData {
  diw: string;
  cdi: string;
  nif: string;
  nis: string;
  article: string;
  name: string;
  activity: string;
  address: string;
  period: string;
}

interface DynamicRow {
  id: string;
  col1: string;
  col2: string;
  col3: string;
  num1: number;
  num2: number;
}

interface Props {
  form: FiscalFormItem;
  lang: Lang;
  localPdfUrl?: string;
  noticePdfUrl?: string;
}

const EMPTY_IDENT: IdentData = {
  diw: '',
  cdi: '',
  nif: '',
  nis: '',
  article: '',
  name: '',
  activity: '',
  address: '',
  period: '2026',
};

export const FormFillStudio: React.FC<Props> = ({ form, lang, localPdfUrl, noticePdfUrl }) => {
  const storageKey = `saififisc_draft_${form.slug}`;
  const [mode, setMode] = useState<'digital' | 'paper'>('digital');
  const [savedMsg, setSavedMsg] = useState('');
  const [ident, setIdent] = useState<IdentData>(EMPTY_IDENT);

  // G50 amounts
  const [g50Ca19, setG50Ca19] = useState(0);
  const [g50Ca9, setG50Ca9] = useState(0);
  const [g50TvaDed, setG50TvaDed] = useState(0);
  const [g50Precompte, setG50Precompte] = useState(0);
  const [g50IrgSal, setG50IrgSal] = useState(0);
  const [g50AcompteIbs, setG50AcompteIbs] = useState(0);
  const [g50Timbre, setG50Timbre] = useState(0);
  const [g50Ras, setG50Ras] = useState(0);

  // G12 / G12 bis amounts
  const [ifuRate, setIfuRate] = useState<5 | 12 | 0.5>(5);
  const [ifuCa, setIfuCa] = useState(0);
  const [ifuPaid, setIfuPaid] = useState(0);

  // G4 amounts
  const [g4Benefit, setG4Benefit] = useState(0);
  const [g4Rate, setG4Rate] = useState<19 | 23 | 26>(26);
  const [g4Acomptes, setG4Acomptes] = useState(0);

  // Generic dynamic rows (G3, G9, G29, G11, G13, etc.)
  const [rows, setRows] = useState<DynamicRow[]>([
    { id: '1', col1: '', col2: '', col3: '', num1: 0, num2: 0 },
    { id: '2', col1: '', col2: '', col3: '', num1: 0, num2: 0 },
    { id: '3', col1: '', col2: '', col3: '', num1: 0, num2: 0 },
  ]);

  const [notes, setNotes] = useState('');

  // Load draft
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d.ident) setIdent(d.ident);
      if (typeof d.g50Ca19 === 'number') setG50Ca19(d.g50Ca19);
      if (typeof d.g50Ca9 === 'number') setG50Ca9(d.g50Ca9);
      if (typeof d.g50TvaDed === 'number') setG50TvaDed(d.g50TvaDed);
      if (typeof d.g50Precompte === 'number') setG50Precompte(d.g50Precompte);
      if (typeof d.g50IrgSal === 'number') setG50IrgSal(d.g50IrgSal);
      if (typeof d.g50AcompteIbs === 'number') setG50AcompteIbs(d.g50AcompteIbs);
      if (typeof d.g50Timbre === 'number') setG50Timbre(d.g50Timbre);
      if (typeof d.g50Ras === 'number') setG50Ras(d.g50Ras);
      if (typeof d.ifuCa === 'number') setIfuCa(d.ifuCa);
      if (typeof d.ifuRate === 'number') setIfuRate(d.ifuRate);
      if (typeof d.ifuPaid === 'number') setIfuPaid(d.ifuPaid);
      if (typeof d.g4Benefit === 'number') setG4Benefit(d.g4Benefit);
      if (typeof d.g4Rate === 'number') setG4Rate(d.g4Rate);
      if (typeof d.g4Acomptes === 'number') setG4Acomptes(d.g4Acomptes);
      if (Array.isArray(d.rows)) setRows(d.rows);
      if (typeof d.notes === 'string') setNotes(d.notes);
    } catch {
      // ignore invalid draft
    }
  }, [storageKey]);

  const saveDraft = () => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          ident,
          g50Ca19,
          g50Ca9,
          g50TvaDed,
          g50Precompte,
          g50IrgSal,
          g50AcompteIbs,
          g50Timbre,
          g50Ras,
          ifuRate,
          ifuCa,
          ifuPaid,
          g4Benefit,
          g4Rate,
          g4Acomptes,
          rows,
          notes,
        }),
      );
      setSavedMsg(lang === 'fr' ? 'Brouillon sauvegardé localement.' : 'تم حفظ المسودة محلياً.');
      setTimeout(() => setSavedMsg(''), 2500);
    } catch {
      // ignore
    }
  };

  const resetForm = () => {
    setIdent(EMPTY_IDENT);
    setG50Ca19(0);
    setG50Ca9(0);
    setG50TvaDed(0);
    setG50Precompte(0);
    setG50IrgSal(0);
    setG50AcompteIbs(0);
    setG50Timbre(0);
    setG50Ras(0);
    setIfuCa(0);
    setIfuPaid(0);
    setG4Benefit(0);
    setG4Acomptes(0);
    setNotes('');
    localStorage.removeItem(storageKey);
  };

  // Calculations
  const tva19 = round2(g50Ca19 * 0.19);
  const tva9 = round2(g50Ca9 * 0.09);
  const tvaCollectee = round2(tva19 + tva9);
  const tvaNet = round2(tvaCollectee - g50TvaDed - g50Precompte);
  const tvaAPayer = Math.max(0, tvaNet);
  const g50Total = round2(tvaAPayer + g50IrgSal + g50AcompteIbs + g50Timbre + g50Ras);

  const ifuDue = Math.max(10000, round2((ifuCa * ifuRate) / 100));
  const ifuSolde = round2(ifuDue - ifuPaid);

  const g4Due = Math.max(10000, round2((g4Benefit * g4Rate) / 100));
  const g4Solde = round2(g4Due - g4Acomptes);

  const isBlank = mode === 'paper';
  const fieldCls = isBlank
    ? 'w-full border-b border-slate-400 bg-transparent py-1.5 text-sm text-transparent print:text-transparent'
    : 'w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

  const isG50 = form.code === 'G50' || form.code === 'G50 ter';
  const isIfu = form.code === 'G12' || form.code === 'G12 bis';
  const isG4 = form.code === 'G4';

  const valOrBlank = (n: number) => (isBlank ? '____________' : formatDA(n));

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setMode('digital')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
              mode === 'digital'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
            {lang === 'fr' ? 'Remplir au clavier' : 'ملء بالحاسوب'}
          </button>
          <button
            onClick={() => setMode('paper')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
              mode === 'paper'
                ? 'bg-[#0b192c] text-emerald-400 shadow-sm dark:bg-emerald-700 dark:text-white'
                : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            <PenLine className="h-3.5 w-3.5" />
            {lang === 'fr' ? 'Mode vierge (stylo)' : 'نموذج فارغ (للقلم الجاف)'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'digital' && (
            <>
              <button
                onClick={saveDraft}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900"
              >
                <Save className="h-3.5 w-3.5" />
                {lang === 'fr' ? 'Sauvegarder' : 'حفظ المسودة'}
              </button>
              <button
                onClick={resetForm}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-500 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {lang === 'fr' ? 'Réinitialiser' : 'مسح'}
              </button>
            </>
          )}
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            <Printer className="h-3.5 w-3.5" />
            {mode === 'paper'
              ? lang === 'fr'
                ? 'Imprimer vierge (A4)'
                : 'طباعة فارغ (A4)'
              : lang === 'fr'
              ? 'Imprimer / PDF rempli'
              : 'طباعة / PDF مملوء'}
          </button>
          {localPdfUrl && (
            <a
              href={localPdfUrl}
              download
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b192c] px-3.5 py-2 text-xs font-semibold text-emerald-400 hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              {lang === 'fr' ? 'PDF Officiel DGI' : 'PDF الرسمي DGI'}
            </a>
          )}
          {noticePdfUrl && (
            <a
              href={noticePdfUrl}
              download
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300"
            >
              <Download className="h-3.5 w-3.5" />
              {lang === 'fr' ? 'Notice' : 'دليل الملء'}
            </a>
          )}
        </div>
      </div>

      {savedMsg && <p className="no-print text-xs font-semibold text-emerald-600">{savedMsg}</p>}

      {/* Official Printable Sheet */}
      <div className="rounded-2xl border-2 border-slate-300 bg-white p-6 text-slate-900 shadow-sm print:rounded-none print:border print:p-4 print:shadow-none dark:border-slate-700 dark:bg-white dark:text-slate-900">
        {/* Official Header */}
        <div className="border-b-2 border-slate-800 pb-3 text-center">
          <div className="text-[11px] font-bold uppercase tracking-wider">
            République Algérienne Démocratique et Populaire — الجمهورية الجزائرية الديمقراطية الشعبية
          </div>
          <div className="mt-0.5 text-xs font-semibold text-slate-700">
            Ministère des Finances · Direction Générale des Impôts (DGI)
          </div>
          <div className="mt-2 inline-block rounded border-2 border-slate-900 px-4 py-1 font-mono text-base font-extrabold">
            Série {form.code} — {form.title[lang]}
          </div>
          <div className="mt-1 text-[10px] text-slate-500">
            {isBlank
              ? 'Modèle de préparation imprimable vierge (remplissage au stylo) — Document de travail SaifiFisc DZ'
              : 'Brouillon de préparation numérique avec calculs automatiques — À vérifier sur l’imprimé officiel DGI / Jibayatic'}
          </div>
        </div>

        {/* Identification block */}
        <div className="mt-4 grid gap-3 border border-slate-300 p-3 sm:grid-cols-3">
          {[
            ['diw', 'Direction des Impôts (DIW)', 'مديرية الضرائب'],
            ['cdi', 'CDI / Inspection / Recette', 'مركز / مفتشية الضرائب'],
            ['period', 'Période / Exercice', 'الفترة / السنة'],
            ['nif', 'NIF (15 chiffres)', 'الرقم الجبائي NIF'],
            ['nis', 'NIS / N° RC', 'الرقم الإحصائي / السجل'],
            ['article', 'Article d’imposition', 'مادة الإخضاع'],
          ].map(([key, fr, ar]) => (
            <label key={key} className="block text-[11px] font-bold text-slate-700">
              {lang === 'fr' ? fr : ar}
              <input
                readOnly={isBlank}
                value={isBlank ? '' : ident[key as keyof IdentData]}
                onChange={(e) => setIdent((p) => ({ ...p, [key]: e.target.value }))}
                className={fieldCls}
              />
            </label>
          ))}
          <label className="block text-[11px] font-bold text-slate-700 sm:col-span-2">
            {lang === 'fr' ? 'Nom, prénom ou raison sociale' : 'الاسم واللقب أو التسمية التجارية'}
            <input
              readOnly={isBlank}
              value={isBlank ? '' : ident.name}
              onChange={(e) => setIdent((p) => ({ ...p, name: e.target.value }))}
              className={fieldCls}
            />
          </label>
          <label className="block text-[11px] font-bold text-slate-700">
            {lang === 'fr' ? 'Activité principale' : 'النشاط الرئيسي'}
            <input
              readOnly={isBlank}
              value={isBlank ? '' : ident.activity}
              onChange={(e) => setIdent((p) => ({ ...p, activity: e.target.value }))}
              className={fieldCls}
            />
          </label>
          <label className="block text-[11px] font-bold text-slate-700 sm:col-span-3">
            {lang === 'fr' ? 'Adresse complète du local / siège' : 'العنوان الكامل للمقر أو المحل'}
            <input
              readOnly={isBlank}
              value={isBlank ? '' : ident.address}
              onChange={(e) => setIdent((p) => ({ ...p, address: e.target.value }))}
              className={fieldCls}
            />
          </label>
        </div>

        {/* Form-specific liquidation table */}
        <div className="mt-4">
          {isG50 ? (
            <table className="w-full border-collapse border border-slate-400 text-xs">
              <thead className="bg-slate-100">
                <tr>
                  <th className="border border-slate-400 px-3 py-2 text-start">Rubrique fiscale / البيان</th>
                  <th className="border border-slate-400 px-3 py-2 text-end w-44">Base / Montant (DA)</th>
                  <th className="border border-slate-400 px-3 py-2 text-end w-40">Droits dus (DA)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-slate-400 px-3 py-2">TVA — Chiffre d’affaires taux normal (19 %)</td>
                  <td className="border border-slate-400 px-2 py-1"><input type="number" readOnly={isBlank} value={isBlank ? '' : g50Ca19} onChange={(e) => setG50Ca19(Number(e.target.value))} className={fieldCls + ' text-end font-mono'} /></td>
                  <td className="border border-slate-400 px-3 py-2 text-end font-mono font-bold">{valOrBlank(tva19)}</td>
                </tr>
                <tr>
                  <td className="border border-slate-400 px-3 py-2">TVA — Chiffre d’affaires taux réduit (9 %)</td>
                  <td className="border border-slate-400 px-2 py-1"><input type="number" readOnly={isBlank} value={isBlank ? '' : g50Ca9} onChange={(e) => setG50Ca9(Number(e.target.value))} className={fieldCls + ' text-end font-mono'} /></td>
                  <td className="border border-slate-400 px-3 py-2 text-end font-mono font-bold">{valOrBlank(tva9)}</td>
                </tr>
                <tr>
                  <td className="border border-slate-400 px-3 py-2">TVA déductible sur achats / immobilisations (−)</td>
                  <td className="border border-slate-400 px-2 py-1"><input type="number" readOnly={isBlank} value={isBlank ? '' : g50TvaDed} onChange={(e) => setG50TvaDed(Number(e.target.value))} className={fieldCls + ' text-end font-mono'} /></td>
                  <td className="border border-slate-400 px-3 py-2 text-end font-mono">{isBlank ? '____________' : `−${formatDA(g50TvaDed)}`}</td>
                </tr>
                <tr>
                  <td className="border border-slate-400 px-3 py-2">Précompte TVA antérieur à déduire (−)</td>
                  <td className="border border-slate-400 px-2 py-1"><input type="number" readOnly={isBlank} value={isBlank ? '' : g50Precompte} onChange={(e) => setG50Precompte(Number(e.target.value))} className={fieldCls + ' text-end font-mono'} /></td>
                  <td className="border border-slate-400 px-3 py-2 text-end font-mono">{isBlank ? '____________' : `−${formatDA(g50Precompte)}`}</td>
                </tr>
                <tr className="bg-slate-50 font-bold">
                  <td className="border border-slate-400 px-3 py-2" colSpan={2}>TVA nette à payer (ou précompte à reporter)</td>
                  <td className="border border-slate-400 px-3 py-2 text-end font-mono">{valOrBlank(tvaNet)}</td>
                </tr>
                <tr>
                  <td className="border border-slate-400 px-3 py-2" colSpan={2}>IRG retenu à la source sur traitements et salaires</td>
                  <td className="border border-slate-400 px-2 py-1"><input type="number" readOnly={isBlank} value={isBlank ? '' : g50IrgSal} onChange={(e) => setG50IrgSal(Number(e.target.value))} className={fieldCls + ' text-end font-mono'} /></td>
                </tr>
                <tr>
                  <td className="border border-slate-400 px-3 py-2" colSpan={2}>Acompte provisionnel IBS (30 %)</td>
                  <td className="border border-slate-400 px-2 py-1"><input type="number" readOnly={isBlank} value={isBlank ? '' : g50AcompteIbs} onChange={(e) => setG50AcompteIbs(Number(e.target.value))} className={fieldCls + ' text-end font-mono'} /></td>
                </tr>
                <tr>
                  <td className="border border-slate-400 px-3 py-2" colSpan={2}>Droits de timbre (règlements espèces)</td>
                  <td className="border border-slate-400 px-2 py-1"><input type="number" readOnly={isBlank} value={isBlank ? '' : g50Timbre} onChange={(e) => setG50Timbre(Number(e.target.value))} className={fieldCls + ' text-end font-mono'} /></td>
                </tr>
                <tr>
                  <td className="border border-slate-400 px-3 py-2" colSpan={2}>Autres retenues à la source (dividendes, étrangers, loyers)</td>
                  <td className="border border-slate-400 px-2 py-1"><input type="number" readOnly={isBlank} value={isBlank ? '' : g50Ras} onChange={(e) => setG50Ras(Number(e.target.value))} className={fieldCls + ' text-end font-mono'} /></td>
                </tr>
                <tr className="bg-slate-900 font-extrabold text-white print:bg-slate-200 print:text-slate-900">
                  <td className="border border-slate-400 px-3 py-2.5" colSpan={2}>TOTAL GÉNÉRAL À PAYER — المجموع الكلي الواجب الدفع</td>
                  <td className="border border-slate-400 px-3 py-2.5 text-end font-mono text-sm">{valOrBlank(g50Total)}</td>
                </tr>
              </tbody>
            </table>
          ) : isIfu ? (
            <table className="w-full border-collapse border border-slate-400 text-xs">
              <thead className="bg-slate-100">
                <tr>
                  <th className="border border-slate-400 px-3 py-2 text-start">Rubrique IFU</th>
                  <th className="border border-slate-400 px-3 py-2 text-end w-52">Valeur</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-slate-400 px-3 py-2">Taux applicable (5 % vente / 12 % services / 0,5 % auto-entrepreneur)</td>
                  <td className="border border-slate-400 px-2 py-1">
                    {isBlank ? (
                      <div className="py-1 text-end">☐ 5 % &nbsp; ☐ 12 % &nbsp; ☐ 0,5 %</div>
                    ) : (
                      <select value={ifuRate} onChange={(e) => setIfuRate(Number(e.target.value) as 5 | 12 | 0.5)} className={fieldCls + ' text-end'}>
                        <option value={5}>5 %</option>
                        <option value={12}>12 %</option>
                        <option value={0.5}>0,5 % (ANAE)</option>
                      </select>
                    )}
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-400 px-3 py-2">Chiffre d’affaires annuel {form.code === 'G12 bis' ? 'définitif réalisé' : 'prévisionnel'} (DA)</td>
                  <td className="border border-slate-400 px-2 py-1"><input type="number" readOnly={isBlank} value={isBlank ? '' : ifuCa} onChange={(e) => setIfuCa(Number(e.target.value))} className={fieldCls + ' text-end font-mono'} /></td>
                </tr>
                <tr>
                  <td className="border border-slate-400 px-3 py-2 font-bold">IFU calculé (minimum légal : 10 000 DA)</td>
                  <td className="border border-slate-400 px-3 py-2 text-end font-mono font-bold">{valOrBlank(ifuDue)}</td>
                </tr>
                <tr>
                  <td className="border border-slate-400 px-3 py-2">Montant déjà versé (G12 prévisionnelle) (−)</td>
                  <td className="border border-slate-400 px-2 py-1"><input type="number" readOnly={isBlank} value={isBlank ? '' : ifuPaid} onChange={(e) => setIfuPaid(Number(e.target.value))} className={fieldCls + ' text-end font-mono'} /></td>
                </tr>
                <tr className="bg-slate-900 font-extrabold text-white print:bg-slate-200 print:text-slate-900">
                  <td className="border border-slate-400 px-3 py-2.5">SOLDE À PAYER / الرصيد المستحق</td>
                  <td className="border border-slate-400 px-3 py-2.5 text-end font-mono">{valOrBlank(ifuSolde)}</td>
                </tr>
              </tbody>
            </table>
          ) : isG4 ? (
            <table className="w-full border-collapse border border-slate-400 text-xs">
              <thead className="bg-slate-100">
                <tr>
                  <th className="border border-slate-400 px-3 py-2 text-start">Liquidation IBS — تصريح أرباح الشركات</th>
                  <th className="border border-slate-400 px-3 py-2 text-end w-52">Montant (DA)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-slate-400 px-3 py-2">Bénéfice fiscal net déclaré (issue de la liasse G2)</td>
                  <td className="border border-slate-400 px-2 py-1"><input type="number" readOnly={isBlank} value={isBlank ? '' : g4Benefit} onChange={(e) => setG4Benefit(Number(e.target.value))} className={fieldCls + ' text-end font-mono'} /></td>
                </tr>
                <tr>
                  <td className="border border-slate-400 px-3 py-2">Taux IBS sectoriel (19 % prod / 23 % BTPH / 26 % autres)</td>
                  <td className="border border-slate-400 px-2 py-1">
                    {isBlank ? (
                      <div className="py-1 text-end">☐ 19 % &nbsp; ☐ 23 % &nbsp; ☐ 26 %</div>
                    ) : (
                      <select value={g4Rate} onChange={(e) => setG4Rate(Number(e.target.value) as 19 | 23 | 26)} className={fieldCls + ' text-end'}>
                        <option value={19}>19 %</option>
                        <option value={23}>23 %</option>
                        <option value={26}>26 %</option>
                      </select>
                    )}
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-400 px-3 py-2 font-bold">IBS dû (minimum légal : 10 000 DA)</td>
                  <td className="border border-slate-400 px-3 py-2 text-end font-mono font-bold">{valOrBlank(g4Due)}</td>
                </tr>
                <tr>
                  <td className="border border-slate-400 px-3 py-2">Acomptes provisionnels versés (−)</td>
                  <td className="border border-slate-400 px-2 py-1"><input type="number" readOnly={isBlank} value={isBlank ? '' : g4Acomptes} onChange={(e) => setG4Acomptes(Number(e.target.value))} className={fieldCls + ' text-end font-mono'} /></td>
                </tr>
                <tr className="bg-slate-900 font-extrabold text-white print:bg-slate-200 print:text-slate-900">
                  <td className="border border-slate-400 px-3 py-2.5">SOLDE DE LIQUIDATION IBS</td>
                  <td className="border border-slate-400 px-3 py-2.5 text-end font-mono">{valOrBlank(g4Solde)}</td>
                </tr>
              </tbody>
            </table>
          ) : (
            <div>
              <table className="w-full border-collapse border border-slate-400 text-xs">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="border border-slate-400 px-2 py-2 text-start">Désignation / Nom / Nature</th>
                    <th className="border border-slate-400 px-2 py-2 text-start">NIF / NSS / Réf.</th>
                    <th className="border border-slate-400 px-2 py-2 text-end">Base / HT (DA)</th>
                    <th className="border border-slate-400 px-2 py-2 text-end">Taxe / IRG (DA)</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td className="border border-slate-400 p-1">
                        <input readOnly={isBlank} value={isBlank ? '' : r.col1} onChange={(e) => setRows((p) => p.map((x) => (x.id === r.id ? { ...x, col1: e.target.value } : x)))} className={fieldCls} />
                      </td>
                      <td className="border border-slate-400 p-1">
                        <input readOnly={isBlank} value={isBlank ? '' : r.col2} onChange={(e) => setRows((p) => p.map((x) => (x.id === r.id ? { ...x, col2: e.target.value } : x)))} className={fieldCls} />
                      </td>
                      <td className="border border-slate-400 p-1">
                        <input type="number" readOnly={isBlank} value={isBlank ? '' : r.num1} onChange={(e) => setRows((p) => p.map((x) => (x.id === r.id ? { ...x, num1: Number(e.target.value) } : x)))} className={fieldCls + ' text-end font-mono'} />
                      </td>
                      <td className="border border-slate-400 p-1">
                        <input type="number" readOnly={isBlank} value={isBlank ? '' : r.num2} onChange={(e) => setRows((p) => p.map((x) => (x.id === r.id ? { ...x, num2: Number(e.target.value) } : x)))} className={fieldCls + ' text-end font-mono'} />
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-100 font-bold">
                    <td colSpan={2} className="border border-slate-400 px-2 py-2">TOTAUX</td>
                    <td className="border border-slate-400 px-2 py-2 text-end font-mono">{valOrBlank(rows.reduce((s, x) => s + x.num1, 0))}</td>
                    <td className="border border-slate-400 px-2 py-2 text-end font-mono">{valOrBlank(rows.reduce((s, x) => s + x.num2, 0))}</td>
                  </tr>
                </tbody>
              </table>
              {!isBlank && (
                <button
                  onClick={() => setRows((p) => [...p, { id: String(Date.now()), col1: '', col2: '', col3: '', num1: 0, num2: 0 }])}
                  className="no-print mt-2 rounded-lg border border-slate-300 px-3 py-1 text-[11px] font-semibold hover:border-emerald-500"
                >
                  + Ajouter une ligne
                </button>
              )}
            </div>
          )}
        </div>

        {/* Notes & Signature */}
        <div className="mt-4 grid gap-4 border-t border-slate-300 pt-4 sm:grid-cols-2">
          <div>
            <div className="text-[11px] font-bold text-slate-700">Observations / ملاحظات</div>
            <textarea
              readOnly={isBlank}
              rows={3}
              value={isBlank ? '' : notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 p-2 text-xs text-slate-900"
            />
          </div>
          <div className="rounded border border-slate-400 p-3 text-xs">
            <div className="font-bold">Fait à : _________________ Le : ____ / ____ / 202__</div>
            <div className="mt-2 text-[11px] text-slate-600">Cachet et signature du contribuable / الختم والتوقيع :</div>
            <div className="h-14" />
          </div>
        </div>
      </div>
    </div>
  );
};
