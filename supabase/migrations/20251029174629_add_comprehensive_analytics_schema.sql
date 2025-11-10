/*
  # Add Comprehensive Analytics Schema

  ## Overview
  This migration extends the analytics system to track ALL traffic types (organic, direct, referral, bot) 
  plus user events (clicks, scrolls, form fills) and complete user journeys with first-touch and 
  last-touch attribution.

  ## New Tables

  ### 1. sessions
  - `id` (uuid, primary key) - Unique session identifier
  - `site_id` (text, foreign key) - Reference to sites table
  - `session_id` (text, indexed) - Client-generated session ID
  - `visitor_id` (text, indexed) - Persistent visitor identifier (cookie-based)
  - `started_at` (timestamptz) - Session start time
  - `last_activity` (timestamptz) - Last activity timestamp
  - `ended_at` (timestamptz, nullable) - Session end time
  - `duration_seconds` (integer) - Total session duration
  - `page_views` (integer) - Number of page views in session
  - `events_count` (integer) - Number of events in session
  - `entry_page` (text) - First page visited
  - `exit_page` (text, nullable) - Last page visited
  - `user_agent` (text) - Browser user agent
  - `referrer_source` (text, nullable) - Traffic source
  - `referrer_medium` (text, nullable) - Traffic medium (organic, referral, direct, etc.)
  - `referrer_campaign` (text, nullable) - Campaign name (from UTM)
  - `utm_source` (text, nullable) - UTM source parameter
  - `utm_medium` (text, nullable) - UTM medium parameter
  - `utm_campaign` (text, nullable) - UTM campaign parameter
  - `utm_term` (text, nullable) - UTM term parameter
  - `utm_content` (text, nullable) - UTM content parameter
  - `is_bot` (boolean) - Whether session is from a bot
  - `bot_name` (text, nullable) - Name of bot if detected
  - `device_type` (text) - mobile, tablet, desktop
  - `browser` (text, nullable) - Browser name
  - `os` (text, nullable) - Operating system
  - `country` (text, nullable) - Country code
  - `converted` (boolean) - Whether session resulted in conversion
  - `conversion_value` (numeric, nullable) - Value of conversion

  ### 2. page_views
  - `id` (uuid, primary key) - Unique page view identifier
  - `session_id` (uuid, foreign key) - Reference to sessions table
  - `site_id` (text, foreign key) - Reference to sites table
  - `visitor_id` (text, indexed) - Visitor identifier
  - `page_url` (text) - Full URL of page
  - `page_title` (text, nullable) - Page title
  - `page_path` (text) - URL path only
  - `viewed_at` (timestamptz) - When page was viewed
  - `time_on_page` (integer, nullable) - Seconds spent on page
  - `scroll_depth` (integer, nullable) - Max scroll percentage (0-100)
  - `referrer` (text, nullable) - Previous page URL

  ### 3. events
  - `id` (uuid, primary key) - Unique event identifier
  - `session_id` (uuid, foreign key) - Reference to sessions table
  - `site_id` (text, foreign key) - Reference to sites table
  - `visitor_id` (text, indexed) - Visitor identifier
  - `event_type` (text) - Type of event (click, scroll, form_submit, etc.)
  - `event_name` (text, nullable) - Custom event name
  - `page_url` (text) - URL where event occurred
  - `element_id` (text, nullable) - DOM element ID
  - `element_class` (text, nullable) - DOM element classes
  - `element_text` (text, nullable) - Element text content
  - `element_tag` (text, nullable) - HTML tag name
  - `event_value` (numeric, nullable) - Numeric value associated with event
  - `metadata` (jsonb, nullable) - Additional event data
  - `occurred_at` (timestamptz) - When event occurred

  ### 4. conversions
  - `id` (uuid, primary key) - Unique conversion identifier
  - `session_id` (uuid, foreign key) - Converting session
  - `site_id` (text, foreign key) - Reference to sites table
  - `visitor_id` (text, indexed) - Visitor identifier
  - `conversion_type` (text) - Type of conversion (purchase, signup, etc.)
  - `conversion_value` (numeric, nullable) - Monetary value
  - `first_touch_source` (text, nullable) - Original traffic source
  - `first_touch_medium` (text, nullable) - Original traffic medium
  - `first_touch_campaign` (text, nullable) - Original campaign
  - `last_touch_source` (text, nullable) - Final traffic source before conversion
  - `last_touch_medium` (text, nullable) - Final traffic medium
  - `last_touch_campaign` (text, nullable) - Final campaign
  - `attribution_data` (jsonb, nullable) - Full attribution path
  - `converted_at` (timestamptz) - Conversion timestamp
  - `first_touch_at` (timestamptz, nullable) - First interaction timestamp

  ## Modifications to Existing Tables

  ### visits table
  - Add `session_id` column to link visits to sessions
  - Add `visitor_id` column for cross-session tracking
  - Add `traffic_type` column (organic, direct, referral, social, email, paid, bot)
  - Add `device_type`, `browser`, `os` columns

  ## Indexes
  - Session lookups by session_id and visitor_id
  - Page view queries by session and time
  - Event filtering by type and time
  - Conversion attribution queries

  ## Security
  - RLS enabled on all new tables
  - Users can only view data for their own sites
  - Public insert allowed for tracking (via edge function with service role key)

  ## Important Notes
  - Session tracking uses client-side generated UUIDs
  - Visitor tracking uses persistent cookies
  - Attribution data stored in JSONB for flexibility
  - All timestamps use timestamptz for proper timezone handling
*/

-- Create sessions table
CREATE TABLE IF NOT EXISTS sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id text NOT NULL REFERENCES sites(site_id) ON DELETE CASCADE,
  session_id text NOT NULL,
  visitor_id text NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  last_activity timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  duration_seconds integer DEFAULT 0,
  page_views integer DEFAULT 0,
  events_count integer DEFAULT 0,
  entry_page text NOT NULL,
  exit_page text,
  user_agent text NOT NULL,
  referrer_source text,
  referrer_medium text,
  referrer_campaign text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_term text,
  utm_content text,
  is_bot boolean DEFAULT false,
  bot_name text,
  device_type text,
  browser text,
  os text,
  country text,
  converted boolean DEFAULT false,
  conversion_value numeric(10,2),
  created_at timestamptz DEFAULT now()
);

-- Create indexes for sessions
CREATE INDEX IF NOT EXISTS idx_sessions_site_id ON sessions(site_id);
CREATE INDEX IF NOT EXISTS idx_sessions_session_id ON sessions(session_id);
CREATE INDEX IF NOT EXISTS idx_sessions_visitor_id ON sessions(visitor_id);
CREATE INDEX IF NOT EXISTS idx_sessions_started_at ON sessions(started_at);
CREATE INDEX IF NOT EXISTS idx_sessions_referrer_source ON sessions(referrer_source);
CREATE INDEX IF NOT EXISTS idx_sessions_converted ON sessions(converted);

-- Enable RLS on sessions
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

-- Sessions policies
CREATE POLICY "Users can view sessions for own sites"
  ON sessions FOR SELECT
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.user_id = auth.uid()
    )
  );

-- Create page_views table
CREATE TABLE IF NOT EXISTS page_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES sessions(id) ON DELETE CASCADE,
  site_id text NOT NULL REFERENCES sites(site_id) ON DELETE CASCADE,
  visitor_id text NOT NULL,
  page_url text NOT NULL,
  page_title text,
  page_path text NOT NULL,
  viewed_at timestamptz NOT NULL DEFAULT now(),
  time_on_page integer,
  scroll_depth integer,
  referrer text
);

-- Create indexes for page_views
CREATE INDEX IF NOT EXISTS idx_page_views_session_id ON page_views(session_id);
CREATE INDEX IF NOT EXISTS idx_page_views_site_id ON page_views(site_id);
CREATE INDEX IF NOT EXISTS idx_page_views_visitor_id ON page_views(visitor_id);
CREATE INDEX IF NOT EXISTS idx_page_views_viewed_at ON page_views(viewed_at);
CREATE INDEX IF NOT EXISTS idx_page_views_page_path ON page_views(page_path);

-- Enable RLS on page_views
ALTER TABLE page_views ENABLE ROW LEVEL SECURITY;

-- Page views policies
CREATE POLICY "Users can view page_views for own sites"
  ON page_views FOR SELECT
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.user_id = auth.uid()
    )
  );

-- Create events table
CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES sessions(id) ON DELETE CASCADE,
  site_id text NOT NULL REFERENCES sites(site_id) ON DELETE CASCADE,
  visitor_id text NOT NULL,
  event_type text NOT NULL,
  event_name text,
  page_url text NOT NULL,
  element_id text,
  element_class text,
  element_text text,
  element_tag text,
  event_value numeric(10,2),
  metadata jsonb,
  occurred_at timestamptz NOT NULL DEFAULT now()
);

-- Create indexes for events
CREATE INDEX IF NOT EXISTS idx_events_session_id ON events(session_id);
CREATE INDEX IF NOT EXISTS idx_events_site_id ON events(site_id);
CREATE INDEX IF NOT EXISTS idx_events_visitor_id ON events(visitor_id);
CREATE INDEX IF NOT EXISTS idx_events_event_type ON events(event_type);
CREATE INDEX IF NOT EXISTS idx_events_occurred_at ON events(occurred_at);

-- Enable RLS on events
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Events policies
CREATE POLICY "Users can view events for own sites"
  ON events FOR SELECT
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.user_id = auth.uid()
    )
  );

-- Create conversions table
CREATE TABLE IF NOT EXISTS conversions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES sessions(id) ON DELETE CASCADE,
  site_id text NOT NULL REFERENCES sites(site_id) ON DELETE CASCADE,
  visitor_id text NOT NULL,
  conversion_type text NOT NULL,
  conversion_value numeric(10,2),
  first_touch_source text,
  first_touch_medium text,
  first_touch_campaign text,
  last_touch_source text,
  last_touch_medium text,
  last_touch_campaign text,
  attribution_data jsonb,
  converted_at timestamptz NOT NULL DEFAULT now(),
  first_touch_at timestamptz
);

-- Create indexes for conversions
CREATE INDEX IF NOT EXISTS idx_conversions_session_id ON conversions(session_id);
CREATE INDEX IF NOT EXISTS idx_conversions_site_id ON conversions(site_id);
CREATE INDEX IF NOT EXISTS idx_conversions_visitor_id ON conversions(visitor_id);
CREATE INDEX IF NOT EXISTS idx_conversions_converted_at ON conversions(converted_at);
CREATE INDEX IF NOT EXISTS idx_conversions_first_touch_source ON conversions(first_touch_source);
CREATE INDEX IF NOT EXISTS idx_conversions_last_touch_source ON conversions(last_touch_source);

-- Enable RLS on conversions
ALTER TABLE conversions ENABLE ROW LEVEL SECURITY;

-- Conversions policies
CREATE POLICY "Users can view conversions for own sites"
  ON conversions FOR SELECT
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.user_id = auth.uid()
    )
  );

-- Add new columns to visits table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'visits' AND column_name = 'session_id'
  ) THEN
    ALTER TABLE visits ADD COLUMN session_id text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'visits' AND column_name = 'visitor_id'
  ) THEN
    ALTER TABLE visits ADD COLUMN visitor_id text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'visits' AND column_name = 'traffic_type'
  ) THEN
    ALTER TABLE visits ADD COLUMN traffic_type text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'visits' AND column_name = 'device_type'
  ) THEN
    ALTER TABLE visits ADD COLUMN device_type text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'visits' AND column_name = 'browser'
  ) THEN
    ALTER TABLE visits ADD COLUMN browser text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'visits' AND column_name = 'os'
  ) THEN
    ALTER TABLE visits ADD COLUMN os text;
  END IF;
END $$;

-- Create indexes on new visits columns
CREATE INDEX IF NOT EXISTS idx_visits_session_id ON visits(session_id);
CREATE INDEX IF NOT EXISTS idx_visits_visitor_id ON visits(visitor_id);
CREATE INDEX IF NOT EXISTS idx_visits_traffic_type ON visits(traffic_type);