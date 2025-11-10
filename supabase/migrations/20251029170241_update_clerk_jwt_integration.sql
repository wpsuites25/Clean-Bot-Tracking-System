/*
  # Update RLS Policies for Clerk JWT Integration

  ## Changes
  This migration updates all RLS policies to use Clerk's custom JWT claims instead of the reserved 'sub' claim.
  
  ## Security Updates
  - Updates all policies to use 'user_id' from JWT claims
  - Adds missing INSERT policy for tenants table
  - Maintains secure multi-tenant data isolation
  
  ## Affected Tables
  - tenants: Updated SELECT, UPDATE policies, added INSERT policy
  - sites: Updated all policies (SELECT, INSERT, UPDATE, DELETE)
  - visits: Updated all policies (SELECT, INSERT, UPDATE, DELETE)
  - utm_mappings: Updated all policies (SELECT, INSERT, UPDATE, DELETE)
  - site_settings: Updated all policies (SELECT, INSERT, UPDATE, DELETE)
*/

-- Drop existing policies for tenants
DROP POLICY IF EXISTS "Users can view own tenant data" ON tenants;
DROP POLICY IF EXISTS "Users can update own tenant data" ON tenants;

-- Create new policies for tenants using custom claim
CREATE POLICY "Users can view own tenant data"
  ON tenants FOR SELECT
  TO authenticated
  USING (clerk_user_id = auth.jwt()->>'user_id');

CREATE POLICY "Users can insert own tenant data"
  ON tenants FOR INSERT
  TO authenticated
  WITH CHECK (clerk_user_id = auth.jwt()->>'user_id');

CREATE POLICY "Users can update own tenant data"
  ON tenants FOR UPDATE
  TO authenticated
  USING (clerk_user_id = auth.jwt()->>'user_id')
  WITH CHECK (clerk_user_id = auth.jwt()->>'user_id');

-- Drop and recreate policies for sites
DROP POLICY IF EXISTS "Users can view own sites" ON sites;
DROP POLICY IF EXISTS "Users can insert own sites" ON sites;
DROP POLICY IF EXISTS "Users can update own sites" ON sites;
DROP POLICY IF EXISTS "Users can delete own sites" ON sites;

CREATE POLICY "Users can view own sites"
  ON sites FOR SELECT
  TO authenticated
  USING (
    tenant_id IN (
      SELECT id FROM tenants WHERE clerk_user_id = auth.jwt()->>'user_id'
    )
  );

CREATE POLICY "Users can insert own sites"
  ON sites FOR INSERT
  TO authenticated
  WITH CHECK (
    tenant_id IN (
      SELECT id FROM tenants WHERE clerk_user_id = auth.jwt()->>'user_id'
    )
  );

CREATE POLICY "Users can update own sites"
  ON sites FOR UPDATE
  TO authenticated
  USING (
    tenant_id IN (
      SELECT id FROM tenants WHERE clerk_user_id = auth.jwt()->>'user_id'
    )
  )
  WITH CHECK (
    tenant_id IN (
      SELECT id FROM tenants WHERE clerk_user_id = auth.jwt()->>'user_id'
    )
  );

CREATE POLICY "Users can delete own sites"
  ON sites FOR DELETE
  TO authenticated
  USING (
    tenant_id IN (
      SELECT id FROM tenants WHERE clerk_user_id = auth.jwt()->>'user_id'
    )
  );

-- Drop and recreate policies for visits
DROP POLICY IF EXISTS "Users can view visits for own sites" ON visits;
DROP POLICY IF EXISTS "Users can insert visits for own sites" ON visits;
DROP POLICY IF EXISTS "Users can update visits for own sites" ON visits;
DROP POLICY IF EXISTS "Users can delete visits for own sites" ON visits;

CREATE POLICY "Users can view visits for own sites"
  ON visits FOR SELECT
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'user_id'
    )
  );

CREATE POLICY "Users can insert visits for own sites"
  ON visits FOR INSERT
  TO authenticated
  WITH CHECK (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'user_id'
    )
  );

CREATE POLICY "Users can update visits for own sites"
  ON visits FOR UPDATE
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'user_id'
    )
  )
  WITH CHECK (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'user_id'
    )
  );

CREATE POLICY "Users can delete visits for own sites"
  ON visits FOR DELETE
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'user_id'
    )
  );

-- Drop and recreate policies for utm_mappings
DROP POLICY IF EXISTS "Users can view utm_mappings for own sites" ON utm_mappings;
DROP POLICY IF EXISTS "Users can insert utm_mappings for own sites" ON utm_mappings;
DROP POLICY IF EXISTS "Users can update utm_mappings for own sites" ON utm_mappings;
DROP POLICY IF EXISTS "Users can delete utm_mappings for own sites" ON utm_mappings;

CREATE POLICY "Users can view utm_mappings for own sites"
  ON utm_mappings FOR SELECT
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'user_id'
    )
  );

CREATE POLICY "Users can insert utm_mappings for own sites"
  ON utm_mappings FOR INSERT
  TO authenticated
  WITH CHECK (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'user_id'
    )
  );

CREATE POLICY "Users can update utm_mappings for own sites"
  ON utm_mappings FOR UPDATE
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'user_id'
    )
  )
  WITH CHECK (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'user_id'
    )
  );

CREATE POLICY "Users can delete utm_mappings for own sites"
  ON utm_mappings FOR DELETE
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'user_id'
    )
  );

-- Drop and recreate policies for site_settings
DROP POLICY IF EXISTS "Users can view settings for own sites" ON site_settings;
DROP POLICY IF EXISTS "Users can insert settings for own sites" ON site_settings;
DROP POLICY IF EXISTS "Users can update settings for own sites" ON site_settings;

CREATE POLICY "Users can view settings for own sites"
  ON site_settings FOR SELECT
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'user_id'
    )
  );

CREATE POLICY "Users can insert settings for own sites"
  ON site_settings FOR INSERT
  TO authenticated
  WITH CHECK (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'user_id'
    )
  );

CREATE POLICY "Users can update settings for own sites"
  ON site_settings FOR UPDATE
  TO authenticated
  USING (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'user_id'
    )
  )
  WITH CHECK (
    site_id IN (
      SELECT s.site_id FROM sites s
      INNER JOIN tenants t ON s.tenant_id = t.id
      WHERE t.clerk_user_id = auth.jwt()->>'user_id'
    )
  );