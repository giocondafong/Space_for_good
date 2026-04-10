-- ============================================================
-- VIOKO — Supabase Schema v1
-- Run this in Supabase SQL Editor
-- ============================================================

-- Enable pgvector extension for semantic search
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── USERS (base table for all roles) ────────────────────
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email         TEXT UNIQUE NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('company','professional','institution','investor','admin')),
  full_name     TEXT,
  avatar_url    TEXT,
  country       TEXT,
  language      TEXT DEFAULT 'es-MX',
  timezone      TEXT DEFAULT 'America/Mexico_City',
  is_verified   BOOLEAN DEFAULT FALSE,
  trust_score   INTEGER DEFAULT 50,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── COMPANIES ────────────────────────────────────────────
CREATE TABLE companies (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID REFERENCES users(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  industry        TEXT,
  size            TEXT,
  website         TEXT,
  description     TEXT,
  scientific_areas TEXT[],
  country         TEXT,
  city            TEXT,
  embedding       VECTOR(1536),
  plan            TEXT DEFAULT 'free' CHECK (plan IN ('free','pro','enterprise')),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── PROFESSIONALS ────────────────────────────────────────
CREATE TABLE professionals (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID REFERENCES users(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  specialty       TEXT,
  degree          TEXT CHECK (degree IN ('Bachelor','Master','PhD','Postdoc','Other')),
  institution     TEXT,
  institution_id  UUID,
  skills          TEXT[],
  languages       TEXT[],
  country         TEXT,
  city            TEXT,
  availability    TEXT DEFAULT 'now' CHECK (availability IN ('now','1month','3months','unavailable')),
  modality        TEXT[] DEFAULT '{remote}',
  hourly_rate     NUMERIC,
  currency        TEXT DEFAULT 'MXN',
  trust_score     INTEGER DEFAULT 50,
  avg_rating      NUMERIC DEFAULT 0,
  total_reviews   INTEGER DEFAULT 0,
  embedding       VECTOR(1536),
  collab_profile  JSONB,   -- Big Five collaboration profile
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── PROJECTS ─────────────────────────────────────────────
CREATE TABLE projects (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id      UUID REFERENCES companies(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  description     TEXT NOT NULL,
  scientific_area TEXT,
  required_skills TEXT[],
  duration_months INTEGER,
  modality        TEXT CHECK (modality IN ('remote','onsite','hybrid')),
  budget_min      NUMERIC,
  budget_max      NUMERIC,
  currency        TEXT DEFAULT 'MXN',
  country         TEXT,
  status          TEXT DEFAULT 'active' CHECK (status IN ('draft','active','in_progress','completed','cancelled')),
  embedding       VECTOR(1536),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── MATCHES ──────────────────────────────────────────────
CREATE TABLE matches (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id        UUID REFERENCES projects(id) ON DELETE CASCADE,
  professional_id   UUID REFERENCES professionals(id) ON DELETE CASCADE,
  company_id        UUID REFERENCES companies(id) ON DELETE CASCADE,
  similarity_score  NUMERIC NOT NULL,
  final_score       NUMERIC NOT NULL,
  explanation       TEXT,
  status            TEXT DEFAULT 'pending' CHECK (status IN ('pending','contacted','accepted','rejected','hired','completed')),
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(project_id, professional_id)
);

-- ─── MATCH FEEDBACK (for AI training) ─────────────────────
CREATE TABLE match_feedback (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  match_id          UUID REFERENCES matches(id) ON DELETE CASCADE,
  company_id        UUID REFERENCES companies(id),
  professional_id   UUID REFERENCES professionals(id),
  project_id        UUID REFERENCES projects(id),
  signal            TEXT NOT NULL CHECK (signal IN ('accepted','rejected','contacted','hired','completed','viewed')),
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ─── CREDENTIALS ──────────────────────────────────────────
CREATE TABLE credentials (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  professional_id     UUID REFERENCES professionals(id) ON DELETE CASCADE,
  document_type       TEXT,
  institution         TEXT,
  degree              TEXT,
  field               TEXT,
  year                TEXT,
  appears_authentic   BOOLEAN,
  confidence          NUMERIC,
  trust_score         INTEGER,
  flags               TEXT[],
  verification_method TEXT DEFAULT 'claude_vision',
  verified_at         TIMESTAMPTZ DEFAULT NOW(),
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- ─── NDAS ─────────────────────────────────────────────────
CREATE TABLE ndas (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name      TEXT NOT NULL,
  professional_name TEXT NOT NULL,
  project_name      TEXT,
  jurisdiction      TEXT DEFAULT 'Mexico',
  protected_info    TEXT[],
  duration          TEXT DEFAULT '2 years',
  language          TEXT DEFAULT 'es',
  nda_text          TEXT NOT NULL,
  status            TEXT DEFAULT 'draft' CHECK (status IN ('draft','pending_signatures','fully_signed','expired')),
  generation_method TEXT DEFAULT 'claude_ai',
  generated_at      TIMESTAMPTZ DEFAULT NOW(),
  completed_at      TIMESTAMPTZ,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE nda_signatures (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nda_id       UUID REFERENCES ndas(id) ON DELETE CASCADE,
  signer_role  TEXT NOT NULL CHECK (signer_role IN ('company','professional')),
  signer_name  TEXT,
  signer_email TEXT,
  ip_address   TEXT,
  signed_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── PAYMENTS ─────────────────────────────────────────────
CREATE TABLE payments (
  id                        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  stripe_payment_intent_id  TEXT UNIQUE,
  amount                    NUMERIC NOT NULL,
  currency                  TEXT NOT NULL DEFAULT 'MXN',
  amount_usd                NUMERIC,
  company_id                UUID REFERENCES companies(id),
  professional_id           UUID REFERENCES professionals(id),
  project_id                UUID REFERENCES projects(id),
  status                    TEXT DEFAULT 'escrow' CHECK (status IN ('pending','escrow','released','refunded','failed')),
  vioko_commission          NUMERIC,
  description               TEXT,
  released_at               TIMESTAMPTZ,
  created_at                TIMESTAMPTZ DEFAULT NOW()
);

-- ─── NOTIFICATIONS ────────────────────────────────────────
CREATE TABLE notifications (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID REFERENCES users(id) ON DELETE CASCADE,
  type       TEXT NOT NULL,
  title      TEXT NOT NULL,
  body       TEXT,
  data       JSONB DEFAULT '{}',
  priority   TEXT DEFAULT 'normal' CHECK (priority IN ('low','normal','high','urgent')),
  read       BOOLEAN DEFAULT FALSE,
  read_at    TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── REVIEWS ──────────────────────────────────────────────
CREATE TABLE reviews (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id      UUID REFERENCES projects(id),
  reviewer_id     UUID REFERENCES users(id),
  reviewee_id     UUID REFERENCES users(id),
  rating          INTEGER CHECK (rating BETWEEN 1 AND 5),
  comment         TEXT,
  is_verified     BOOLEAN DEFAULT TRUE,
  moderated       BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── INSTITUTIONS ─────────────────────────────────────────
CREATE TABLE institutions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            TEXT NOT NULL,
  country         TEXT,
  type            TEXT CHECK (type IN ('university','research_center','hospital','other')),
  tier            TEXT DEFAULT 'associated' CHECK (tier IN ('platinum','gold','associated')),
  api_enabled     BOOLEAN DEFAULT FALSE,
  total_graduates INTEGER DEFAULT 0,
  active_profiles INTEGER DEFAULT 0,
  website         TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── INVESTORS ────────────────────────────────────────────
CREATE TABLE investors (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID REFERENCES users(id) ON DELETE CASCADE,
  type            TEXT CHECK (type IN ('angel','family_office','vc','cvc','institutional')),
  firm_name       TEXT,
  country         TEXT,
  ticket_min      NUMERIC,
  ticket_max      NUMERIC,
  currency        TEXT DEFAULT 'USD',
  thesis          TEXT,
  areas           TEXT[],
  stages          TEXT[],
  instruments     TEXT[],
  geographies     TEXT[],
  sdgs            TEXT[],
  kyc_status      TEXT DEFAULT 'pending' CHECK (kyc_status IN ('pending','basic','complete','rejected')),
  kyc_level       INTEGER DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE investments (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  investor_id     UUID REFERENCES investors(id),
  target_type     TEXT CHECK (target_type IN ('project','tech_transfer','spinoff')),
  target_id       UUID,
  amount          NUMERIC NOT NULL,
  currency        TEXT DEFAULT 'USD',
  instrument      TEXT,
  status          TEXT DEFAULT 'committed' CHECK (status IN ('committed','in_escrow','released','returned')),
  roi_projected   NUMERIC,
  roi_actual      NUMERIC,
  vioko_fee       NUMERIC,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── TECH TRANSFER ────────────────────────────────────────
CREATE TABLE technologies (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  institution_id  UUID REFERENCES institutions(id),
  inventor_id     UUID REFERENCES professionals(id),
  title           TEXT NOT NULL,
  description     TEXT,
  area            TEXT,
  trl_level       INTEGER CHECK (trl_level BETWEEN 1 AND 9),
  patent_number   TEXT,
  patent_status   TEXT CHECK (patent_status IN ('pending','granted','pct','trade_secret')),
  modalities      TEXT[],
  embedding       VECTOR(1536),
  status          TEXT DEFAULT 'available' CHECK (status IN ('available','in_transfer','transferred')),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE tech_transfers (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  technology_id   UUID REFERENCES technologies(id),
  company_id      UUID REFERENCES companies(id),
  stage           TEXT DEFAULT 'matchmaking' CHECK (stage IN ('matchmaking','diagnosis','negotiation','implementation','monitoring')),
  modality        TEXT CHECK (modality IN ('license','co_development','spinoff','joint_venture')),
  value_usd       NUMERIC,
  royalty_rate    NUMERIC,
  status          TEXT DEFAULT 'active',
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── VECTOR SIMILARITY SEARCH FUNCTION ───────────────────
CREATE OR REPLACE FUNCTION match_professionals(
  query_embedding VECTOR(1536),
  match_threshold FLOAT DEFAULT 0.7,
  match_count     INT DEFAULT 20,
  filter_country  TEXT DEFAULT NULL,
  filter_area     TEXT DEFAULT NULL,
  filter_level    TEXT DEFAULT NULL
)
RETURNS TABLE (
  id               UUID,
  name             TEXT,
  specialty        TEXT,
  degree           TEXT,
  institution      TEXT,
  country          TEXT,
  skills           TEXT[],
  availability     TEXT,
  trust_score      INTEGER,
  avg_rating       NUMERIC,
  is_verified      BOOLEAN,
  similarity_score FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.id, p.name, p.specialty, p.degree, p.institution,
    p.country, p.skills, p.availability, p.trust_score,
    p.avg_rating,
    u.is_verified,
    1 - (p.embedding <=> query_embedding) AS similarity_score
  FROM professionals p
  JOIN users u ON u.id = p.user_id
  WHERE
    p.embedding IS NOT NULL
    AND 1 - (p.embedding <=> query_embedding) > match_threshold
    AND (filter_country IS NULL OR p.country = filter_country)
    AND (filter_level   IS NULL OR p.degree   = filter_level)
  ORDER BY p.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- ─── INDEXES for performance ───────────────────────────────
CREATE INDEX ON professionals USING hnsw (embedding vector_cosine_ops);
CREATE INDEX ON projects      USING hnsw (embedding vector_cosine_ops);
CREATE INDEX ON technologies  USING hnsw (embedding vector_cosine_ops);
CREATE INDEX ON notifications (user_id, read, created_at DESC);
CREATE INDEX ON matches       (project_id, status);
CREATE INDEX ON matches       (professional_id, status);
CREATE INDEX ON match_feedback (professional_id, created_at DESC);
CREATE INDEX ON payments      (project_id, status);

-- ─── Row Level Security ───────────────────────────────────
ALTER TABLE users          ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies      ENABLE ROW LEVEL SECURITY;
ALTER TABLE professionals  ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects       ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications  ENABLE ROW LEVEL SECURITY;

-- Users can read their own data
CREATE POLICY "users_own_data" ON users
  FOR ALL USING (auth.uid() = id);

-- Notifications are private
CREATE POLICY "notifications_private" ON notifications
  FOR ALL USING (auth.uid() = user_id);

-- Projects are public to read, but only owner can modify
CREATE POLICY "projects_read_public" ON projects
  FOR SELECT USING (status = 'active');
CREATE POLICY "projects_owner_write" ON projects
  FOR ALL USING (
    company_id IN (SELECT id FROM companies WHERE user_id = auth.uid())
  );

-- ─── Realtime ─────────────────────────────────────────────
-- Enable realtime on notifications table in Supabase dashboard
-- Or via: ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
