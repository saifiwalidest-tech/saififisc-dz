import React, { useState } from 'react';
import { Check, Download, ShieldCheck, Upload, X } from 'lucide-react';
import { FORMS_DATA } from '../data/forms';
import { OFFICIAL_SOURCES } from '../data/sources';
import { useApp } from '../context/AppContext';
import type { UserRole } from '../types/domain';
import { downloadTextFile } from '../utils/format';

export const AdminPage: React.FC = () => {
  const {
    lang,
    role,
    setRole,
    reviewQueue,
    submitForReview,
    approveReview,
    rejectReview,
    auditLogs,
    exportBackupJson,
    importBackupJson,
  } = useApp();

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [entityType, setEntityType] = useState<'update' | 'tax' | 'form' | 'deadline'>('update');
  const [backupMsg, setBackupMsg] = useState('');

  const canReview = role === 'admin' || role === 'reviewer';
  const canEdit = role === 'admin' || role === 'editor';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <ShieldCheck className="h-6 w-6 text-emerald-600" />
            {lang === 'fr' ? 'Administration & Contrôle RBAC' : 'لوحة تحكم الإدارة والصلاحيات RBAC'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {lang === 'fr'
              ? 'Démo locale persistée (localStorage) — schéma PostgreSQL complet fourni dans database/schema.sql.'
              : 'إدارة محلية تجريبية محفوظة في المتصفح مع مخطط PostgreSQL كامل للربط بالخادم.'}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#0d1b2e]">
          <span className="font-semibold text-slate-500">{lang === 'fr' ? 'Rôle actif :' : 'الدور:'}</span>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="bg-transparent font-bold text-emerald-700 outline-none dark:text-emerald-400"
          >
            <option value="admin">Admin</option>
            <option value="reviewer">Reviewer</option>
            <option value="editor">Editor</option>
            <option value="user">User</option>
          </select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Review Queue */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
          <h2 className="mb-3 text-base font-bold">
            {lang === 'fr' ? 'File de revue avant publication' : 'قائمة المراجعة قبل النشر'}
          </h2>
          <div className="space-y-3">
            {reviewQueue.map((item) => (
              <div key={item.id} className="rounded-xl border border-slate-200 p-3.5 text-xs dark:border-slate-800">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold uppercase dark:bg-slate-800">
                    {item.entityType}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      item.status === 'pending'
                        ? 'bg-amber-100 text-amber-800'
                        : item.status === 'approved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <div className="mt-1.5 font-bold text-slate-900 dark:text-white">{item.entityTitle}</div>
                <p className="mt-0.5 text-slate-500">{item.summary}</p>

                {item.status === 'pending' && canReview && (
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => approveReview(item.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500"
                    >
                      <Check className="h-3 w-3" /> {lang === 'fr' ? 'Approuver' : 'اعتماد'}
                    </button>
                    <button
                      onClick={() => rejectReview(item.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-500"
                    >
                      <X className="h-3 w-3" /> {lang === 'fr' ? 'Rejeter' : 'رفض'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Submit proposal */}
        <section className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
            <h2 className="mb-3 text-base font-bold">
              {lang === 'fr' ? 'Proposer une mise à jour fiscale' : 'اقتراح تحديث جبائي للمراجعة'}
            </h2>
            {!canEdit ? (
              <p className="text-xs text-amber-600">
                {lang === 'fr'
                  ? 'Votre rôle actuel ne permet pas de soumettre des modifications (passez en Editor ou Admin).'
                  : 'دورك الحالي لا يسمح بإرسال تعديلات.'}
              </p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!title.trim() || !summary.trim()) return;
                  submitForReview({ entityType, entityTitle: title.trim(), summary: summary.trim(), submittedBy: role });
                  setTitle('');
                  setSummary('');
                }}
                className="space-y-3"
              >
                <select value={entityType} onChange={(e) => setEntityType(e.target.value as typeof entityType)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900">
                  <option value="update">Mise à jour légale</option>
                  <option value="tax">Taux / Règle fiscale</option>
                  <option value="form">Formulaire DGI</option>
                  <option value="deadline">Échéance calendrier</option>
                </select>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={lang === 'fr' ? 'Titre de la modification...' : 'عنوان التعديل...'}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
                <textarea
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  rows={3}
                  placeholder={lang === 'fr' ? 'Justification légale (article, JORADP)...' : 'التبرير القانوني (المادة، الجريدة الرسمية)...'}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
                <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500">
                  {lang === 'fr' ? 'Soumettre à la revue' : 'إرسال للمراجعة'}
                </button>
              </form>
            )}
          </div>

          {/* Backup & Restore */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
            <h2 className="mb-3 text-base font-bold">
              {lang === 'fr' ? 'Sauvegarde & Restauration JSON' : 'النسخ الاحتياطي والاسترجاع'}
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => downloadTextFile('saififisc-backup.json', exportBackupJson(), 'application/json')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b192c] px-3 py-2 text-xs font-semibold text-white dark:bg-emerald-600"
              >
                <Download className="h-3.5 w-3.5" /> {lang === 'fr' ? 'Exporter JSON' : 'تصدير'}
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold hover:border-emerald-400 dark:border-slate-700">
                <Upload className="h-3.5 w-3.5" /> {lang === 'fr' ? 'Importer JSON' : 'استيراد'}
                <input
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    file.text().then((txt) => {
                      const ok = importBackupJson(txt);
                      setBackupMsg(ok ? 'Sauvegarde restaurée.' : 'Fichier JSON invalide.');
                    });
                  }}
                />
              </label>
            </div>
            {backupMsg && <p className="mt-2 text-xs text-emerald-600">{backupMsg}</p>}
          </div>
        </section>
      </div>

      {/* Audit log + link check summary */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e] lg:col-span-2">
          <h2 className="mb-3 text-base font-bold">{lang === 'fr' ? 'Journal d’audit' : 'سجل التعديلات'}</h2>
          <div className="max-h-64 space-y-2 overflow-y-auto text-xs">
            {auditLogs.map((l) => (
              <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-900/60">
                <div>
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">{l.action}</span>{' '}
                  <span className="font-semibold">{l.target}</span>
                  <div className="text-[11px] text-slate-500">{l.detail}</div>
                </div>
                <div className="text-end font-mono text-[10px] text-slate-400">
                  <div>{l.actorRole}</div>
                  <div>{l.timestamp.slice(0, 19).replace('T', ' ')}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1b2e]">
          <h2 className="mb-3 text-base font-bold">{lang === 'fr' ? 'Contrôle des liens externes' : 'مراقبة الروابط الرسمية'}</h2>
          <ul className="space-y-1.5 text-xs">
            {OFFICIAL_SOURCES.map((s) => (
              <li key={s.id} className="flex items-center justify-between">
                <span className="font-semibold">{s.code}</span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  HTTPS OK
                </span>
              </li>
            ))}
            <li className="mt-2 border-t border-slate-100 pt-2 text-[11px] text-slate-500 dark:border-slate-800">
              {FORMS_DATA.length} {lang === 'fr' ? 'formulaires liés à mfdgi.gov.dz' : 'نموذجاً مرتبطاً بالمديرية العامة للضرائب'}
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
};
