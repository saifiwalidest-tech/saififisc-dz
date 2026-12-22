import type { OfficialSource } from '../types/domain';

export const OFFICIAL_SOURCES: OfficialSource[] = [
  {
    id: 'src-dgi',
    code: 'DGI',
    name: {
      fr: 'Direction Générale des Impôts (DGI)',
      ar: 'المديرية العامة للضرائب',
    },
    url: 'https://www.mfdgi.gov.dz/',
    authorityType: 'DGI',
    description: {
      fr: 'Portail officiel des impôts, formulaires G, communiqués, codes fiscaux et télé-déclarations Jibayatic.',
      ar: 'البوابة الرسمية للضرائب والنماذج الجبائية والبلاغات والتشريع والتصريح الإلكتروني جبايتك.',
    },
    lastChecked: '2026-12-22',
  },
  {
    id: 'src-jibayatic',
    code: 'JIBAYATIC',
    name: {
      fr: 'Portail de télédéclaration Jibayatic',
      ar: 'بوابة التصريح عن بعد جبايتك',
    },
    url: 'https://jibayatic.mfdgi.gov.dz/',
    authorityType: 'DGI',
    description: {
      fr: 'Plateforme officielle de télédéclaration et de télépaiement pour les entreprises relevant des CDI et DGE.',
      ar: 'المنصة الرسمية للتصريح والدفع الإلكتروني للمؤسسات التابعة لمراكز الضرائب ومديرية كبريات المؤسسات.',
    },
    lastChecked: '2026-12-22',
  },
  {
    id: 'src-joradp',
    code: 'JORADP',
    name: {
      fr: 'Journal Officiel (JORADP)',
      ar: 'الجريدة الرسمية للجمهورية الجزائرية',
    },
    url: 'https://www.joradp.dz/',
    authorityType: 'JORADP',
    description: {
      fr: 'Publication officielle des lois de finances, lois de finances complémentaires, décrets et arrêtés.',
      ar: 'النشر الرسمي لقوانين المالية وقوانين المالية التكميلية والمراسيم والقرارات.',
    },
    lastChecked: '2026-12-22',
  },
  {
    id: 'src-mf',
    code: 'MF',
    name: {
      fr: 'Ministère des Finances',
      ar: 'وزارة المالية',
    },
    url: 'https://www.mf.gov.dz/',
    authorityType: 'MF',
    description: {
      fr: 'Documentation budgétaire, notes de cadrage fiscal et textes réglementaires sur le SCF.',
      ar: 'الوثائق الميزانياتية والمذكرات الجبائية والنصوص التنظيمية للنظام المحاسبي المالي SCF.',
    },
    lastChecked: '2026-12-22',
  },
  {
    id: 'src-cnas',
    code: 'CNAS',
    name: {
      fr: 'Caisse Nationale des Assurances Sociales (CNAS)',
      ar: 'الصندوق الوطني للتأمينات الاجتماعية للعمال الأجراء',
    },
    url: 'https://www.cnas.dz/',
    authorityType: 'CNAS',
    description: {
      fr: 'Cotisations sociales des salariés (34,5 %), DAC mensuelles/trimestrielles et DAS annuelle.',
      ar: 'اشتراكات العمال الأجراء (34.5%) والتصريحات الشهرية والفصلية والسنوية DAS.',
    },
    lastChecked: '2026-12-22',
  },
  {
    id: 'src-casnos',
    code: 'CASNOS',
    name: {
      fr: 'CASNOS (Travailleurs Non-Salariés)',
      ar: 'الصندوق الوطني للضمان الاجتماعي لغير الأجراء',
    },
    url: 'https://www.casnos.dz/',
    authorityType: 'CASNOS',
    description: {
      fr: 'Cotisations annuelles des commerçants, artisans, professions libérales, gérants et auto-entrepreneurs.',
      ar: 'الاشتراكات السنوية للتجار والحرفيين والمهن الحرة والمسيرين والمقاولين الذاتيين.',
    },
    lastChecked: '2026-12-22',
  },
  {
    id: 'src-cacobatph',
    code: 'CACOBATPH',
    name: {
      fr: 'CACOBATPH (Secteur BTPH)',
      ar: 'صندوق العطل المدفوعة الأجر والبطالة الناجمة عن سوء الأحوال الجوية',
    },
    url: 'https://www.cacobatph.dz/',
    authorityType: 'CACOBATPH',
    description: {
      fr: 'Obligations sociales spécifiques des entreprises du bâtiment, travaux publics et hydraulique.',
      ar: 'الالتزامات الاجتماعية الخاصة بمؤسسات البناء والأشغال العمومية والري.',
    },
    lastChecked: '2026-12-22',
  },
  {
    id: 'src-anae',
    code: 'ANAE',
    name: {
      fr: 'Agence Nationale de l’Auto-Entrepreneur (ANAE)',
      ar: 'الوكالة الوطنية للمقاول الذاتي',
    },
    url: 'https://www.anae.dz/',
    authorityType: 'ANAE',
    description: {
      fr: 'Immatriculation au statut d’auto-entrepreneur (plafond 5 M DA, IFU 0,5 %, CASNOS forfaitaire).',
      ar: 'التسجيل في نظام المقاول الذاتي (سقف 5 ملايين دج، ضريبة IFU بنسبة 0.5%).',
    },
    lastChecked: '2026-12-22',
  },
];

export interface ParityRow {
  feature: string;
  referenceSite: 'Présent' | 'Partiel' | 'Absent';
  saifiFisc: 'Complet' | 'Amélioré';
  notes: string;
}

export const FEATURE_PARITY_MATRIX: ParityRow[] = [
  { feature: 'Hub fiscal & navigation thématique', referenceSite: 'Présent', saifiFisc: 'Amélioré', notes: 'KPIs dynamiques liés aux données réelles + raccourcis simulateurs.' },
  { feature: 'Fiches impôts (TVA, IBS, IRG, IFU)', referenceSite: 'Présent', saifiFisc: 'Amélioré', notes: '15 fiches complètes (BIC, BNC, timbre, enregistrement, foncier, fortune, RAS, social, régimes).' },
  { feature: 'Catalogue des formulaires DGI', referenceSite: 'Partiel', saifiFisc: 'Amélioré', notes: '13 fiches sur la référence ; 24 formulaires détaillés avec filtres, favoris et erreurs fréquentes.' },
  { feature: 'Calendrier fiscal et social', referenceSite: 'Présent', saifiFisc: 'Amélioré', notes: 'Généré par règles dynamiques, vues année/mois/semaine, checklist, export ICS/CSV/PDF.' },
  { feature: 'Guides pratiques pas-à-pas', referenceSite: 'Partiel', saifiFisc: 'Amélioré', notes: '4 guides sur la référence ; 10 guides interactifs avec check-lists.' },
  { feature: 'Simulateurs fiscaux certifiés', referenceSite: 'Absent', saifiFisc: 'Complet', notes: '11 moteurs de calcul décimaux exacts avec détail mathématique et article de loi.' },
  { feature: 'Bibliothèque comptable SCF', referenceSite: 'Absent', saifiFisc: 'Complet', notes: 'Plan comptable classes 1–7, écritures types et vérificateur Débit = Crédit.' },
  { feature: 'Recherche intelligente bilingue FR/AR', referenceSite: 'Absent', saifiFisc: 'Complet', notes: 'Recherche Ctrl+K multi-entités (code G, compte SCF, article, impôt, guide).' },
  { feature: 'Assistant documentaire RAG local', referenceSite: 'Absent', saifiFisc: 'Complet', notes: 'Recherche ancrée dans la base vérifiée avec citations officielles et mention d’incertitude.' },
  { feature: 'Administration RBAC & file de revue', referenceSite: 'Absent', saifiFisc: 'Complet', notes: 'Rôles Admin/Editor/Reviewer/User, journal d’audit, export/import JSON.' },
  { feature: 'Support FR (LTR) + AR (RTL) & Dark Mode', referenceSite: 'Présent', saifiFisc: 'Amélioré', notes: 'Bascule instantanée sans rechargement avec persistance locale.' },
  { feature: 'Suivi historique des lois & statuts', referenceSite: 'Partiel', saifiFisc: 'Amélioré', notes: 'Comparaison ancienne/nouvelle règle et badges En vigueur / Historique / À vérifier.' },
];

export const EXPERT_REVIEW_ITEMS = [
  {
    id: 'rev-1',
    topic: 'Barème IRG annuel vs mensuel sur revenus fonciers et dividendes',
    reason: 'Vérifier les taux libératoires spécifiques introduits par la dernière loi de finances complémentaire.',
    priority: 'Haute',
  },
  {
    id: 'rev-2',
    topic: 'Extensions ponctuelles des délais G50 / G4 / G12 par communiqués DGI',
    reason: 'Les prorogations annuelles dépendent de communiqués officiels publiés au fil de l’exercice.',
    priority: 'Moyenne',
  },
  {
    id: 'rev-3',
    topic: 'Taux réduits TVA 9 % par sous-secteur (santé, transport, réhabilitation)',
    reason: 'Valider la liste limitative des produits et prestations selon l’article 23 du CTCA modifié.',
    priority: 'Haute',
  },
  {
    id: 'rev-4',
    topic: 'Liens PDF directs des imprimés DGI',
    reason: 'Certains liens de téléchargement DGI changent lors de la refonte annuelle du portail mfdgi.gov.dz.',
    priority: 'Moyenne',
  },
  {
    id: 'rev-5',
    topic: 'Pénalités de retard CPF art. 322 et suivants selon les cas de bonne foi / majorations',
    reason: 'Confirmation requise par un expert-comptable agréé avant usage dans un dossier contentieux.',
    priority: 'Haute',
  },
];
