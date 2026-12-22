-- SaifiFisc DZ — Schéma PostgreSQL complet (versionné, RBAC, audit)
-- Copyright (c) 2026 saifistudio — https://github.com/saifiwalidest-tech/saififisc-dz
-- Compatible PostgreSQL 15+ et Supabase (avec Row Level Security)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Roles & Users (RBAC)
CREATE TABLE roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(32) UNIQUE NOT NULL CHECK (code IN ('admin', 'editor', 'reviewer', 'user')),
  name_fr VARCHAR(100) NOT NULL,
  name_ar VARCHAR(100) NOT NULL,
  permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(200) NOT NULL,
  role_id UUID NOT NULL REFERENCES roles(id),
  entity_type VARCHAR(64),
  tax_regime VARCHAR(64),
  preferred_lang VARCHAR(2) NOT NULL DEFAULT 'fr' CHECK (preferred_lang IN ('fr', 'ar')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Official Sources & Legal Texts
CREATE TABLE official_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(40) UNIQUE NOT NULL,
  name_fr VARCHAR(200) NOT NULL,
  name_ar VARCHAR(200) NOT NULL,
  url TEXT NOT NULL,
  authority_type VARCHAR(64) NOT NULL, -- DGI, JORADP, MF, CNAS, CASNOS, CACOBATPH, CNC
  last_checked_at DATE,
  is_active BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE legal_texts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID NOT NULL REFERENCES official_sources(id),
  code VARCHAR(60) UNIQUE NOT NULL, -- CIDTA, CTCA, CPF, LF2025, LF2026...
  title_fr VARCHAR(300) NOT NULL,
  title_ar VARCHAR(300) NOT NULL,
  publication_date DATE,
  effective_from DATE NOT NULL,
  effective_to DATE,
  status VARCHAR(32) NOT NULL CHECK (status IN ('en_vigueur', 'historique', 'projet', 'transitoire')),
  official_url TEXT NOT NULL
);

CREATE TABLE legal_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  legal_text_id UUID NOT NULL REFERENCES legal_texts(id) ON DELETE CASCADE,
  article_number VARCHAR(40) NOT NULL,
  heading_fr VARCHAR(300),
  heading_ar VARCHAR(300),
  summary_fr TEXT NOT NULL,
  summary_ar TEXT NOT NULL,
  fiscal_year INT NOT NULL,
  effective_from DATE NOT NULL,
  effective_to DATE,
  verification_status VARCHAR(32) NOT NULL CHECK (verification_status IN ('verifie', 'a_verifier', 'abroge')),
  last_verified_at DATE,
  UNIQUE (legal_text_id, article_number, effective_from)
);

-- 3. Tax Regimes, Taxes, Rules & Rates (Versioned)
CREATE TABLE tax_regimes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(40) UNIQUE NOT NULL, -- reel, simplifie, ifu, auto_entrepreneur
  name_fr VARCHAR(150) NOT NULL,
  name_ar VARCHAR(150) NOT NULL,
  description_fr TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  revenue_threshold_da NUMERIC(18, 2),
  effective_from DATE NOT NULL,
  effective_to DATE
);

CREATE TABLE taxes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(80) UNIQUE NOT NULL,
  code VARCHAR(40) NOT NULL,
  category VARCHAR(64) NOT NULL, -- direct, indirect, social, local, regime, droits
  name_fr VARCHAR(200) NOT NULL,
  name_ar VARCHAR(200) NOT NULL,
  summary_fr TEXT NOT NULL,
  summary_ar TEXT NOT NULL,
  definition_fr TEXT NOT NULL,
  definition_ar TEXT NOT NULL,
  taxable_persons_fr TEXT NOT NULL,
  taxable_persons_ar TEXT NOT NULL,
  tax_base_fr TEXT NOT NULL,
  tax_base_ar TEXT NOT NULL,
  calculation_method_fr TEXT NOT NULL,
  calculation_method_ar TEXT NOT NULL,
  status VARCHAR(32) NOT NULL CHECK (status IN ('en_vigueur', 'historique', 'a_verifier')),
  fiscal_year INT NOT NULL,
  last_verified_at DATE NOT NULL,
  legal_article_id UUID REFERENCES legal_articles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE tax_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tax_id UUID NOT NULL REFERENCES taxes(id) ON DELETE CASCADE,
  regime_id UUID REFERENCES tax_regimes(id),
  rule_key VARCHAR(80) NOT NULL,
  description_fr TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  exceptions_fr TEXT,
  exceptions_ar TEXT,
  effective_from DATE NOT NULL,
  effective_to DATE,
  legal_article_id UUID REFERENCES legal_articles(id),
  verification_status VARCHAR(32) NOT NULL CHECK (verification_status IN ('verifie', 'a_verifier'))
);

CREATE TABLE tax_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tax_id UUID NOT NULL REFERENCES taxes(id) ON DELETE CASCADE,
  label_fr VARCHAR(200) NOT NULL,
  label_ar VARCHAR(200) NOT NULL,
  rate_percent NUMERIC(8, 4) NOT NULL,
  min_base_da NUMERIC(18, 2),
  max_base_da NUMERIC(18, 2),
  effective_from DATE NOT NULL,
  effective_to DATE,
  legal_article_id UUID REFERENCES legal_articles(id)
);

-- 4. Fiscal Forms & Versions
CREATE TABLE fiscal_forms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(32) UNIQUE NOT NULL,
  slug VARCHAR(80) UNIQUE NOT NULL,
  title_fr VARCHAR(250) NOT NULL,
  title_ar VARCHAR(250) NOT NULL,
  category VARCHAR(64) NOT NULL, -- mensuel, annuel, existence, annexes, salaires, ifu
  periodicity VARCHAR(64) NOT NULL,
  deadline_rule_fr TEXT NOT NULL,
  deadline_rule_ar TEXT NOT NULL,
  purpose_fr TEXT NOT NULL,
  purpose_ar TEXT NOT NULL,
  who_files_fr TEXT NOT NULL,
  who_files_ar TEXT NOT NULL,
  filing_mode VARCHAR(64) NOT NULL, -- jiraya / papier / mixte
  official_pdf_url TEXT,
  status VARCHAR(32) NOT NULL CHECK (status IN ('en_vigueur', 'historique', 'a_verifier')),
  last_verified_at DATE NOT NULL
);

CREATE TABLE form_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  form_id UUID NOT NULL REFERENCES fiscal_forms(id) ON DELETE CASCADE,
  version_label VARCHAR(40) NOT NULL,
  fiscal_year INT NOT NULL,
  effective_from DATE NOT NULL,
  effective_to DATE,
  changes_summary_fr TEXT,
  changes_summary_ar TEXT,
  pdf_url TEXT
);

-- 5. Fiscal & Social Deadlines
CREATE TABLE fiscal_deadlines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(64) UNIQUE NOT NULL,
  title_fr VARCHAR(220) NOT NULL,
  title_ar VARCHAR(220) NOT NULL,
  category VARCHAR(32) NOT NULL CHECK (category IN ('fiscal', 'social', 'parafiscal')),
  frequency VARCHAR(32) NOT NULL CHECK (frequency IN ('mensuelle', 'trimestrielle', 'annuelle', 'ponctuelle')),
  day_of_month INT,
  months JSONB NOT NULL, -- e.g. [1,2,3,...] or [3,6,11]
  applicable_regimes JSONB NOT NULL DEFAULT '[]'::jsonb,
  entity_types JSONB NOT NULL DEFAULT '[]'::jsonb,
  form_id UUID REFERENCES fiscal_forms(id),
  legal_article_id UUID REFERENCES legal_articles(id),
  extension_note_fr TEXT,
  extension_note_ar TEXT,
  effective_from DATE NOT NULL,
  effective_to DATE
);

-- 6. Legal Updates & Timeline
CREATE TABLE legal_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_fr VARCHAR(250) NOT NULL,
  title_ar VARCHAR(250) NOT NULL,
  category VARCHAR(64) NOT NULL, -- loi_finances, communique_dgi, taux, delai, formulaire
  published_at DATE NOT NULL,
  effective_from DATE NOT NULL,
  fiscal_year INT NOT NULL,
  status VARCHAR(32) NOT NULL CHECK (status IN ('en_vigueur', 'historique', 'a_verifier')),
  summary_fr TEXT NOT NULL,
  summary_ar TEXT NOT NULL,
  old_rule_fr TEXT,
  new_rule_fr TEXT,
  source_id UUID REFERENCES official_sources(id),
  source_url TEXT
);

-- 7. SCF Accounting Library
CREATE TABLE accounting_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_number VARCHAR(16) UNIQUE NOT NULL,
  account_class SMALLINT NOT NULL CHECK (account_class BETWEEN 1 AND 7),
  parent_number VARCHAR(16),
  label_fr VARCHAR(250) NOT NULL,
  label_ar VARCHAR(250) NOT NULL,
  normal_balance VARCHAR(10) NOT NULL CHECK (normal_balance IN ('debit', 'credit', 'mixte')),
  functioning_fr TEXT NOT NULL,
  functioning_ar TEXT NOT NULL
);

CREATE TABLE accounting_examples (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(40) UNIQUE NOT NULL,
  title_fr VARCHAR(220) NOT NULL,
  title_ar VARCHAR(220) NOT NULL,
  category VARCHAR(64) NOT NULL,
  description_fr TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  entries JSONB NOT NULL, -- [{account, label, debit, credit}]
  legal_note_fr TEXT
);

-- 8. Guides, Calculators & Calculation Rules
CREATE TABLE guides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(100) UNIQUE NOT NULL,
  title_fr VARCHAR(250) NOT NULL,
  title_ar VARCHAR(250) NOT NULL,
  category VARCHAR(64) NOT NULL,
  duration_min INT NOT NULL DEFAULT 10,
  summary_fr TEXT NOT NULL,
  summary_ar TEXT NOT NULL,
  steps JSONB NOT NULL,
  related_forms JSONB NOT NULL DEFAULT '[]'::jsonb,
  status VARCHAR(32) NOT NULL DEFAULT 'en_vigueur'
);

CREATE TABLE calculators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(64) UNIQUE NOT NULL,
  name_fr VARCHAR(180) NOT NULL,
  name_ar VARCHAR(180) NOT NULL,
  category VARCHAR(64) NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  fiscal_year INT NOT NULL,
  legal_reference VARCHAR(160) NOT NULL
);

CREATE TABLE calculation_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  calculator_id UUID NOT NULL REFERENCES calculators(id) ON DELETE CASCADE,
  rule_version VARCHAR(32) NOT NULL,
  parameters JSONB NOT NULL,
  effective_from DATE NOT NULL,
  effective_to DATE,
  legal_article_id UUID REFERENCES legal_articles(id)
);

-- 9. User Engagement, Translations, Review Queue & Audit
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title_fr VARCHAR(200) NOT NULL,
  title_ar VARCHAR(200) NOT NULL,
  body_fr TEXT NOT NULL,
  body_ar TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entity_type VARCHAR(40) NOT NULL, -- tax, form, guide, account, update
  entity_id VARCHAR(100) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, entity_type, entity_id)
);

CREATE TABLE translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  namespace VARCHAR(64) NOT NULL,
  key_name VARCHAR(120) NOT NULL,
  value_fr TEXT NOT NULL,
  value_ar TEXT NOT NULL,
  value_en TEXT,
  UNIQUE (namespace, key_name)
);

CREATE TABLE review_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type VARCHAR(40) NOT NULL,
  entity_id VARCHAR(100) NOT NULL,
  change_summary TEXT NOT NULL,
  proposed_payload JSONB NOT NULL,
  submitted_by UUID REFERENCES users(id),
  reviewed_by UUID REFERENCES users(id),
  status VARCHAR(32) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ
);

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES users(id),
  actor_role VARCHAR(32) NOT NULL,
  action VARCHAR(80) NOT NULL,
  entity_type VARCHAR(40) NOT NULL,
  entity_id VARCHAR(100) NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_tax_rates_tax_effective ON tax_rates(tax_id, effective_from, effective_to);
CREATE INDEX idx_legal_articles_fiscal_year ON legal_articles(fiscal_year, verification_status);
CREATE INDEX idx_fiscal_deadlines_cat_freq ON fiscal_deadlines(category, frequency);
CREATE INDEX idx_accounting_accounts_class ON accounting_accounts(account_class);
CREATE INDEX idx_review_queue_status ON review_queue(status);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- Row Level Security (Supabase / PostgreSQL)
ALTER TABLE review_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

CREATE POLICY bookmarks_owner ON bookmarks
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
