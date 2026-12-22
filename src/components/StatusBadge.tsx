import React from 'react';
import type { Lang, VerificationStatus } from '../types/domain';

export const StatusBadge: React.FC<{ status: VerificationStatus; lang: Lang }> = ({ status, lang }) => {
  const map = {
    en_vigueur: {
      cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
      fr: 'En vigueur',
      ar: 'ساري المفعول',
    },
    a_verifier: {
      cls: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
      fr: 'À vérifier',
      ar: 'قيد التحقق',
    },
    historique: {
      cls: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
      fr: 'Historique / Abrogé',
      ar: 'تاريخي / ملغى',
    },
    transitoire: {
      cls: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60',
      fr: 'Transitoire',
      ar: 'انتقالي',
    },
  }[status];

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${map.cls}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {map[lang]}
    </span>
  );
};
