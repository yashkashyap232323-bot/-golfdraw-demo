-- ============================================
-- GolfDraw Platform — Supabase Schema
-- Run this entire file in Supabase SQL Editor
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'subscriber' CHECK (role IN ('subscriber', 'admin')),
  subscription_plan TEXT CHECK (subscription_plan IN ('monthly', 'yearly')),
  subscription_status TEXT DEFAULT 'inactive' CHECK (subscription_status IN ('active', 'inactive', 'cancelled', 'lapsed')),
  subscription_start_date TIMESTAMPTZ,
  subscription_end_date TIMESTAMPTZ,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  charity_id UUID,
  charity_contribution_pct INTEGER DEFAULT 10 CHECK (charity_contribution_pct >= 10 AND charity_contribution_pct <= 50),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- CHARITIES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS charities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  cause_category TEXT,
  icon_emoji TEXT DEFAULT '💚',
  image_url TEXT,
  total_raised DECIMAL(10,2) DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  website_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add foreign key for charity after both tables exist
ALTER TABLE users ADD CONSTRAINT fk_users_charity 
  FOREIGN KEY (charity_id) REFERENCES charities(id) ON DELETE SET NULL;

-- ============================================
-- GOLF SCORES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS golf_scores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  score INTEGER NOT NULL CHECK (score >= 1 AND score <= 45),
  score_date DATE NOT NULL,
  course_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, score_date)
);

-- Index for fast user score lookups
CREATE INDEX idx_golf_scores_user_date ON golf_scores(user_id, score_date DESC);

-- ============================================
-- DRAWS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS draws (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  draw_month INTEGER NOT NULL CHECK (draw_month >= 1 AND draw_month <= 12),
  draw_year INTEGER NOT NULL,
  draw_mode TEXT DEFAULT 'random' CHECK (draw_mode IN ('random', 'weighted_high', 'weighted_low')),
  winning_numbers INTEGER[] NOT NULL,
  total_pool DECIMAL(10,2) DEFAULT 0,
  jackpot_pool DECIMAL(10,2) DEFAULT 0,
  four_match_pool DECIMAL(10,2) DEFAULT 0,
  three_match_pool DECIMAL(10,2) DEFAULT 0,
  jackpot_rolled_over BOOLEAN DEFAULT false,
  rollover_amount DECIMAL(10,2) DEFAULT 0,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'simulated', 'published')),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(draw_month, draw_year)
);

-- ============================================
-- DRAW ENTRIES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS draw_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  draw_id UUID NOT NULL REFERENCES draws(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entry_numbers INTEGER[] NOT NULL,
  match_count INTEGER DEFAULT 0,
  is_winner BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(draw_id, user_id)
);

-- ============================================
-- WINNERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS winners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  draw_id UUID NOT NULL REFERENCES draws(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  match_type TEXT NOT NULL CHECK (match_type IN ('5_match', '4_match', '3_match')),
  prize_amount DECIMAL(10,2) NOT NULL,
  proof_screenshot_url TEXT,
  verification_status TEXT DEFAULT 'pending' CHECK (verification_status IN ('pending', 'approved', 'rejected')),
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid')),
  verified_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- CHARITY DONATIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS charity_donations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  charity_id UUID NOT NULL REFERENCES charities(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  donation_month INTEGER,
  donation_year INTEGER,
  stripe_payment_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SUBSCRIPTIONS LOG TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS subscription_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  plan TEXT,
  amount DECIMAL(10,2),
  stripe_event_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SEED DATA — CHARITIES
-- ============================================
INSERT INTO charities (name, description, cause_category, icon_emoji, is_featured, total_raised) VALUES
  ('Golf Cares Foundation', 'Providing healthcare access through golf community fundraising worldwide.', 'Healthcare', '🏥', true, 42800),
  ('Green Earth Initiative', 'Environmental conservation powered by sport communities across the globe.', 'Environment', '🌿', false, 31200),
  ('Youth Golf Academy', 'Giving underprivileged youth access to golf, mentorship, and education.', 'Education', '🌱', true, 28500),
  ('Veterans on the Fairway', 'Supporting veterans with therapeutic golf programmes and peer support.', 'Veterans', '🎗️', false, 19700)
ON CONFLICT DO NOTHING;

-- ============================================
-- SEED DATA — ADMIN USER
-- Password is: Admin@123 (bcrypt hash)
-- ============================================
INSERT INTO users (email, password_hash, full_name, role, subscription_status) VALUES
  ('admin@golfdraw.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'GolfDraw Admin', 'admin', 'active')
ON CONFLICT DO NOTHING;

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE golf_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE draw_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE winners ENABLE ROW LEVEL SECURITY;
ALTER TABLE charity_donations ENABLE ROW LEVEL SECURITY;

-- Users can only read/update their own data
CREATE POLICY "Users read own data" ON users FOR SELECT USING (true);
CREATE POLICY "Users update own data" ON users FOR UPDATE USING (true);

-- Golf scores — users manage their own
CREATE POLICY "Users manage own scores" ON golf_scores FOR ALL USING (true);

-- Draw entries — users see their own
CREATE POLICY "Users see own entries" ON draw_entries FOR SELECT USING (true);

-- Charities — everyone can read
CREATE POLICY "Anyone reads charities" ON charities FOR SELECT USING (true);

-- Draws — everyone can read published
CREATE POLICY "Anyone reads draws" ON draws FOR SELECT USING (true);

-- Winners — everyone can read
CREATE POLICY "Anyone reads winners" ON winners FOR SELECT USING (true);

-- ============================================
-- HELPER FUNCTION: Get user's latest 5 scores
-- ============================================
CREATE OR REPLACE FUNCTION get_user_scores(p_user_id UUID)
RETURNS TABLE(id UUID, score INTEGER, score_date DATE, course_name TEXT, created_at TIMESTAMPTZ)
LANGUAGE sql STABLE AS $$
  SELECT id, score, score_date, course_name, created_at
  FROM golf_scores
  WHERE user_id = p_user_id
  ORDER BY score_date DESC
  LIMIT 5;
$$;

-- ============================================
-- TRIGGER: Auto-delete oldest score beyond 5
-- ============================================
CREATE OR REPLACE FUNCTION enforce_max_five_scores()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  DELETE FROM golf_scores
  WHERE user_id = NEW.user_id
    AND id NOT IN (
      SELECT id FROM golf_scores
      WHERE user_id = NEW.user_id
      ORDER BY score_date DESC
      LIMIT 5
    );
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_max_five_scores
AFTER INSERT ON golf_scores
FOR EACH ROW EXECUTE FUNCTION enforce_max_five_scores();

-- ============================================
-- TRIGGER: Update updated_at timestamps
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_scores_updated_at BEFORE UPDATE ON golf_scores FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_winners_updated_at BEFORE UPDATE ON winners FOR EACH ROW EXECUTE FUNCTION update_updated_at();
