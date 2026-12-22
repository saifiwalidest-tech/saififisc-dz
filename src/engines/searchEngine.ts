import { DEADLINE_RULES } from '../data/deadlines';
import { FORMS_DATA } from '../data/forms';
import { GUIDES_DATA } from '../data/guides';
import { SCF_ACCOUNTS } from '../data/scf';
import { TAXES_DATA } from '../data/taxes';
import { LEGAL_UPDATES } from '../data/updates';
import type { Lang } from '../types/domain';

export type SearchResultType = 'tax' | 'form' | 'guide' | 'account' | 'deadline' | 'update';

export interface SearchHit {
  id: string;
  type: SearchResultType;
  code: string;
  title: string;
  subtitle: string;
  route: string;
  score: number;
}

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

export function globalSearch(query: string, lang: Lang, typeFilter: SearchResultType | 'all' = 'all'): SearchHit[] {
  const q = normalize(query);
  if (!q) return [];

  const tokens = q.split(/\s+/).filter(Boolean);
  const hits: SearchHit[] = [];

  const scoreText = (primary: string, secondary: string) => {
    const p = normalize(primary);
    const s = normalize(secondary);
    let score = 0;
    if (p === q) score += 100;
    else if (p.startsWith(q)) score += 60;
    else if (p.includes(q)) score += 40;
    if (s.includes(q)) score += 20;
    for (const t of tokens) {
      if (p.includes(t)) score += 12;
      if (s.includes(t)) score += 6;
    }
    return score;
  };

  if (typeFilter === 'all' || typeFilter === 'form') {
    for (const f of FORMS_DATA) {
      const score = scoreText(
        `${f.code} ${f.title.fr} ${f.title.ar}`,
        `${f.purpose.fr} ${f.purpose.ar} ${f.legalReference} ${f.relatedTaxes.join(' ')}`,
      );
      if (score > 0) {
        hits.push({
          id: f.id,
          type: 'form',
          code: f.code,
          title: f.title[lang],
          subtitle: f.deadline[lang],
          route: `/formulaires/${f.slug}`,
          score: score + 5,
        });
      }
    }
  }

  if (typeFilter === 'all' || typeFilter === 'tax') {
    for (const t of TAXES_DATA) {
      const score = scoreText(
        `${t.code} ${t.name.fr} ${t.name.ar}`,
        `${t.shortDesc.fr} ${t.shortDesc.ar} ${t.articleNumber} ${t.legalReference} ${t.requiredForms.join(' ')}`,
      );
      if (score > 0) {
        hits.push({
          id: t.id,
          type: 'tax',
          code: t.code,
          title: t.name[lang],
          subtitle: `${t.legalReference} · ${t.articleNumber}`,
          route: `/impots/${t.slug}`,
          score,
        });
      }
    }
  }

  if (typeFilter === 'all' || typeFilter === 'guide') {
    for (const g of GUIDES_DATA) {
      const score = scoreText(
        `${g.title.fr} ${g.title.ar}`,
        `${g.summary.fr} ${g.summary.ar} ${g.relatedForms.join(' ')} ${g.relatedTaxes.join(' ')}`,
      );
      if (score > 0) {
        hits.push({
          id: g.id,
          type: 'guide',
          code: 'GUIDE',
          title: g.title[lang],
          subtitle: g.category[lang],
          route: `/guides/${g.slug}`,
          score,
        });
      }
    }
  }

  if (typeFilter === 'all' || typeFilter === 'account') {
    for (const a of SCF_ACCOUNTS) {
      const score = scoreText(`${a.number} ${a.label.fr} ${a.label.ar}`, `${a.functioning.fr} ${a.functioning.ar}`);
      if (score > 0) {
        hits.push({
          id: `acc-${a.number}`,
          type: 'account',
          code: `SCF ${a.number}`,
          title: a.label[lang],
          subtitle: a.functioning[lang],
          route: '/scf',
          score,
        });
      }
    }
  }

  if (typeFilter === 'all' || typeFilter === 'deadline') {
    for (const d of DEADLINE_RULES) {
      const score = scoreText(
        `${d.code} ${d.formCode || ''} ${d.title.fr} ${d.title.ar}`,
        `${d.description.fr} ${d.description.ar} ${d.legalReference}`,
      );
      if (score > 0) {
        hits.push({
          id: d.id,
          type: 'deadline',
          code: d.frequency.toUpperCase(),
          title: d.title[lang],
          subtitle: d.legalReference,
          route: '/calendrier',
          score,
        });
      }
    }
  }

  if (typeFilter === 'all' || typeFilter === 'update') {
    for (const u of LEGAL_UPDATES) {
      const score = scoreText(
        `${u.title.fr} ${u.title.ar}`,
        `${u.summary.fr} ${u.summary.ar} ${u.impactedForms.join(' ')} ${u.impactedTaxes.join(' ')}`,
      );
      if (score > 0) {
        hits.push({
          id: u.id,
          type: 'update',
          code: String(u.fiscalYear),
          title: u.title[lang],
          subtitle: `${u.sourceName} · ${u.publishedAt}`,
          route: '/mises-a-jour',
          score,
        });
      }
    }
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, 24);
}
