export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      tenants: {
        Row: {
          id: string
          clerk_user_id: string
          clerk_org_id: string | null
          email: string
          name: string
          subscription_status: string
          subscription_tier: string
          stripe_customer_id: string | null
          trial_ends_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          clerk_user_id: string
          clerk_org_id?: string | null
          email: string
          name: string
          subscription_status?: string
          subscription_tier?: string
          stripe_customer_id?: string | null
          trial_ends_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          clerk_user_id?: string
          clerk_org_id?: string | null
          email?: string
          name?: string
          subscription_status?: string
          subscription_tier?: string
          stripe_customer_id?: string | null
          trial_ends_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      sites: {
        Row: {
          id: string
          tenant_id: string
          site_id: string
          domain: string
          name: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          site_id: string
          domain: string
          name: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          site_id?: string
          domain?: string
          name?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      visits: {
        Row: {
          id: number
          site_id: string
          visit_type: 'bot_crawler' | 'human_referral'
          bot_name: string | null
          bot_category: string | null
          referrer_source: string | null
          referrer_category: string | null
          referrer_url: string | null
          user_agent: string
          page_url: string
          page_title: string | null
          ip_address: string | null
          visit_time: string
          is_first_visit: boolean
          correlation_id: string | null
          created_at: string
        }
        Insert: {
          id?: number
          site_id: string
          visit_type: 'bot_crawler' | 'human_referral'
          bot_name?: string | null
          bot_category?: string | null
          referrer_source?: string | null
          referrer_category?: string | null
          referrer_url?: string | null
          user_agent: string
          page_url: string
          page_title?: string | null
          ip_address?: string | null
          visit_time?: string
          is_first_visit?: boolean
          correlation_id?: string | null
          created_at?: string
        }
        Update: {
          id?: number
          site_id?: string
          visit_type?: 'bot_crawler' | 'human_referral'
          bot_name?: string | null
          bot_category?: string | null
          referrer_source?: string | null
          referrer_category?: string | null
          referrer_url?: string | null
          user_agent?: string
          page_url?: string
          page_title?: string | null
          ip_address?: string | null
          visit_time?: string
          is_first_visit?: boolean
          correlation_id?: string | null
          created_at?: string
        }
      }
      utm_mappings: {
        Row: {
          id: string
          site_id: string
          utm_source: string
          utm_medium: string
          utm_campaign: string
          label: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          site_id: string
          utm_source?: string
          utm_medium?: string
          utm_campaign?: string
          label: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          site_id?: string
          utm_source?: string
          utm_medium?: string
          utm_campaign?: string
          label?: string
          created_at?: string
          updated_at?: string
        }
      }
      site_settings: {
        Row: {
          site_id: string
          retention_days: number
          timezone: string
          created_at: string
          updated_at: string
        }
        Insert: {
          site_id: string
          retention_days?: number
          timezone?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          site_id?: string
          retention_days?: number
          timezone?: string
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
