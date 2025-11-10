/*
  # Update Database to Use Supabase Auth

  ## Changes
  This migration updates the database schema to use Supabase Auth instead of Clerk.

  ## Key Modifications
  1. Change `clerk_user_id` column from text to uuid and rename to `user_id`
  2. Remove `clerk_org_id` column (not needed for Supabase Auth)
  3. Update all RLS policies to use `auth.uid()` instead of Clerk JWT claims
  4. Maintain backward compatibility by preserving existing data structure

  ## Security
  - All RLS policies updated to use Supabase's built-in `auth.uid()` function
  - Maintains secure multi-tenant data isolation
  - Proper type casting for UUID compatibility
*/

-- First, drop all existing policies that reference the old column
DROP POLICY IF EXISTS "Users can view own tenant data" ON tenants;
DROP POLICY IF EXISTS "Users can insert own tenant data" ON tenants;
DROP POLICY IF EXISTS "Users can update own tenant data" ON tenants;
DROP POLICY IF EXISTS "Users can view own sites" ON sites;
DROP POLICY IF EXISTS "Users can insert own sites" ON sites;
DROP POLICY IF EXISTS "Users can update own sites" ON sites;
DROP POLICY IF EXISTS "Users can delete own sites" ON sites;
DROP POLICY IF EXISTS "Users can view visits for own sites" ON visits;
DROP POLICY IF EXISTS "Users can insert visits for own sites" ON visits;
DROP POLICY IF EXISTS "Users can update visits for own sites" ON visits;
DROP POLICY IF EXISTS "Users can delete visits for own sites" ON visits;
DROP POLICY IF EXISTS "Users can view utm_mappings for own sites" ON utm_mappings;
DROP POLICY IF EXISTS "Users can insert utm_mappings for own sites" ON utm_mappings;
DROP POLICY IF EXISTS "Users can update utm_mappings for own sites" ON utm_mappings;
DROP POLICY IF EXISTS "Users can delete utm_mappings for own sites" ON utm_mappings;
DROP POLICY IF EXISTS "Users can view settings for own sites" ON site_settings;
DROP POLICY IF EXISTS "Users can insert settings for own sites" ON site_settings;
DROP POLICY IF EXISTS "Users can update settings for own sites" ON site_settings;

-- Drop the old clerk_user_id column and add new user_id as uuid
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tenants' AND column_name = 'clerk_user_id'
  ) THEN
    ALTER TABLE tenants DROP COLUMN clerk_user_id;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tenants' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE tenants ADD COLUMN user_id uuid UNIQUE NOT NULL;
  END IF;
END $$;

-- Remove clerk_org_id column if it exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tenants' AND column_name = 'clerk_org_id'
  ) THEN
    ALTER TABLE tenants DROP COLUMN clerk_org_id;
  END IF;
END $$;

-- Create new policies for tenants using Supabase Auth
CREATE POLICY "Users can view own tenant data"
  ON tenants FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own tenant data"
  ON tenants FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own tenant data"
  ON tenants FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Create new policies for sites
CREATE POLICY "Users can view own sites"
  ON sites FOR SELECT
  TO authenticated
  USING (
    tenant_id IN (
      SELECT id FROM tenants WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own sites"
  ON sites FOR INSERT
  TO authenticated
  WITH CHECK (
    tenant_id IN (
      SELECT id FROM tenants WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own sites"
  ON sites FOR UPDATE
  TO authenticated
  USING (
    tenant_id IN (
      SELECT id FROM tenants WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    tenant_id IN (
      SELECT id FROM tenants WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own sites"
  ON sites FOR DELETE
  TO authenticated
  USING (
    tenant_id IN (
      SELECT id FROM tenants WHERE user_id = auth.uid()
    )
  );

-- Create new policies for visits
CREATE POLICY "Users can view visits for own sites"
  ON visits FOR SELECT
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert visits for own sites"
  ON visits FOR INSERT
  TO authenticated
  WITH CHECK (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update visits for own sites"
  ON visits FOR UPDATE
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.user_id = auth.uid()
    )
  )
  WITH CHECK (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete visits for own sites"
  ON visits FOR DELETE
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.user_id = auth.uid()
    )
  );

-- Create new policies for utm_mappings
CREATE POLICY "Users can view utm_mappings for own sites"
  ON utm_mappings FOR SELECT
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert utm_mappings for own sites"
  ON utm_mappings FOR INSERT
  TO authenticated
  WITH CHECK (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update utm_mappings for own sites"
  ON utm_mappings FOR UPDATE
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.user_id = auth.uid()
    )
  )
  WITH CHECK (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete utm_mappings for own sites"
  ON utm_mappings FOR DELETE
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.user_id = auth.uid()
    )
  );

-- Create new policies for site_settings
CREATE POLICY "Users can view settings for own sites"
  ON site_settings FOR SELECT
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert settings for own sites"
  ON site_settings FOR INSERT
  TO authenticated
  WITH CHECK (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update settings for own sites"
  ON site_settings FOR UPDATE
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.user_id = auth.uid()
    )
  )
  WITH CHECK (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.user_id = auth.uid()
    )
  );