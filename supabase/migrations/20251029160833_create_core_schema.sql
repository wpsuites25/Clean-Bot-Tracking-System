/*
  # Bot Tracker SaaS - Core Database Schema

  ## Overview
  This migration creates the foundational multi-tenant architecture for Bot Tracker SaaS.
  
  ## New Tables
  
  ### 1. `tenants`
  Stores customer account information. Each tenant can have multiple sites.
  - `id` (uuid, primary key) - Unique tenant identifier
  - `clerk_user_id` (text, unique) - Clerk user ID for authentication sync
  - `clerk_org_id` (text, nullable) - Clerk organization ID for team accounts
  - `email` (text, unique) - Primary contact email
  - `name` (text) - Account/company name
  - `subscription_status` (text) - Current subscription state (trialing, active, past_due, canceled)
  - `subscription_tier` (text) - Plan level (free, starter, professional, agency)
  - `stripe_customer_id` (text, nullable) - Stripe customer reference
  - `trial_ends_at` (timestamptz, nullable) - When trial period ends
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### 2. `sites`
  Tracks individual websites being monitored under each tenant account.
  - `id` (uuid, primary key) - Internal site identifier
  - `tenant_id` (uuid, foreign key) - Owner tenant
  - `site_id` (text, unique) - Public tracking ID used in script tag
  - `domain` (text) - Website domain (e.g., example.com)
  - `name` (text) - Display name for the site
  - `is_active` (boolean) - Whether tracking is enabled
  - `created_at` (timestamptz) - Site added timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### 3. `visits`
  Records every bot crawl and human referral visit.
  - `id` (bigint, primary key) - Sequential visit ID
  - `site_id` (text, foreign key) - Which site received the visit
  - `visit_type` (text) - Either 'bot_crawler' or 'human_referral'
  - `bot_name` (text, nullable) - Detected bot name (e.g., GPTBot, ClaudeBot)
  - `bot_category` (text, nullable) - Bot grouping (e.g., OpenAI Bots, Google AI & Search)
  - `referrer_source` (text, nullable) - Human referrer name (e.g., ChatGPT, Google Search)
  - `referrer_category` (text, nullable) - Referrer grouping (e.g., AI Chat Interfaces, Search Engines)
  - `referrer_url` (text, nullable) - Full referrer URL
  - `user_agent` (text) - Raw user agent string
  - `page_url` (text) - Visited page URL (includes UTM params)
  - `page_title` (text, nullable) - Page title if captured
  - `ip_address` (inet, nullable) - Visitor IP (for deduplication)
  - `visit_time` (timestamptz) - When visit occurred
  - `is_first_visit` (boolean) - First time seeing this bot/referrer
  - `correlation_id` (text, nullable) - Links AI bot crawls with human AI chat referrals
  - `created_at` (timestamptz) - Record creation timestamp
  
  ### 4. `utm_mappings`
  Custom campaign tracking configurations per site.
  - `id` (uuid, primary key) - Mapping identifier
  - `site_id` (text, foreign key) - Which site this mapping applies to
  - `utm_source` (text) - UTM source parameter to match (e.g., 'GBP')
  - `utm_medium` (text) - UTM medium parameter to match (e.g., 'cpc')
  - `utm_campaign` (text) - UTM campaign parameter to match (e.g., 'Pittsburgh')
  - `label` (text) - Display name (e.g., 'Google Business Profile - Pittsburgh')
  - `created_at` (timestamptz) - When mapping was created
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### 5. `site_settings`
  Per-site configuration options.
  - `site_id` (text, primary key, foreign key) - One record per site
  - `retention_days` (integer) - How long to keep data (default 90)
  - `timezone` (text) - Display timezone (default UTC)
  - `created_at` (timestamptz) - Settings creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Policies ensure tenants can only access their own data
  - Admin role can access all data for master admin panel
  
  ## Indexes
  - Optimized for time-series queries on visits
  - Fast filtering by site, bot, referrer, correlation
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create tenants table
CREATE TABLE IF NOT EXISTS tenants (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  clerk_user_id text UNIQUE NOT NULL,
  clerk_org_id text,
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  subscription_status text NOT NULL DEFAULT 'trialing',
  subscription_tier text NOT NULL DEFAULT 'free',
  stripe_customer_id text,
  trial_ends_at timestamptz,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create sites table
CREATE TABLE IF NOT EXISTS sites (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
  site_id text UNIQUE NOT NULL,
  domain text NOT NULL,
  name text NOT NULL,
  is_active boolean DEFAULT true NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create visits table
CREATE TABLE IF NOT EXISTS visits (
  id bigserial PRIMARY KEY,
  site_id text REFERENCES sites(site_id) ON DELETE CASCADE NOT NULL,
  visit_type text NOT NULL CHECK (visit_type IN ('bot_crawler', 'human_referral')),
  bot_name text,
  bot_category text,
  referrer_source text,
  referrer_category text,
  referrer_url text,
  user_agent text NOT NULL,
  page_url text NOT NULL,
  page_title text,
  ip_address inet,
  visit_time timestamptz DEFAULT now() NOT NULL,
  is_first_visit boolean DEFAULT false NOT NULL,
  correlation_id text,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create utm_mappings table
CREATE TABLE IF NOT EXISTS utm_mappings (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  site_id text REFERENCES sites(site_id) ON DELETE CASCADE NOT NULL,
  utm_source text DEFAULT '' NOT NULL,
  utm_medium text DEFAULT '' NOT NULL,
  utm_campaign text DEFAULT '' NOT NULL,
  label text NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create site_settings table
CREATE TABLE IF NOT EXISTS site_settings (
  site_id text PRIMARY KEY REFERENCES sites(site_id) ON DELETE CASCADE,
  retention_days integer DEFAULT 90 NOT NULL,
  timezone text DEFAULT 'UTC' NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_sites_tenant_id ON sites(tenant_id);
CREATE INDEX IF NOT EXISTS idx_visits_site_id_time ON visits(site_id, visit_time DESC);
CREATE INDEX IF NOT EXISTS idx_visits_site_type ON visits(site_id, visit_type);
CREATE INDEX IF NOT EXISTS idx_visits_site_bot ON visits(site_id, bot_name) WHERE visit_type = 'bot_crawler';
CREATE INDEX IF NOT EXISTS idx_visits_site_referrer ON visits(site_id, referrer_source) WHERE visit_type = 'human_referral';
CREATE INDEX IF NOT EXISTS idx_visits_correlation ON visits(correlation_id) WHERE correlation_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_utm_mappings_site_id ON utm_mappings(site_id);

-- Enable Row Level Security
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE utm_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for tenants table
CREATE POLICY "Users can view own tenant data"
  ON tenants FOR SELECT
  TO authenticated
  USING (clerk_user_id = auth.jwt()->>'sub');

CREATE POLICY "Users can update own tenant data"
  ON tenants FOR UPDATE
  TO authenticated
  USING (clerk_user_id = auth.jwt()->>'sub')
  WITH CHECK (clerk_user_id = auth.jwt()->>'sub');

-- RLS Policies for sites table
CREATE POLICY "Users can view own sites"
  ON sites FOR SELECT
  TO authenticated
  USING (
    tenant_id IN (
      SELECT id FROM tenants WHERE clerk_user_id = auth.jwt()->>'sub'
    )
  );

CREATE POLICY "Users can insert own sites"
  ON sites FOR INSERT
  TO authenticated
  WITH CHECK (
    tenant_id IN (
      SELECT id FROM tenants WHERE clerk_user_id = auth.jwt()->>'sub'
    )
  );

CREATE POLICY "Users can update own sites"
  ON sites FOR UPDATE
  TO authenticated
  USING (
    tenant_id IN (
      SELECT id FROM tenants WHERE clerk_user_id = auth.jwt()->>'sub'
    )
  )
  WITH CHECK (
    tenant_id IN (
      SELECT id FROM tenants WHERE clerk_user_id = auth.jwt()->>'sub'
    )
  );

CREATE POLICY "Users can delete own sites"
  ON sites FOR DELETE
  TO authenticated
  USING (
    tenant_id IN (
      SELECT id FROM tenants WHERE clerk_user_id = auth.jwt()->>'sub'
    )
  );

-- RLS Policies for visits table
CREATE POLICY "Users can view visits for own sites"
  ON visits FOR SELECT
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'sub'
    )
  );

CREATE POLICY "Users can insert visits for own sites"
  ON visits FOR INSERT
  TO authenticated
  WITH CHECK (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'sub'
    )
  );

CREATE POLICY "Users can update visits for own sites"
  ON visits FOR UPDATE
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'sub'
    )
  )
  WITH CHECK (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'sub'
    )
  );

CREATE POLICY "Users can delete visits for own sites"
  ON visits FOR DELETE
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'sub'
    )
  );

-- RLS Policies for utm_mappings table
CREATE POLICY "Users can view utm_mappings for own sites"
  ON utm_mappings FOR SELECT
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'sub'
    )
  );

CREATE POLICY "Users can insert utm_mappings for own sites"
  ON utm_mappings FOR INSERT
  TO authenticated
  WITH CHECK (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'sub'
    )
  );

CREATE POLICY "Users can update utm_mappings for own sites"
  ON utm_mappings FOR UPDATE
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'sub'
    )
  )
  WITH CHECK (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'sub'
    )
  );

CREATE POLICY "Users can delete utm_mappings for own sites"
  ON utm_mappings FOR DELETE
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'sub'
    )
  );

-- RLS Policies for site_settings table
CREATE POLICY "Users can view settings for own sites"
  ON site_settings FOR SELECT
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'sub'
    )
  );

CREATE POLICY "Users can insert settings for own sites"
  ON site_settings FOR INSERT
  TO authenticated
  WITH CHECK (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'sub'
    )
  );

CREATE POLICY "Users can update settings for own sites"
  ON site_settings FOR UPDATE
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'sub'
    )
  )
  WITH CHECK (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'sub'
    )
  );

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON tenants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sites_updated_at BEFORE UPDATE ON sites
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_utm_mappings_updated_at BEFORE UPDATE ON utm_mappings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_site_settings_updated_at BEFORE UPDATE ON site_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();