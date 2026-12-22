import { DEADLINE_RULES } from '../data/deadlines';
import type { FiscalDeadlineRule, Lang } from '../types/domain';

export interface DeadlineOccurrence {
  id: string;
  rule: FiscalDeadlineRule;
  dateIso: string; // YYYY-MM-DD
  year: number;
  month: number; // 1..12
  day: number;
}

export function generateDeadlinesForYear(
  year: number,
  filters?: {
    category?: 'all' | 'fiscal' | 'social' | 'parafiscal';
    regime?: string;
    entityType?: string;
  },
): DeadlineOccurrence[] {
  const results: DeadlineOccurrence[] = [];
  for (const rule of DEADLINE_RULES) {
    if (filters?.category && filters.category !== 'all' && rule.category !== filters.category) continue;
    if (filters?.regime && filters.regime !== 'all' && !rule.regimes.includes('tous') && !rule.regimes.includes(filters.regime as never)) continue;
    if (filters?.entityType && filters.entityType !== 'all' && !rule.entityTypes.includes('tous') && !rule.entityTypes.includes(filters.entityType as never)) continue;

    for (const month of rule.months) {
      const daysInMonth = new Date(year, month, 0).getDate();
      const day = Math.min(rule.dayOfMonth, daysInMonth);
      const mm = String(month).padStart(2, '0');
      const dd = String(day).padStart(2, '0');
      results.push({
        id: `${rule.id}-${year}-${mm}-${dd}`,
        rule,
        dateIso: `${year}-${mm}-${dd}`,
        year,
        month,
        day,
      });
    }
  }
  return results.sort((a, b) => a.dateIso.localeCompare(b.dateIso));
}

export function getUpcomingDeadlines(limit = 6, fromDate = new Date()): DeadlineOccurrence[] {
  const iso = fromDate.toISOString().slice(0, 10);
  const y = fromDate.getFullYear();
  const list = [...generateDeadlinesForYear(y), ...generateDeadlinesForYear(y + 1)];
  return list.filter((d) => d.dateIso >= iso).slice(0, limit);
}

export function buildIcsContent(occurrences: DeadlineOccurrence[], lang: Lang): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//saifistudio//SaifiFisc DZ//FR',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:SaifiFisc DZ — Calendrier Fiscal & Social',
  ];
  for (const occ of occurrences) {
    const dt = occ.dateIso.replace(/-/g, '');
    const summary = occ.rule.title[lang].replace(/[,;]/g, ' ');
    const desc = `${occ.rule.description[lang]} (${occ.rule.legalReference})`.replace(/\n/g, ' ');
    lines.push(
      'BEGIN:VEVENT',
      `UID:${occ.id}@saififisc.dz`,
      `DTSTART;VALUE=DATE:${dt}`,
      `DTEND;VALUE=DATE:${dt}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${desc}`,
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
