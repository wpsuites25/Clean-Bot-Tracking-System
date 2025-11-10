export interface Site {
  id: string;
  tenant_id: string;
  site_id: string;
  domain: string;
  name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Visit {
  id: number;
  site_id: string;
  visit_type: 'bot_crawler' | 'human_referral';
  bot_name: string | null;
  bot_category: string | null;
  referrer_source: string | null;
  referrer_category: string | null;
  referrer_url: string | null;
  user_agent: string;
  page_url: string;
  page_title: string | null;
  ip_address: string | null;
  visit_time: string;
  is_first_visit: boolean;
  correlation_id: string | null;
  created_at: string;
}

export interface UTMMapping {
  id: string;
  site_id: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  label: string;
  created_at: string;
  updated_at: string;
}

export interface SiteSettings {
  site_id: string;
  retention_days: number;
  timezone: string;
  created_at: string;
  updated_at: string;
}

export interface Tenant {
  id: string;
  clerk_user_id: string;
  clerk_org_id: string | null;
  email: string;
  name: string;
  subscription_status: string;
  subscription_tier: string;
  stripe_customer_id: string | null;
  trial_ends_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  total_visits: number;
  bot_crawls: number;
  human_referrals: number;
  ai_correlations: number;
  unique_bots: number;
  unique_referrers: number;
}

export interface BotStats {
  bot_name: string;
  bot_category: string;
  visit_count: number;
  first_seen: string;
  last_seen: string;
}

export interface ReferrerStats {
  referrer_source: string;
  referrer_category: string;
  visit_count: number;
  first_seen: string;
  last_seen: string;
}

export interface CorrelationData {
  correlation_id: string;
  bot_name: string;
  referrer_source: string;
  bot_visits: number;
  human_visits: number;
  first_activity: string;
  last_activity: string;
}
