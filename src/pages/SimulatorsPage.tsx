import React, { useMemo, useState } from 'react';
import { Calculator, Download, ExternalLink, Printer } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateAcomptesIbs,
  calculateAmortissement,
  calculateHtTtc,
  calculateIbs,
  calculateIfu,
  calculateIrgAnnuel,
  calculateIrgSalaires,
  calculatePenalites,
  calculateSalaireBrutNet,
  calculateSocial,
  calculateTva,
  type CalcOutput,
} from '../engines/fiscalCalculators';
import { exportToCsv, formatDA } from '../utils/format';

type SimId =
  | 'tva'
  | 'ht-ttc'
  | 'ibs'
  | 'irg-salaires'
  | 'irg-annuel'
  | 'ifu'
  | 'acomptes-ibs'
  | 'social'
  | 'brut-net'
  | 'amortissements'
  | 'penalites';

const SIM_LIST: Array<{ id: SimId; fr: string; ar: string }> = [
  { id: 'tva', fr: 'TVA (G50)', ar: 'الرسم TVA' },
  { id: 'ht-ttc', fr: 'HT / TTC', ar: 'خارج/شامل الرسم' },
  { id: 'ibs', fr: 'IBS Sociétés', ar: 'أرباح الشركات IBS' },
  { id: 'irg-salaires', fr: 'IRG Salaires (Art. 104)', ar: 'IRG الأجور' },
  { id: 'irg-annuel', fr: 'IRG Annuel (BIC/BNC)', ar: 'IRG السنوي' },
  { id: 'ifu', fr: 'IFU & Auto-entrepreneur', ar: 'IFU والمقاول الذاتي' },
  { id: 'acomptes-ibs', fr: 'Acomptes IBS', ar: 'تسبيقات IBS' },
  { id: 'social', fr: 'CNAS / CASNOS / BTPH', ar: 'الاشتراكات الاجتماعية' },
  { id: 'brut-net', fr: 'Salaire Brut → Net', ar: 'الأجر الخام ← الصافي' },
  { id: 'amortissements', fr: 'Amortissements', ar: 'الاهتلاكات' },
  { id: 'penalites', fr: 'Pénalités (indicatif)', ar: 'غرامات التأخير' },
];

export const SimulatorsPage: React.FC<{ initialId?: string }> = ({ initialId }) => {
  const { lang, navigate } = useApp();
  const validId = SIM_LIST.some((s) => s.id === initialId) ? (initialId as SimId) : 'tva';
  const [active, setActive] = useState<SimId>(validId);

  // Inputs
  const [caHt, setCaHt] = useState(500000);
  const [tvaRate, setTvaRate] = useState<19 | 9 | 0>(19);
  const [tvaDed, setTvaDed] = useState(38000);
  const [precompte, setPrecompte] = useState(0);

  const [convAmount, setConvAmount] = useState(100000);
  const [convMode, setConvMode] = useState<'ht_to_ttc' | 'ttc_to_ht'>('ht_to_ttc');

  const [benefice, setBenefice] = useState(4000000);
  const [sector, setSector] = useState<'production' | 'btph_tourisme' | 'commerce_services'>('commerce_services');
  const [acomptesVerses, setAcomptesVerses] = useState(500000);

  const [salImp, setSalImp] = useState(60000);
  const [isSpecial, setIsSpecial] = useState(false);

  const [revAnnuel, setRevAnnuel] = useState(1500000);

  const [ifuCa, setIfuCa] = useState(3200000);
  const [ifuAct, setIfuAct] = useState<'marchandises' | 'services' | 'auto_entrepreneur'>('marchandises');

  const [ibsPrev, setIbsPrev] = useState(1000000);

  const [socRegime, setSocRegime] = useState<'cnas' | 'casnos' | 'casnos_ae' | 'cacobatph'>('cnas');
  const [socBase, setSocBase] = useState(50000);

  const [salBrut, setSalBrut] = useState(60000);
  const [indemnites, setIndemnites] = useState(5000);

  const [vo, setVo] = useState(500000);
  const [duree, setDuree] = useState(5);
  const [amortMode, setAmortMode] = useState<'lineaire' | 'degressif'>('lineaire');

  const [penPrincipal, setPenPrincipal] = useState(100000);
  const [penMonths, setPenMonths] = useState(3);

  const result: CalcOutput = useMemo(() => {
    switch (active) {
      case 'tva':
        return calculateTva({ caHt, rate: tvaRate, tvaDeductible: tvaDed, precompteAnterieur: precompte });
      case 'ht-ttc':
        return calculateHtTtc({ amount: convAmount, mode: convMode, rate: tvaRate });
      case 'ibs':
        return calculateIbs({ beneficeFiscal: benefice, sector, acomptesVerses });
      case 'irg-salaires':
        return calculateIrgSalaires({ salaireImposable: salImp, isDisabledOrRetired: isSpecial });
      case 'irg-annuel':
        return calculateIrgAnnuel({ revenuAnnuel: revAnnuel });
      case 'ifu':
        return calculateIfu({ chiffreAffaires: ifuCa, activity: ifuAct });
      case 'acomptes-ibs':
        return calculateAcomptesIbs({ ibsAnneePrecedente: ibsPrev });
      case 'social':
        return calculateSocial({ regime: socRegime, baseAmount: socBase });
      case 'brut-net':
        return calculateSalaireBrutNet({ salaireBrut: salBrut, indemnitesNonCotisables: indemnites, isDisabledOrRetired: isSpecial });
      case 'amortissements':
        return calculateAmortissement({ valeurOrigine: vo, dureeAns: duree, mode: amortMode });
      case 'penalites':
        return calculatePenalites({ montantPrincipal: penPrincipal, moisRetard: penMonths });
    }
  }, [active, caHt, tvaRate, tvaDed, precompte, convAmount, convMode, benefice, sector, acomptesVerses, salImp, isSpecial, revAnnuel, ifuCa, ifuAct, ibsPrev, socRegime, socBase, salBrut, indemnites, vo, duree, amortMode, penPrincipal, penMonths]);

  const inputCls =
    'mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900';

  const handleExport = () => {
    exportToCsv(
      `saififisc-simulation-${active}.csv`,
      ['Étape', 'Formule', 'Résultat'],
      [
        [result.primaryLabel, result.legalReference, formatDA(result.primaryValue)],
        ...result.steps.map((s) => [s.label, s.formula || '', s.value]),
      ],
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          {lang === 'fr' ? 'Simulateurs fiscaux et sociaux' : 'المحاكيات الجبائية والاجتماعية'}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {lang === 'fr'
            ? '11 moteurs de calcul découplés, arrondis au centime de dinar, avec formules, hypothèses et références légales.'
            : '11 محرك حساب دقيق بالدينار الجزائري مع عرض المعادلات والفرضيات والمراجع القانونية.'}
        </p>
      </div>

      {/* Selector pills */}
      <div className="no-print flex flex-wrap gap-2">
        {SIM_LIST.map((s) => (
          <button
            key={s.id}
            onClick={() => {
              setActive(s.id);
              navigate(`/simulateurs/${s.id}`);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
              active === s.id
                ? 'bg-[#0b192c] text-emerald-400 shadow-sm dark:bg-emerald-600 dark:text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-[#0d1b2e] dark:text-slate-200'
            }`}
          >
            <Calculator className="h-3.5 w-3.5" />
            {s[lang]}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Inputs */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e] lg:col-span-2">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-500">
            {lang === 'fr' ? 'Paramètres d’entrée' : 'المعطيات المدخلة'}
          </h2>

          {active === 'tva' && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold">
                {lang === 'fr' ? 'Chiffre d’affaires HT (DA)' : 'رقم الأعمال خارج الرسم (دج)'}
                <input type="number" min={0} value={caHt} onChange={(e) => setCaHt(Number(e.target.value))} className={inputCls} />
              </label>
              <label className="block text-xs font-semibold">
                {lang === 'fr' ? 'Taux TVA' : 'معدل TVA'}
                <select value={tvaRate} onChange={(e) => setTvaRate(Number(e.target.value) as 19 | 9 | 0)} className={inputCls}>
                  <option value={19}>19 % ({lang === 'fr' ? 'Normal' : 'عادي'})</option>
                  <option value={9}>9 % ({lang === 'fr' ? 'Réduit' : 'مخفض'})</option>
                  <option value={0}>0 % ({lang === 'fr' ? 'Exonéré' : 'معفى'})</option>
                </select>
              </label>
              <label className="block text-xs font-semibold">
                {lang === 'fr' ? 'TVA déductible (DA)' : 'TVA القابل للخصم (دج)'}
                <input type="number" min={0} value={tvaDed} onChange={(e) => setTvaDed(Number(e.target.value))} className={inputCls} />
              </label>
              <label className="block text-xs font-semibold">
                {lang === 'fr' ? 'Précompte TVA antérieur (DA)' : 'الرصيد المرحل السابق (دج)'}
                <input type="number" min={0} value={precompte} onChange={(e) => setPrecompte(Number(e.target.value))} className={inputCls} />
              </label>
            </div>
          )}

          {active === 'ht-ttc' && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold">
                {lang === 'fr' ? 'Montant (DA)' : 'المبلغ (دج)'}
                <input type="number" min={0} value={convAmount} onChange={(e) => setConvAmount(Number(e.target.value))} className={inputCls} />
              </label>
              <label className="block text-xs font-semibold">
                {lang === 'fr' ? 'Sens de conversion' : 'اتجاه التحويل'}
                <select value={convMode} onChange={(e) => setConvMode(e.target.value as 'ht_to_ttc' | 'ttc_to_ht')} className={inputCls}>
                  <option value="ht_to_ttc">HT → TTC</option>
                  <option value="ttc_to_ht">TTC → HT</option>
                </select>
              </label>
              <label className="block text-xs font-semibold">
                {lang === 'fr' ? 'Taux TVA' : 'معدل TVA'}
                <select value={tvaRate} onChange={(e) => setTvaRate(Number(e.target.value) as 19 | 9 | 0)} className={inputCls}>
                  <option value={19}>19 %</option>
                  <option value={9}>9 %</option>
                  <option value={0}>0 %</option>
                </select>
              </label>
            </div>
          )}

          {active === 'ibs' && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold">
                {lang === 'fr' ? 'Bénéfice fiscal annuel (DA)' : 'الربح الجبائي السنوي (دج)'}
                <input type="number" min={0} value={benefice} onChange={(e) => setBenefice(Number(e.target.value))} className={inputCls} />
              </label>
              <label className="block text-xs font-semibold">
                {lang === 'fr' ? 'Secteur d’activité' : 'قطاع النشاط'}
                <select value={sector} onChange={(e) => setSector(e.target.value as typeof sector)} className={inputCls}>
                  <option value="production">19 % — {lang === 'fr' ? 'Production de biens' : 'إنتاج السلع'}</option>
                  <option value="btph_tourisme">23 % — {lang === 'fr' ? 'BTPH / Tourisme' : 'البناء والسياحة'}</option>
                  <option value="commerce_services">26 % — {lang === 'fr' ? 'Commerce / Services' : 'التجارة والخدمات'}</option>
                </select>
              </label>
              <label className="block text-xs font-semibold">
                {lang === 'fr' ? 'Acomptes déjà versés (DA)' : 'التسبيقات المدفوعة (دج)'}
                <input type="number" min={0} value={acomptesVerses} onChange={(e) => setAcomptesVerses(Number(e.target.value))} className={inputCls} />
              </label>
            </div>
          )}

          {active === 'irg-salaires' && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold">
                {lang === 'fr' ? 'Salaire imposable mensuel (DA)' : 'الأجر الشهري الخاضع للضريبة (دج)'}
                <input type="number" min={0} value={salImp} onChange={(e) => setSalImp(Number(e.target.value))} className={inputCls} />
              </label>
              <label className="flex items-center gap-2 text-xs font-medium">
                <input type="checkbox" checked={isSpecial} onChange={(e) => setIsSpecial(e.target.checked)} />
                {lang === 'fr' ? 'Travailleur handicapé / retraité (lissage ≤ 42 500 DA)' : 'عامل من ذوي الاحتياجات / متقاعد'}
              </label>
            </div>
          )}

          {active === 'irg-annuel' && (
            <label className="block text-xs font-semibold">
              {lang === 'fr' ? 'Revenu net imposable annuel (DA)' : 'صافي الدخل السنوي الخاضع (دج)'}
              <input type="number" min={0} value={revAnnuel} onChange={(e) => setRevAnnuel(Number(e.target.value))} className={inputCls} />
            </label>
          )}

          {active === 'ifu' && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold">
                {lang === 'fr' ? 'Chiffre d’affaires annuel (DA)' : 'رقم الأعمال السنوي (دج)'}
                <input type="number" min={0} value={ifuCa} onChange={(e) => setIfuCa(Number(e.target.value))} className={inputCls} />
              </label>
              <label className="block text-xs font-semibold">
                {lang === 'fr' ? 'Type d’activité' : 'نوع النشاط'}
                <select value={ifuAct} onChange={(e) => setIfuAct(e.target.value as typeof ifuAct)} className={inputCls}>
                  <option value="marchandises">5 % — {lang === 'fr' ? 'Production / Vente' : 'إنتاج / بيع'}</option>
                  <option value="services">12 % — {lang === 'fr' ? 'Services' : 'خدمات'}</option>
                  <option value="auto_entrepreneur">0,5 % — {lang === 'fr' ? 'Auto-entrepreneur (ANAE)' : 'مقاول ذاتي'}</option>
                </select>
              </label>
            </div>
          )}

          {active === 'acomptes-ibs' && (
            <label className="block text-xs font-semibold">
              {lang === 'fr' ? 'IBS liquidé exercice N-1 (DA)' : 'ضريبة IBS للسنة السابقة (دج)'}
              <input type="number" min={0} value={ibsPrev} onChange={(e) => setIbsPrev(Number(e.target.value))} className={inputCls} />
            </label>
          )}

          {active === 'social' && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold">
                {lang === 'fr' ? 'Caisse / Régime' : 'الصندوق / النظام'}
                <select value={socRegime} onChange={(e) => setSocRegime(e.target.value as typeof socRegime)} className={inputCls}>
                  <option value="cnas">CNAS (34,5 %)</option>
                  <option value="casnos">CASNOS (15 %)</option>
                  <option value="casnos_ae">CASNOS Auto-entrepreneur (24 000 DA)</option>
                  <option value="cacobatph">CACOBATPH (BTPH)</option>
                </select>
              </label>
              {socRegime !== 'casnos_ae' && (
                <label className="block text-xs font-semibold">
                  {lang === 'fr' ? 'Salaire de poste / Assiette (DA)' : 'أجر المنصب / الوعاء (دج)'}
                  <input type="number" min={0} value={socBase} onChange={(e) => setSocBase(Number(e.target.value))} className={inputCls} />
                </label>
              )}
            </div>
          )}

          {active === 'brut-net' && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold">
                {lang === 'fr' ? 'Salaire brut cotisable (DA)' : 'الأجر الخام الخاضع للاشتراك (دج)'}
                <input type="number" min={0} value={salBrut} onChange={(e) => setSalBrut(Number(e.target.value))} className={inputCls} />
              </label>
              <label className="block text-xs font-semibold">
                {lang === 'fr' ? 'Indemnités non cotisables (panier/transport)' : 'تعويضات غير خاضعة (إطعام/نقل)'}
                <input type="number" min={0} value={indemnites} onChange={(e) => setIndemnites(Number(e.target.value))} className={inputCls} />
              </label>
            </div>
          )}

          {active === 'amortissements' && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold">
                {lang === 'fr' ? 'Valeur d’origine HT (DA)' : 'القيمة الأصلية (دج)'}
                <input type="number" min={0} value={vo} onChange={(e) => setVo(Number(e.target.value))} className={inputCls} />
              </label>
              <label className="block text-xs font-semibold">
                {lang === 'fr' ? 'Durée d’utilité (ans)' : 'مدة المنفعة (سنوات)'}
                <input type="number" min={1} max={40} value={duree} onChange={(e) => setDuree(Number(e.target.value))} className={inputCls} />
              </label>
              <label className="block text-xs font-semibold">
                {lang === 'fr' ? 'Méthode' : 'الطريقة'}
                <select value={amortMode} onChange={(e) => setAmortMode(e.target.value as 'lineaire' | 'degressif')} className={inputCls}>
                  <option value="lineaire">{lang === 'fr' ? 'Linéaire' : 'خطي'}</option>
                  <option value="degressif">{lang === 'fr' ? 'Dégressif' : 'متناقص'}</option>
                </select>
              </label>
            </div>
          )}

          {active === 'penalites' && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold">
                {lang === 'fr' ? 'Montant principal impayé (DA)' : 'المبلغ الأصلي غير المدفوع (دج)'}
                <input type="number" min={0} value={penPrincipal} onChange={(e) => setPenPrincipal(Number(e.target.value))} className={inputCls} />
              </label>
              <label className="block text-xs font-semibold">
                {lang === 'fr' ? 'Nombre de mois de retard' : 'عدد أشهر التأخير'}
                <input type="number" min={0} max={60} value={penMonths} onChange={(e) => setPenMonths(Number(e.target.value))} className={inputCls} />
              </label>
            </div>
          )}
        </section>

        {/* Results */}
        <section className="space-y-4 lg:col-span-3">
          <div className="rounded-2xl bg-gradient-to-br from-[#0b192c] to-emerald-950 p-6 text-white shadow-lg">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-emerald-300">{result.title}</div>
                <div className="mt-2 text-xs text-slate-300">{result.primaryLabel}</div>
                <div className="mt-1 font-mono text-3xl font-extrabold tabular-nums text-emerald-400">
                  {formatDA(result.primaryValue)}
                </div>
              </div>
              <div className="no-print flex gap-2">
                <button
                  onClick={handleExport}
                  className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20"
                >
                  <Download className="h-3.5 w-3.5" />
                  CSV
                </button>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20"
                >
                  <Printer className="h-3.5 w-3.5" />
                  PDF
                </button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {result.summaryMetrics.map((m, i) => (
                <div key={i} className="rounded-xl bg-white/10 p-3">
                  <div className="text-[11px] text-slate-300">{m.label}</div>
                  <div className="mt-0.5 font-mono text-sm font-bold tabular-nums">
                    {m.isCurrency === false ? `${m.value}${m.suffix || ''}` : formatDA(m.value)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
            <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
              {lang === 'fr' ? 'Détail des étapes de calcul' : 'تفاصيل خطوات الحساب'}
            </h3>
            <div className="divide-y divide-slate-100 text-xs dark:divide-slate-800">
              {result.steps.map((st, idx) => (
                <div key={idx} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-100">{st.label}</div>
                    {st.formula && <div className="font-mono text-[11px] text-slate-400">{st.formula}</div>}
                  </div>
                  <div className="font-mono font-bold text-emerald-700 dark:text-emerald-400">{st.value}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-900/60 dark:text-slate-300">
              <div className="font-semibold text-slate-800 dark:text-slate-100">
                {lang === 'fr' ? 'Hypothèses :' : 'الفرضيات:'}
              </div>
              <ul className="mt-1 space-y-0.5">
                {result.assumptions.map((a, i) => (
                  <li key={i}>• {a}</li>
                ))}
              </ul>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800">
              <span>
                <strong>{lang === 'fr' ? 'Référence :' : 'المرجع:'}</strong> {result.legalReference} ({result.fiscalYear})
              </span>
              <a
                href={result.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
              >
                {lang === 'fr' ? 'Source officielle' : 'المصدر الرسمي'}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
