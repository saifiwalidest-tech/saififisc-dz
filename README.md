# SaifiFisc DZ — Plateforme algérienne de comptabilité SCF et de fiscalité

© 2026 **saifistudio** (`saifiwalidest@gmail.com`).  
Réimplémentation fonctionnelle indépendante (*clean-room*) inspirée de l’organisation documentaire de `yuba-soft.com/fr/fiscalite-algerienne/`, enrichie de simulateurs certifiés, d’une bibliothèque SCF, d’une recherche bilingue intelligente, d’un assistant RAG local et d’une console d’administration RBAC.

## Fonctionnalités principales

- **Tableau de bord dynamique** : indicateurs liés aux données réelles, échéances à venir, accès rapides aux simulateurs et sources officielles.
- **Bibliothèque fiscale (15 fiches)** : TVA, IBS, IRG, IFU, BIC, BNC, Droits d’enregistrement, Droits de timbre, Taxe foncière, Impôt sur la fortune, Retenues à la source, Cotisations sociales (CNAS/CASNOS/CACOBATPH), Auto-entrepreneurs, Entreprises, Professions libérales.
- **Formulaires DGI (24 fiches)** : G1, G2, G3, G3 bis, G4, G5, G8, G9, G11, G12, G12 bis, G13, G15, G17, G17 bis, G17 ter, G23, G29, G31, G37, G38, G50, G50 ter, G51 — filtres, favoris, étapes de remplissage, pièces jointes, erreurs fréquentes et impression PDF.
- **Calendrier fiscal & social dynamique** : généré par règles légales (`src/data/deadlines.ts`), vues année/mois/prochains, filtres par régime/entité, checklist, rappels personnels, export **ICS**, **CSV/Excel** et **PDF**.
- **11 Simulateurs fiscaux et sociaux** : TVA, HT/TTC, IBS, IRG salaires (art. 104 CIDTA avec exonération ≤ 30 000 DA et lissage 30 001–35 000 DA), IRG annuel, IFU & auto-entrepreneur (0,5 %), acomptes IBS, cotisations CNAS/CASNOS/CACOBATPH, salaire brut/net, amortissements (linéaire/dégressif), pénalités fiscales (indicatif).
- **Comptabilité SCF** : plan comptable classes 1–7, recherche par numéro/intitulé, écritures comptables types et vérificateur interactif Débit = Crédit.
- **10 Guides pratiques** : checklists interactives pour G50, liasse fiscale, G4, IFU, G29, salaires, création d’entreprise, obligations SCF, transition de régime et clôture.
- **Mises à jour juridiques** : comparaison ancienne/nouvelle règle et badges de statut (`En vigueur`, `À vérifier`, `Historique`).
- **Assistant IA (RAG local)** : réponses bilingues FR/AR ancrées dans la base de connaissances avec citations officielles et mention d’incertitude.
- **Recherche globale (`Ctrl+K`)** : multi-entités FR/AR (formulaires, impôts, comptes SCF, guides, échéances, mises à jour).
- **Administration RBAC** : file de revue avant publication, rôles Admin/Reviewer/Editor/User, journal d’audit, export/import JSON.
- **Bilingue FR (LTR) / AR (RTL) & Dark/Light Mode**.

## Installation et commandes

```bash
npm install
npm run dev         # Serveur de développement
npm test            # Tests unitaires Vitest
npm run typecheck   # Vérification TypeScript
npm run build       # Build de production (dist/)
```

## Déploiement GitHub Pages

Le build produit des fichiers statiques dans `dist/` avec `base: './'` et routage par hash (`#/...`), compatible directement avec GitHub Pages sans configuration serveur.

## Avertissement légal

Les informations, taux et simulateurs sont fournis à titre documentaire et doivent toujours être vérifiés auprès du **JORADP**, de la **DGI** (`mfdgi.gov.dz`) ou d’un **expert-comptable agréé** avant tout dépôt officiel.
