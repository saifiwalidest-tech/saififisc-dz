import { describe, expect, it } from 'vitest';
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
} from '../src/engines/fiscalCalculators';
import { buildIcsContent, generateDeadlinesForYear } from '../src/engines/calendarEngine';
import { globalSearch } from '../src/engines/searchEngine';
import { answerFiscalQuestion } from '../src/engines/ragAssistant';

describe('Fiscal calculation engines (Algeria 2026)', () => {
  it('calculates TVA net à payer and précompte correctly', () => {
    const res1 = calculateTva({ caHt: 500000, rate: 19, tvaDeductible: 38000, precompteAnterieur: 0 });
    expect(res1.primaryValue).toBe(57000);
    const res2 = calculateTva({ caHt: 100000, rate: 19, tvaDeductible: 30000, precompteAnterieur: 0 });
    expect(res2.primaryLabel).toContain('Précompte');
    expect(res2.primaryValue).toBe(11000);
  });

  it('converts HT <-> TTC accurately at 19 % and 9 %', () => {
    expect(calculateHtTtc({ amount: 100000, mode: 'ht_to_ttc', rate: 19 }).primaryValue).toBe(119000);
    expect(calculateHtTtc({ amount: 119000, mode: 'ttc_to_ht', rate: 19 }).primaryValue).toBe(100000);
    expect(calculateHtTtc({ amount: 10000, mode: 'ht_to_ttc', rate: 9 }).primaryValue).toBe(10900);
  });

  it('calculates IBS sector rates and 10 000 DA minimum', () => {
    expect(calculateIbs({ beneficeFiscal: 4000000, sector: 'commerce_services', acomptesVerses: 500000 }).primaryValue).toBe(1040000);
    expect(calculateIbs({ beneficeFiscal: 1000000, sector: 'production', acomptesVerses: 0 }).primaryValue).toBe(190000);
    expect(calculateIbs({ beneficeFiscal: 1000000, sector: 'btph_tourisme', acomptesVerses: 0 }).primaryValue).toBe(230000);
    expect(calculateIbs({ beneficeFiscal: 0, sector: 'commerce_services', acomptesVerses: 0 }).primaryValue).toBe(10000);
  });

  it('calculates IRG salaires per CIDTA art. 104 including exemption and lissage', () => {
    expect(calculateIrgSalaires({ salaireImposable: 30000 }).primaryValue).toBe(0);
    expect(calculateIrgSalaires({ salaireImposable: 25000 }).primaryValue).toBe(0);
    // 60,000 DA: 0-20k=0, 20-40k=4600, 40-60k=5400 => brut=10000, abattement capped at 1500 => net=8500
    expect(calculateIrgSalaires({ salaireImposable: 60000 }).primaryValue).toBe(8500);
    // Lissage zone 30,001 - 35,000 should be positive and lower than standard > 35,000
    const liss = calculateIrgSalaires({ salaireImposable: 32000 }).primaryValue;
    const above = calculateIrgSalaires({ salaireImposable: 36000 }).primaryValue;
    expect(liss).toBeGreaterThan(0);
    expect(liss).toBeLessThan(above);
  });

  it('calculates IRG annuel, IFU and auto-entrepreneur minimum', () => {
    expect(calculateIrgAnnuel({ revenuAnnuel: 240000 }).primaryValue).toBe(0);
    expect(calculateIfu({ chiffreAffaires: 3200000, activity: 'marchandises' }).primaryValue).toBe(160000);
    expect(calculateIfu({ chiffreAffaires: 1000000, activity: 'auto_entrepreneur' }).primaryValue).toBe(10000);
    expect(calculateIfu({ chiffreAffaires: 3000000, activity: 'auto_entrepreneur' }).primaryValue).toBe(15000);
  });

  it('calculates acomptes, social contributions, brut/net, amortissement and penalites', () => {
    expect(calculateAcomptesIbs({ ibsAnneePrecedente: 1000000 }).primaryValue).toBe(300000);
    expect(calculateSocial({ regime: 'cnas', baseAmount: 50000 }).primaryValue).toBe(17250);
    expect(calculateSocial({ regime: 'casnos', baseAmount: 100000 }).primaryValue).toBe(43200);
    expect(calculateSocial({ regime: 'casnos_ae', baseAmount: 0 }).primaryValue).toBe(24000);
    expect(calculateSalaireBrutNet({ salaireBrut: 60000 }).primaryValue).toBeGreaterThan(40000);
    expect(calculateAmortissement({ valeurOrigine: 500000, dureeAns: 5, mode: 'lineaire' }).primaryValue).toBe(100000);
    expect(calculatePenalites({ montantPrincipal: 100000, moisRetard: 2 }).primaryValue).toBe(13000);
  });
});

describe('Calendar, Search & RAG engines', () => {
  it('generates fiscal & social calendar occurrences and valid ICS', () => {
    const occs = generateDeadlinesForYear(2026);
    expect(occs.length).toBeGreaterThan(40);
    const ics = buildIcsContent(occs.slice(0, 3), 'fr');
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('BEGIN:VEVENT');
  });

  it('returns cross-entity search hits for G50 and SCF 4457', () => {
    const g50Hits = globalSearch('G50', 'fr');
    const types = new Set(g50Hits.map((h) => h.type));
    expect(types.has('form')).toBe(true);
    expect(types.has('guide')).toBe(true);
    const scfHits = globalSearch('4457', 'fr');
    expect(scfHits.some((h) => h.type === 'account' && h.code === 'SCF 4457')).toBe(true);
  });

  it('answers G50 and IBS questions with official citations', () => {
    const r1 = answerFiscalQuestion('Comment remplir la déclaration G50 ?', 'fr');
    expect(r1.confidence).toBe('high');
    expect(r1.citations.length).toBeGreaterThan(0);

    const r2 = answerFiscalQuestion('ما الفرق بين النظام الحقيقي ونظام IFU؟', 'ar');
    expect(r2.confidence).toBe('high');
    expect(r2.answer).toContain('IFU');
  });
});
