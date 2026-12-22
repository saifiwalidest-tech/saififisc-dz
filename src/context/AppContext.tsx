import React, { createContext, useContext, useEffect, useState } from 'react';
import { LEGAL_UPDATES } from '../data/updates';
import type {
  AuditLogItem,
  Lang,
  LegalUpdate,
  ReviewQueueItem,
  Theme,
  UserRole,
} from '../types/domain';

interface CustomReminder {
  id: string;
  dateIso: string;
  title: string;
  done: boolean;
}

interface AppContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  theme: Theme;
  toggleTheme: () => void;
  route: string;
  navigate: (path: string) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  bookmarks: string[];
  toggleBookmark: (key: string) => void;
  completedDeadlines: string[];
  toggleDeadlineDone: (id: string) => void;
  reminders: CustomReminder[];
  addReminder: (dateIso: string, title: string) => void;
  toggleReminder: (id: string) => void;
  deleteReminder: (id: string) => void;
  role: UserRole;
  setRole: (role: UserRole) => void;
  updates: LegalUpdate[];
  reviewQueue: ReviewQueueItem[];
  submitForReview: (item: Omit<ReviewQueueItem, 'id' | 'submittedAt' | 'status'>) => void;
  approveReview: (id: string) => void;
  rejectReview: (id: string) => void;
  auditLogs: AuditLogItem[];
  exportBackupJson: () => string;
  importBackupJson: (json: string) => boolean;
}

const STORAGE_KEY = 'saififisc_dz_state_v1';

const DEFAULT_QUEUE: ReviewQueueItem[] = [
  {
    id: 'rq-1',
    entityType: 'update',
    entityTitle: 'Taux réduit TVA 9 % — prestations santé & formation',
    summary: 'Proposition de mise à jour des exemples sectoriels CTCA art. 23 après relecture LF 2026.',
    submittedBy: 'editor',
    submittedAt: '2026-12-20T10:15:00Z',
    status: 'pending',
  },
  {
    id: 'rq-2',
    entityType: 'deadline',
    entityTitle: 'Rappel prorogation éventuelle G4 / G11',
    summary: 'Ajout d’une note conditionnelle sur le calendrier annuel en attente du communiqué DGI.',
    submittedBy: 'editor',
    submittedAt: '2026-12-21T14:30:00Z',
    status: 'pending',
  },
];

const DEFAULT_LOGS: AuditLogItem[] = [
  {
    id: 'log-1',
    actorRole: 'admin',
    action: 'INIT_KNOWLEDGE_BASE',
    target: 'SaifiFisc DZ v1.0',
    timestamp: '2026-12-22T09:00:00Z',
    detail: 'Chargement initial de 15 fiches impôts, 24 formulaires DGI, 18 règles calendrier, 41 comptes SCF.',
  },
];

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>('fr');
  const [theme, setTheme] = useState<Theme>('light');
  const [route, setRoute] = useState<string>(() => {
    const hash = window.location.hash.replace(/^#/, '');
    return hash || '/';
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [bookmarks, setBookmarks] = useState<string[]>(['form:G50', 'form:G4', 'form:G12']);
  const [completedDeadlines, setCompletedDeadlines] = useState<string[]>([]);
  const [reminders, setReminders] = useState<CustomReminder[]>([]);
  const [role, setRole] = useState<UserRole>('admin');
  const [updates, setUpdates] = useState<LegalUpdate[]>(LEGAL_UPDATES);
  const [reviewQueue, setReviewQueue] = useState<ReviewQueueItem[]>(DEFAULT_QUEUE);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(DEFAULT_LOGS);

  // Hydrate persisted state
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.lang === 'fr' || parsed.lang === 'ar') setLangState(parsed.lang);
        if (parsed.theme === 'light' || parsed.theme === 'dark') setTheme(parsed.theme);
        if (Array.isArray(parsed.bookmarks)) setBookmarks(parsed.bookmarks);
        if (Array.isArray(parsed.completedDeadlines)) setCompletedDeadlines(parsed.completedDeadlines);
        if (Array.isArray(parsed.reminders)) setReminders(parsed.reminders);
        if (Array.isArray(parsed.reviewQueue)) setReviewQueue(parsed.reviewQueue);
        if (Array.isArray(parsed.auditLogs)) setAuditLogs(parsed.auditLogs);
      }
    } catch {
      // ignore corrupted storage
    }
  }, []);

  // Persist state
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ lang, theme, bookmarks, completedDeadlines, reminders, reviewQueue, auditLogs }),
      );
    } catch {
      // ignore quota errors
    }
  }, [lang, theme, bookmarks, completedDeadlines, reminders, reviewQueue, auditLogs]);

  // Apply lang/dir and theme to <html>
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Hash navigation listener
  useEffect(() => {
    const onHash = () => {
      const hash = window.location.hash.replace(/^#/, '');
      setRoute(hash || '/');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Ctrl+K / Cmd+K global search shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const navigate = (path: string) => {
    const target = path.startsWith('/') ? path : `/${path}`;
    window.location.hash = target;
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const logAction = (action: string, target: string, detail: string) => {
    setAuditLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        actorRole: role,
        action,
        target,
        timestamp: new Date().toISOString(),
        detail,
      },
      ...prev,
    ]);
  };

  const setLang = (l: Lang) => setLangState(l);
  const toggleLang = () => setLangState((prev) => (prev === 'fr' ? 'ar' : 'fr'));
  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const toggleBookmark = (key: string) => {
    setBookmarks((prev) => (prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]));
  };

  const toggleDeadlineDone = (id: string) => {
    setCompletedDeadlines((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const addReminder = (dateIso: string, title: string) => {
    setReminders((prev) => [...prev, { id: `rem-${Date.now()}`, dateIso, title, done: false }]);
    logAction('ADD_REMINDER', dateIso, title);
  };

  const toggleReminder = (id: string) => {
    setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, done: !r.done } : r)));
  };

  const deleteReminder = (id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
  };

  const submitForReview = (item: Omit<ReviewQueueItem, 'id' | 'submittedAt' | 'status'>) => {
    const entry: ReviewQueueItem = {
      ...item,
      id: `rq-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      status: 'pending',
    };
    setReviewQueue((prev) => [entry, ...prev]);
    logAction('SUBMIT_REVIEW', item.entityTitle, item.summary);
  };

  const approveReview = (id: string) => {
    if (role !== 'admin' && role !== 'reviewer') return;
    const item = reviewQueue.find((r) => r.id === id);
    if (!item) return;
    setReviewQueue((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: 'approved', reviewedBy: role, reviewedAt: new Date().toISOString() } : r,
      ),
    );
    if (item.entityType === 'update') {
      const today = new Date().toISOString().slice(0, 10);
      setUpdates((prev) => [
        {
          id: `upd-${Date.now()}`,
          title: { fr: item.entityTitle, ar: item.entityTitle },
          category: 'communique_dgi',
          publishedAt: today,
          effectiveFrom: today,
          fiscalYear: new Date().getFullYear(),
          status: 'en_vigueur',
          summary: { fr: item.summary, ar: item.summary },
          impactedForms: [],
          impactedTaxes: [],
          sourceName: `Validé (${role})`,
          sourceUrl: 'https://www.mfdgi.gov.dz/',
        },
        ...prev,
      ]);
    }
    logAction('APPROVE_REVIEW', item.entityTitle, `Approuvé par ${role}`);
  };

  const rejectReview = (id: string) => {
    if (role !== 'admin' && role !== 'reviewer') return;
    const item = reviewQueue.find((r) => r.id === id);
    if (!item) return;
    setReviewQueue((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: 'rejected', reviewedBy: role, reviewedAt: new Date().toISOString() } : r,
      ),
    );
    logAction('REJECT_REVIEW', item.entityTitle, `Rejeté par ${role}`);
  };

  const exportBackupJson = () =>
    JSON.stringify({ exportedAt: new Date().toISOString(), bookmarks, completedDeadlines, reminders, reviewQueue, auditLogs }, null, 2);

  const importBackupJson = (json: string) => {
    try {
      const data = JSON.parse(json);
      if (Array.isArray(data.bookmarks)) setBookmarks(data.bookmarks);
      if (Array.isArray(data.completedDeadlines)) setCompletedDeadlines(data.completedDeadlines);
      if (Array.isArray(data.reminders)) setReminders(data.reminders);
      if (Array.isArray(data.reviewQueue)) setReviewQueue(data.reviewQueue);
      logAction('IMPORT_BACKUP', 'JSON', 'Sauvegarde restaurée avec succès');
      return true;
    } catch {
      return false;
    }
  };

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        theme,
        toggleTheme,
        route,
        navigate,
        searchOpen,
        setSearchOpen,
        bookmarks,
        toggleBookmark,
        completedDeadlines,
        toggleDeadlineDone,
        reminders,
        addReminder,
        toggleReminder,
        deleteReminder,
        role,
        setRole,
        updates,
        reviewQueue,
        submitForReview,
        approveReview,
        rejectReview,
        auditLogs,
        exportBackupJson,
        importBackupJson,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
