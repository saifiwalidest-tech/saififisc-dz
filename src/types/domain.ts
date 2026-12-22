export type Lang = 'fr' | 'ar';
export type Theme = 'light' | 'dark';
export type VerificationStatus = 'en_vigueur' | 'historique' | 'a_verifier' | 'transitoire';
export type UserRole = 'admin' | 'editor' | 'reviewer' | 'user';

export interface Bilingual {
  fr: string;
  ar: string;
}

export interface OfficialSource {
  id: string;
  code: string;
  name: Bilingual;
  url: string;
  authorityType: 'DGI' | 'JORADP' | 'MF' | 'CNAS' | 'CASNOS' | 'CACOBATPH' | 'CNC' | 'ANAE';
  description: Bilingual;
  lastChecked: string;
}

export interface TaxRateItem {
  label: Bilingual;
  rate: string;
  condition?: Bilingual;
}

export interface TaxItem {
  id: string;
  slug: string;
  code: string;
  category: 'direct' | 'indirect' | 'social' | 'local' | 'droits' | 'regime';
  name: Bilingual;
  shortDesc: Bilingual;
  definition: Bilingual;
  taxablePersons: Bilingual;
  taxBase: Bilingual;
  rates: TaxRateItem[];
  exemptions: Bilingual[];
  calculationMethod: Bilingual;
  requiredForms: string[];
  deadlines: Bilingual;
  example: {
    title: Bilingual;
    steps: Bilingual[];
    result: Bilingual;
  };
  legalReference: string;
  articleNumber: string;
  officialSourceUrl: string;
  publishedDate: string;
  effectiveFrom: string;
  effectiveTo?: string;
  fiscalYear: number;
  lastVerified: string;
  status: VerificationStatus;
  exceptions: Bilingual;
}

export interface FiscalFormItem {
  id: string;
  code: string;
  slug: string;
  title: Bilingual;
  category: 'mensuel' | 'annuel' | 'existence' | 'annexes' | 'salaires' | 'ifu' | 'retenue';
  regime: 'reel' | 'simplifie' | 'ifu' | 'tous' | 'special';
  periodicity: Bilingual;
  deadline: Bilingual;
  purpose: Bilingual;
  whoFiles: Bilingual;
  filingMode: 'jibayatic' | 'papier' | 'mixte';
  steps: Bilingual[];
  attachments: Bilingual[];
  commonErrors: Bilingual[];
  penalties: Bilingual;
  example: Bilingual;
  relatedTaxes: string[];
  legalReference: string;
  officialSourceUrl: string;
  status: VerificationStatus;
  fiscalYear: number;
  lastVerified: string;
}

export interface FiscalDeadlineRule {
  id: string;
  code: string;
  title: Bilingual;
  category: 'fiscal' | 'social' | 'parafiscal';
  frequency: 'mensuelle' | 'trimestrielle' | 'annuelle';
  dayOfMonth: number;
  months: number[]; // 1..12
  regimes: Array<'reel' | 'simplifie' | 'ifu' | 'auto_entrepreneur' | 'tous'>;
  entityTypes: Array<'societe' | 'ei' | 'liberal' | 'btph' | 'auto_entrepreneur' | 'tous'>;
  formCode?: string;
  legalReference: string;
  sourceUrl: string;
  extensionNote?: Bilingual;
  description: Bilingual;
  effectiveFrom: string;
}

export interface ScfAccount {
  number: string;
  classNum: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  label: Bilingual;
  normalBalance: 'debit' | 'credit' | 'mixte';
  functioning: Bilingual;
}

export interface JournalEntryLine {
  account: string;
  label: Bilingual;
  debit: number;
  credit: number;
}

export interface AccountingExample {
  id: string;
  code: string;
  title: Bilingual;
  category: Bilingual;
  description: Bilingual;
  lines: JournalEntryLine[];
  legalNote: Bilingual;
}

export interface GuideStep {
  title: Bilingual;
  detail: Bilingual;
  tip?: Bilingual;
}

export interface PracticalGuide {
  id: string;
  slug: string;
  title: Bilingual;
  category: Bilingual;
  durationMin: number;
  summary: Bilingual;
  steps: GuideStep[];
  relatedForms: string[];
  relatedTaxes: string[];
  status: VerificationStatus;
  lastVerified: string;
}

export interface LegalUpdate {
  id: string;
  title: Bilingual;
  category: 'loi_finances' | 'communique_dgi' | 'taux' | 'delai' | 'formulaire';
  publishedAt: string;
  effectiveFrom: string;
  fiscalYear: number;
  status: VerificationStatus;
  summary: Bilingual;
  oldRule?: Bilingual;
  newRule?: Bilingual;
  impactedForms: string[];
  impactedTaxes: string[];
  sourceName: string;
  sourceUrl: string;
}

export interface ReviewQueueItem {
  id: string;
  entityType: 'tax' | 'form' | 'update' | 'deadline';
  entityTitle: string;
  summary: string;
  submittedBy: UserRole;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: UserRole;
  reviewedAt?: string;
}

export interface AuditLogItem {
  id: string;
  actorRole: UserRole;
  action: string;
  target: string;
  timestamp: string;
  detail: string;
}

export interface RouteState {
  path: string;
  param?: string;
}
