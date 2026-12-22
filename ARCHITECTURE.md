# Architecture technique — SaifiFisc DZ

## Principes

Architecture modulaire séparant strictement :
1. **Couche Présentation** (`src/pages/`, `src/components/`) — composants React + Tailwind CSS v4, responsive mobile-first, RTL/LTR.
2. **Moteurs Métier & Calculs** (`src/engines/`) — fonctions pures TypeScript testables sans UI (`fiscalCalculators.ts`, `calendarEngine.ts`, `searchEngine.ts`, `ragAssistant.ts`).
3. **Base de Connaissances** (`src/data/`) — données structurées versionnées (bilingues FR/AR) : impôts, formulaires, échéances, SCF, guides, mises à jour, sources.
4. **État & Persistance** (`src/context/AppContext.tsx`) — état client persisté dans `localStorage` (langue, thème, favoris, checklist, rappels, file de revue RBAC, journal d’audit).
5. **Schéma Backend PostgreSQL** (`database/schema.sql`) — 23 tables relationnelles prêtes pour déploiement PostgreSQL / Supabase avec Row Level Security (RLS), versioning `effective_from`/`effective_to`, file de revue et audit log.

## Choix technologiques

- **Vite 6 + React 19 + TypeScript 5** : build statique rapide, compatible GitHub Pages (`base: './'`, routage hash).
- **Tailwind CSS v4** : design system Emerald & Deep Navy, support Dark/Light natif et RTL logique (`ps-`, `pe-`, `start-`, `end-`).
- **Vitest** : tests unitaires automatisés sur les moteurs de calcul, calendrier, recherche et RAG.

## Sécurité

- Aucune clé API ni secret stocké côté client.
- L’assistant RAG fonctionne 100 % localement sans transmettre de données clients vers un service tiers.
- Protection XSS via le rendu échappé React (aucun `dangerouslySetInnerHTML`).
- Workflow d’administration RBAC avec file de revue avant publication.
