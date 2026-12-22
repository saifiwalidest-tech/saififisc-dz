import { round2, roundInt } from '../utils/format';

export interface CalcStep {
  label: string;
  formula?: string;
  value: string;
}

export interface CalcOutput {
  title: string;
  primaryLabel: string;
  primaryValue: number;
  summaryMetrics: Array<{ label: string; value: number; isCurrency?: boolean; suffix?: string }>;
  steps: CalcStep[];
  assumptions: string[];
  fiscalYear: number;
  legalReference: string;
  sourceUrl: string;
}

const DGI_URL = 'https://www.mfdgi.gov.dz/';

// 1. Calculateur TVA
export function calculateTva(input: {
  caHt: number;
  rate: 19 | 9 | 0;
  tvaDeductible: number;
  precompteAnterieur: number;
}): CalcOutput {
  const caHt = Math.max(0, input.caHt);
  const tvaCollectee = round2((caHt * input.rate) / 100);
  const tvaDeductible = Math.max(0, round2(input.tvaDeductible));
  const precompteAnterieur = Math.max(0, round2(input.precompteAnterieur));
  const net = round2(tvaCollectee - tvaDeductible - precompteAnterieur);
  const aPayer = net > 0 ? net : 0;
  const nouveauPrecompte = net < 0 ? Math.abs(net) : 0;

  return {
    title: 'Liquidation TVA (Déclaration G50)',
    primaryLabel: net >= 0 ? 'TVA nette à payer' : 'Précompte TVA à reporter',
    primaryValue: net >= 0 ? aPayer : nouveauPrecompte,
    summaryMetrics: [
      { label: 'TVA collectée', value: tvaCollectee },
      { label: 'TVA déductible', value: tvaDeductible },
      { label: 'Précompte antérieur', value: precompteAnterieur },
      { label: 'TTC des ventes', value: round2(caHt + tvaCollectee) },
    ],
    steps: [
      { label: 'TVA collectée', formula: `${caHt} × ${input.rate}%`, value: `${tvaCollectee.toFixed(2)} DA` },
      { label: 'TVA déductible + précompte', formula: `${tvaDeductible} + ${precompteAnterieur}`, value: `${round2(tvaDeductible + precompteAnterieur).toFixed(2)} DA` },
      { label: 'Solde TVA', formula: 'Collectée − Déductible − Précompte', value: `${net.toFixed(2)} DA` },
    ],
    assumptions: ['Contribuable soumis au régime du bénéfice réel (facturation HT).', 'TVA déductible appuyée par factures conformes et état G9.'],
    fiscalYear: 2026,
    legalReference: 'CTCA art. 21, 23, 29',
    sourceUrl: DGI_URL,
  };
}

// 2. Calculateur HT / TTC
export function calculateHtTtc(input: {
  amount: number;
  mode: 'ht_to_ttc' | 'ttc_to_ht';
  rate: 19 | 9 | 0;
}): CalcOutput {
  const amount = Math.max(0, input.amount);
  const factor = 1 + input.rate / 100;
  const ht = input.mode === 'ht_to_ttc' ? round2(amount) : round2(amount / factor);
  const ttc = input.mode === 'ht_to_ttc' ? round2(amount * factor) : round2(amount);
  const tva = round2(ttc - ht);

  return {
    title: 'Conversion HT / TTC',
    primaryLabel: input.mode === 'ht_to_ttc' ? 'Montant TTC' : 'Montant HT',
    primaryValue: input.mode === 'ht_to_ttc' ? ttc : ht,
    summaryMetrics: [
      { label: 'Montant HT', value: ht },
      { label: `TVA (${input.rate} %)`, value: tva },
      { label: 'Montant TTC', value: ttc },
    ],
    steps: [
      input.mode === 'ht_to_ttc'
        ? { label: 'Calcul TTC', formula: `${ht} × (1 + ${input.rate}/100)`, value: `${ttc.toFixed(2)} DA` }
        : { label: 'Calcul HT', formula: `${ttc} ÷ (1 + ${input.rate}/100)`, value: `${ht.toFixed(2)} DA` },
      { label: 'Montant de la TVA', formula: 'TTC − HT', value: `${tva.toFixed(2)} DA` },
    ],
    assumptions: ['Arrondi comptable à 2 décimales (centime de dinar).'],
    fiscalYear: 2026,
    legalReference: 'CTCA art. 21 & 23',
    sourceUrl: DGI_URL,
  };
}

// 3. Calculateur IBS
export function calculateIbs(input: {
  beneficeFiscal: number;
  sector: 'production' | 'btph_tourisme' | 'commerce_services';
  acomptesVerses: number;
}): CalcOutput {
  const benefice = Math.max(0, input.beneficeFiscal);
  const rateMap = { production: 19, btph_tourisme: 23, commerce_services: 26 } as const;
  const rate = rateMap[input.sector];
  const computed = round2((benefice * rate) / 100);
  const minimum = 10000;
  const ibsDu = Math.max(computed, minimum);
  const acomptes = Math.max(0, round2(input.acomptesVerses));
  const solde = round2(ibsDu - acomptes);
  const acompteN1 = round2((ibsDu * 30) / 100);

  return {
    title: 'Impôt sur les Bénéfices des Sociétés (IBS)',
    primaryLabel: 'IBS annuel dû',
    primaryValue: ibsDu,
    summaryMetrics: [
      { label: 'Taux sectoriel', value: rate, isCurrency: false, suffix: ' %' },
      { label: 'Solde liquidatif', value: solde },
      { label: 'Acompte N+1 (30 %)', value: acompteN1 },
    ],
    steps: [
      { label: 'IBS calculé', formula: `${benefice} × ${rate}%`, value: `${computed.toFixed(2)} DA` },
      { label: 'Application du minimum légal (10 000 DA)', formula: 'max(IBS calculé, 10 000)', value: `${ibsDu.toFixed(2)} DA` },
      { label: 'Solde après acomptes', formula: `${ibsDu} − ${acomptes}`, value: `${solde.toFixed(2)} DA` },
      { label: 'Chaque acompte N+1 (mars, juin, nov)', formula: `${ibsDu} × 30%`, value: `${acompteN1.toFixed(2)} DA` },
    ],
    assumptions: ['Minimum d’imposition annuel de 10 000 DA applicable même en cas de déficit.', 'Hors abattements zonaux (Sud) ou exonérations startups/AAPI.'],
    fiscalYear: 2026,
    legalReference: 'CIDTA art. 150 & 356',
    sourceUrl: DGI_URL,
  };
}

// 4. Barème progressif mensuel IRG salaires (CIDTA art. 104 modifié LF 2022)
export function computeIrgBrutMonthly(salaireImposable: number): { brut: number; details: CalcStep[] } {
  const brackets: Array<[number, number, number]> = [
    [0, 20000, 0],
    [20000, 40000, 23],
    [40000, 80000, 27],
    [80000, 160000, 30],
    [160000, 320000, 33],
    [320000, Infinity, 35],
  ];
  let brut = 0;
  const details: CalcStep[] = [];
  for (const [min, max, rate] of brackets) {
    if (salaireImposable <= min) break;
    const taxableSlice = Math.min(salaireImposable, max) - min;
    const sliceTax = round2((taxableSlice * rate) / 100);
    brut = round2(brut + sliceTax);
    if (rate > 0 || taxableSlice > 0) {
      details.push({
        label: `Tranche ${min.toLocaleString('fr-DZ')} – ${max === Infinity ? '+' : max.toLocaleString('fr-DZ')} DA (${rate} %)`,
        formula: `${taxableSlice.toFixed(0)} × ${rate}%`,
        value: `${sliceTax.toFixed(2)} DA`,
      });
    }
  }
  return { brut, details };
}

export function calculateIrgSalaires(input: {
  salaireImposable: number;
  isDisabledOrRetired?: boolean;
}): CalcOutput {
  const si = Math.max(0, Math.floor(input.salaireImposable));
  const { brut, details } = computeIrgBrutMonthly(si);
  const steps: CalcStep[] = [...details];

  if (si <= 30000) {
    steps.push({ label: 'Exonération légale (≤ 30 000 DA)', value: '0.00 DA' });
    return {
      title: 'IRG Traitements et Salaires (Barème mensuel)',
      primaryLabel: 'IRG mensuel net',
      primaryValue: 0,
      summaryMetrics: [
        { label: 'Salaire imposable', value: si },
        { label: 'IRG brut du barème', value: brut },
        { label: 'Salaire net après IRG', value: si },
      ],
      steps,
      assumptions: ['Revenu mensuel ≤ 30 000 DA totalement exonéré d’IRG (LF 2022).'],
      fiscalYear: 2026,
      legalReference: 'CIDTA art. 104',
      sourceUrl: DGI_URL,
    };
  }

  const rawAbattement = round2(brut * 0.4);
  const abattement = Math.min(1500, Math.max(1000, rawAbattement));
  const irgStandard = Math.max(0, round2(brut - abattement));
  let irgFinal = irgStandard;

  steps.push({ label: 'IRG brut', value: `${brut.toFixed(2)} DA` });
  steps.push({ label: 'Abattement 40 % (borné 1 000 – 1 500 DA)', formula: `clamp(${rawAbattement}, 1000, 1500)`, value: `−${abattement.toFixed(2)} DA` });
  steps.push({ label: 'IRG après abattement', value: `${irgStandard.toFixed(2)} DA` });

  if (si <= 35000) {
    irgFinal = Math.max(0, roundInt(irgStandard * (137 / 51) - 27925 / 8));
    steps.push({ label: 'Lissage (30 001 – 35 000 DA)', formula: 'IRG × (137/51) − (27925/8)', value: `${irgFinal.toFixed(2)} DA` });
  } else if (input.isDisabledOrRetired && si <= 42500) {
    irgFinal = Math.max(0, roundInt(irgStandard * (93 / 61) - 81213 / 41));
    steps.push({ label: 'Lissage handicapé / retraité (≤ 42 500 DA)', formula: 'IRG × (93/61) − (81213/41)', value: `${irgFinal.toFixed(2)} DA` });
  }

  return {
    title: 'IRG Traitements et Salaires (Barème mensuel)',
    primaryLabel: 'IRG mensuel net',
    primaryValue: round2(irgFinal),
    summaryMetrics: [
      { label: 'Salaire imposable', value: si },
      { label: 'IRG brut', value: brut },
      { label: 'Abattement appliqué', value: abattement },
      { label: 'Net après IRG', value: round2(si - irgFinal) },
    ],
    steps,
    assumptions: ['Calcul basé sur le barème mensuel art. 104 CIDTA (en vigueur depuis LF 2022).', 'Hors primes non mensuelles soumises à retenue proportionnelle (10 %).'],
    fiscalYear: 2026,
    legalReference: 'CIDTA art. 104',
    sourceUrl: DGI_URL,
  };
}

// 5. Calculateur IRG Annuel (BIC / BNC / Global)
export function calculateIrgAnnuel(input: { revenuAnnuel: number }): CalcOutput {
  const revenu = Math.max(0, input.revenuAnnuel);
  const brackets: Array<[number, number, number]> = [
    [0, 240000, 0],
    [240000, 480000, 23],
    [480000, 960000, 27],
    [960000, 1920000, 30],
    [1920000, 3840000, 33],
    [3840000, Infinity, 35],
  ];
  let total = 0;
  const steps: CalcStep[] = [];
  for (const [min, max, rate] of brackets) {
    if (revenu <= min) break;
    const slice = Math.min(revenu, max) - min;
    const tax = round2((slice * rate) / 100);
    total = round2(total + tax);
    steps.push({
      label: `Tranche ${min.toLocaleString('fr-DZ')} – ${max === Infinity ? '+' : max.toLocaleString('fr-DZ')} DA (${rate} %)`,
      formula: `${slice.toFixed(0)} × ${rate}%`,
      value: `${tax.toFixed(2)} DA`,
    });
  }
  const effectiveRate = revenu > 0 ? round2((total / revenu) * 100) : 0;

  return {
    title: 'IRG Annuel Progressif (BIC / BNC)',
    primaryLabel: 'IRG annuel estimé',
    primaryValue: total,
    summaryMetrics: [
      { label: 'Revenu net imposable', value: revenu },
      { label: 'Taux effectif moyen', value: effectiveRate, isCurrency: false, suffix: ' %' },
      { label: 'Revenu net après IRG', value: round2(revenu - total) },
    ],
    steps,
    assumptions: ['Barème annuel = tranches mensuelles × 12.', 'Hors abattements sectoriels/artisanaux/zones du Sud.'],
    fiscalYear: 2026,
    legalReference: 'CIDTA art. 104 (barème annuel)',
    sourceUrl: DGI_URL,
  };
}

// 6. Calculateur IFU & Auto-entrepreneur
export function calculateIfu(input: {
  chiffreAffaires: number;
  activity: 'marchandises' | 'services' | 'auto_entrepreneur';
}): CalcOutput {
  const ca = Math.max(0, input.chiffreAffaires);
  const rate = input.activity === 'marchandises' ? 5 : input.activity === 'services' ? 12 : 0.5;
  const plafond = input.activity === 'auto_entrepreneur' ? 5000000 : 8000000;
  const raw = round2((ca * rate) / 100);
  const ifuDu = Math.max(raw, 10000);
  const casnos = input.activity === 'auto_entrepreneur' ? 24000 : 0;

  return {
    title: 'Impôt Forfaitaire Unique (IFU / Auto-entrepreneur)',
    primaryLabel: 'IFU annuel dû',
    primaryValue: ifuDu,
    summaryMetrics: [
      { label: 'Taux appliqué', value: rate, isCurrency: false, suffix: ' %' },
      { label: '1re tranche (50 %)', value: round2(ifuDu * 0.5) },
      { label: 'Tranches 2 & 3 (25 %)', value: round2(ifuDu * 0.25) },
      ...(casnos > 0 ? [{ label: 'CASNOS auto-entrepreneur', value: casnos }] : []),
    ],
    steps: [
      { label: 'IFU calculé', formula: `${ca} × ${rate}%`, value: `${raw.toFixed(2)} DA` },
      { label: 'Minimum d’imposition (10 000 DA)', formula: 'max(IFU calculé, 10 000)', value: `${ifuDu.toFixed(2)} DA` },
      ...(ca > plafond
        ? [{ label: 'Alerte plafond', value: `CA supérieur au plafond de ${plafond.toLocaleString('fr-DZ')} DA !` }]
        : []),
    ],
    assumptions: [
      `Plafond annuel du régime : ${plafond.toLocaleString('fr-DZ')} DA.`,
      'Paiement intégral (G12 avant 30 juin) ou fractionné (50 % / 25 % / 25 %).',
    ],
    fiscalYear: 2026,
    legalReference: input.activity === 'auto_entrepreneur' ? 'Loi 22-23 & LF 2024/2025' : 'CIDTA art. 282 bis – octies',
    sourceUrl: input.activity === 'auto_entrepreneur' ? 'https://www.anae.dz/' : DGI_URL,
  };
}

// 7. Acomptes provisionnels IBS
export function calculateAcomptesIbs(input: { ibsAnneePrecedente: number }): CalcOutput {
  const base = Math.max(0, input.ibsAnneePrecedente);
  const acompte = round2(base * 0.3);
  return {
    title: 'Acomptes provisionnels IBS (3 × 30 %)',
    primaryLabel: 'Montant par acompte',
    primaryValue: acompte,
    summaryMetrics: [
      { label: '1er acompte (20 mars)', value: acompte },
      { label: '2e acompte (20 juin)', value: acompte },
      { label: '3e acompte (20 nov)', value: acompte },
      { label: 'Total des 3 acomptes (90 %)', value: round2(acompte * 3) },
    ],
    steps: [
      { label: 'Base de référence', value: `${base.toFixed(2)} DA (IBS exercice N-1)` },
      { label: 'Calcul d’un acompte', formula: `${base} × 30%`, value: `${acompte.toFixed(2)} DA` },
    ],
    assumptions: ['Applicable aux sociétés relevant de l’IBS après le premier exercice.'],
    fiscalYear: 2026,
    legalReference: 'CIDTA art. 356',
    sourceUrl: DGI_URL,
  };
}

// 8. Cotisations sociales (CNAS / CASNOS / CACOBATPH)
export function calculateSocial(input: {
  regime: 'cnas' | 'casnos' | 'casnos_ae' | 'cacobatph';
  baseAmount: number;
}): CalcOutput {
  const base = Math.max(0, input.baseAmount);
  if (input.regime === 'cnas') {
    const salarie = round2(base * 0.09);
    const patronal = round2(base * 0.255);
    const total = round2(salarie + patronal);
    return {
      title: 'Cotisations sociales CNAS (Salariés)',
      primaryLabel: 'Total CNAS mensuel (34,5 %)',
      primaryValue: total,
      summaryMetrics: [
        { label: 'Part salariale (9 %)', value: salarie },
        { label: 'Part patronale + FNPOS (25,5 %)', value: patronal },
      ],
      steps: [
        { label: 'Part salarié', formula: `${base} × 9%`, value: `${salarie.toFixed(2)} DA` },
        { label: 'Part employeur (25 % + 0,5 % FNPOS)', formula: `${base} × 25,5%`, value: `${patronal.toFixed(2)} DA` },
      ],
      assumptions: ['Taux global légal : 34,5 % du salaire de poste (26 % patronal avec œuvres sociales).'],
      fiscalYear: 2026,
      legalReference: 'Loi 83-14 / CNAS',
      sourceUrl: 'https://www.cnas.dz/',
    };
  }
  if (input.regime === 'casnos_ae') {
    return {
      title: 'CASNOS Auto-entrepreneur',
      primaryLabel: 'Cotisation annuelle forfaitaire',
      primaryValue: 24000,
      summaryMetrics: [{ label: 'Équivalent mensuel', value: 2000 }],
      steps: [{ label: 'Forfait légal ANAE / CASNOS', value: '24 000.00 DA / an' }],
      assumptions: ['Statut d’auto-entrepreneur actif (carte ANAE).'],
      fiscalYear: 2026,
      legalReference: 'CASNOS / ANAE',
      sourceUrl: 'https://www.casnos.dz/',
    };
  }
  if (input.regime === 'casnos') {
    const raw = round2(base * 0.15);
    const min = 43200; // 15% * (24 000 * 12)
    const due = Math.max(raw, min);
    return {
      title: 'Cotisation annuelle CASNOS (Non-salariés)',
      primaryLabel: 'CASNOS annuelle due',
      primaryValue: due,
      summaryMetrics: [
        { label: 'Assiette déclarée', value: base },
        { label: 'Minimum annuel (SNMG)', value: min },
      ],
      steps: [
        { label: 'Calcul 15 %', formula: `${base} × 15%`, value: `${raw.toFixed(2)} DA` },
        { label: 'Plancher SNMG (24 000 × 12 × 15 %)', value: `${min.toFixed(2)} DA` },
      ],
      assumptions: ['Plafond de cotisation et exonérations éventuelles à vérifier auprès de votre agence CASNOS.'],
      fiscalYear: 2026,
      legalReference: 'CASNOS',
      sourceUrl: 'https://www.casnos.dz/',
    };
  }
  const intemp = round2(base * 0.0075);
  const cp = round2(base * 0.1221);
  return {
    title: 'Cotisations CACOBATPH (Secteur BTPH)',
    primaryLabel: 'Total additionnel BTPH',
    primaryValue: round2(intemp + cp),
    summaryMetrics: [
      { label: 'Chômage-intempéries (0,75 %)', value: intemp },
      { label: 'Congés payés (12,21 %)', value: cp },
    ],
    steps: [
      { label: 'Intempéries (0,375 % emp + 0,375 % sal)', formula: `${base} × 0,75%`, value: `${intemp.toFixed(2)} DA` },
      { label: 'Congés payés BTPH (employeur)', formula: `${base} × 12,21%`, value: `${cp.toFixed(2)} DA` },
    ],
    assumptions: ['S’ajoute aux cotisations de base CNAS (34,5 %).'],
    fiscalYear: 2026,
    legalReference: 'CACOBATPH',
    sourceUrl: 'https://www.cacobatph.dz/',
  };
}

// 9. Simulateur Salaire Brut / Net
export function calculateSalaireBrutNet(input: {
  salaireBrut: number;
  indemnitesNonCotisables?: number;
  isDisabledOrRetired?: boolean;
}): CalcOutput {
  const brut = Math.max(0, input.salaireBrut);
  const nonCot = Math.max(0, input.indemnitesNonCotisables || 0);
  const cnasSalarie = round2(brut * 0.09);
  const salaireImposable = round2(brut - cnasSalarie);
  const irgResult = calculateIrgSalaires({ salaireImposable, isDisabledOrRetired: input.isDisabledOrRetired });
  const irg = irgResult.primaryValue;
  const net = round2(salaireImposable - irg + nonCot);
  const coutEmployeur = round2(brut + brut * 0.255 + nonCot);

  return {
    title: 'Simulation Salaire Brut → Net (Algérie)',
    primaryLabel: 'Salaire net à payer',
    primaryValue: net,
    summaryMetrics: [
      { label: 'CNAS salariale (9 %)', value: cnasSalarie },
      { label: 'Salaire imposable', value: salaireImposable },
      { label: 'IRG retenu', value: irg },
      { label: 'Coût total employeur', value: coutEmployeur },
    ],
    steps: [
      { label: 'Retenue CNAS (9 %)', formula: `${brut} × 9%`, value: `−${cnasSalarie.toFixed(2)} DA` },
      { label: 'Salaire imposable', formula: 'Brut − CNAS', value: `${salaireImposable.toFixed(2)} DA` },
      { label: 'IRG net (CIDTA art. 104)', value: `−${irg.toFixed(2)} DA` },
      ...(nonCot > 0 ? [{ label: 'Indemnités non cotisables / non imposables (panier/transport)', value: `+${nonCot.toFixed(2)} DA` }] : []),
    ],
    assumptions: ['Indemnités non cotisables ajoutées directement au net.', 'Cotisation patronale calculée à 25,5 % (incl. FNPOS).'],
    fiscalYear: 2026,
    legalReference: 'CIDTA art. 104 & Loi 83-14',
    sourceUrl: DGI_URL,
  };
}

// 10. Simulateur Amortissements (Linéaire & Dégressif)
export function calculateAmortissement(input: {
  valeurOrigine: number;
  dureeAns: number;
  mode: 'lineaire' | 'degressif';
}): CalcOutput {
  const vo = Math.max(0, input.valeurOrigine);
  const n = Math.max(1, Math.min(40, Math.floor(input.dureeAns)));
  const tauxLin = 100 / n;
  const coeff = n <= 4 ? 1.5 : n <= 6 ? 2 : 2.5;
  const tauxDeg = Math.min(100, tauxLin * coeff);

  const steps: CalcStep[] = [];
  let vnc = vo;
  let firstAnnuity = 0;
  for (let y = 1; y <= n; y++) {
    const remaining = n - y + 1;
    const linRem = round2(vnc / remaining);
    const annuite =
      input.mode === 'lineaire'
        ? y === n
          ? round2(vnc)
          : round2(vo / n)
        : round2(Math.max(linRem, (vnc * tauxDeg) / 100));
    const capped = Math.min(vnc, annuite);
    vnc = round2(vnc - capped);
    if (y === 1) firstAnnuity = capped;
    steps.push({
      label: `Année ${y}`,
      formula: `Dotation (${input.mode === 'lineaire' ? tauxLin.toFixed(1) : tauxDeg.toFixed(1)}%)`,
      value: `${capped.toFixed(2)} DA | VNC : ${vnc.toFixed(2)} DA`,
    });
  }

  return {
    title: `Tableau d’amortissement (${input.mode === 'lineaire' ? 'Linéaire' : 'Dégressif'})`,
    primaryLabel: '1re annuité',
    primaryValue: firstAnnuity,
    summaryMetrics: [
      { label: 'Valeur d’origine', value: vo },
      { label: 'Taux linéaire', value: round2(tauxLin), isCurrency: false, suffix: ' %' },
      { label: 'Durée d’utilité', value: n, isCurrency: false, suffix: ' ans' },
    ],
    steps,
    assumptions: ['Années entières (hors prorata temporis du premier exercice).', 'Coefficient dégressif fiscal : 1,5 (3–4 ans), 2 (5–6 ans), 2,5 (>6 ans).'],
    fiscalYear: 2026,
    legalReference: 'CIDTA art. 174 & SCF',
    sourceUrl: DGI_URL,
  };
}

// 11. Pénalités fiscales de retard (indicatif documenté CPF)
export function calculatePenalites(input: {
  montantPrincipal: number;
  moisRetard: number;
}): CalcOutput {
  const principal = Math.max(0, input.montantPrincipal);
  const mois = Math.max(0, Math.floor(input.moisRetard));
  const majoration = mois === 0 ? 0 : round2(principal * 0.1);
  const extraMonths = Math.max(0, mois - 1);
  const interet = round2(Math.min(principal * 0.25, principal * 0.03 * extraMonths));
  const totalPenalites = round2(majoration + interet);

  return {
    title: 'Estimation indicative des pénalités de retard (CPF)',
    primaryLabel: 'Total pénalités estimées',
    primaryValue: totalPenalites,
    summaryMetrics: [
      { label: 'Majoration initiale (10 %)', value: majoration },
      { label: 'Astreinte mensuelle (3 %/mois, cap 25 %)', value: interet },
      { label: 'Total à régulariser', value: round2(principal + totalPenalites) },
    ],
    steps: [
      { label: 'Majoration de recouvrement (10 %)', formula: mois > 0 ? `${principal} × 10%` : '0', value: `${majoration.toFixed(2)} DA` },
      { label: 'Pénalité mensuelle supplémentaire (3 % × mois sup.)', formula: `${extraMonths} mois`, value: `${interet.toFixed(2)} DA` },
    ],
    assumptions: ['Estimation indicative à valider auprès d’un expert-comptable ou de votre inspection des impôts.', 'Hors majorations pour manœuvres frauduleuses ou remise gracieuse éventuelle.'],
    fiscalYear: 2026,
    legalReference: 'CPF art. 322 et 402 (à valider selon cas)',
    sourceUrl: DGI_URL,
  };
}
