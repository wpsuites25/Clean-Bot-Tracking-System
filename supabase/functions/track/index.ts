import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'npm:@supabase/supabase-js@2.77.0';
import { createHash } from 'node:crypto';

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface TrackingPayload {
  type: 'pageview' | 'event' | 'session_start' | 'session_end';
  site_id: string;
  session_id: string;
  visitor_id: string;
  user_agent: string;
  page_url: string;
  page_title?: string;
  referrer?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  event_type?: string;
  event_name?: string;
  element_id?: string;
  element_class?: string;
  element_text?: string;
  element_tag?: string;
  event_value?: number;
  metadata?: any;
  scroll_depth?: number;
  time_on_page?: number;
}

interface BotDetectionResult {
  name: string;
  category: string;
}

interface ReferrerResult {
  source: string;
  category: string;
  medium: string;
}

interface DeviceInfo {
  device_type: string;
  browser: string;
  os: string;
}

const BOT_PATTERNS = [
  { name: 'GPTBot', category: 'OpenAI Bots', pattern: /GPTBot/i },
  { name: 'ChatGPT-User', category: 'OpenAI Bots', pattern: /ChatGPT-User/i },
  { name: 'OAI-SearchBot', category: 'OpenAI Bots', pattern: /OAI-SearchBot/i },
  { name: 'MistralAI-User', category: 'OpenAI Bots', pattern: /MistralAI-User/i },
  { name: 'Google-Extended', category: 'Google AI & Search', pattern: /Google-Extended/i },
  { name: 'GoogleOther', category: 'Google AI & Search', pattern: /GoogleOther/i },
  { name: 'AdsBot-Google', category: 'Google AI & Search', pattern: /AdsBot-Google/i },
  { name: 'GoogleHypersonic', category: 'Google AI & Search', pattern: /GoogleHypersonic/i },
  { name: 'Googlebot', category: 'Google AI & Search', pattern: /Googlebot/i },
  { name: 'Bardbot', category: 'Google AI & Search', pattern: /Bardbot/i },
  { name: 'Google-CloudVertexBot', category: 'Google AI & Search', pattern: /Google-CloudVertexBot/i },
  { name: 'Gemini-User', category: 'Google AI & Search', pattern: /Gemini-User/i },
  { name: 'Gemini-Deep-Research', category: 'Google AI & Search', pattern: /Gemini-Deep-Research/i },
  { name: 'ClaudeBot', category: 'Anthropic (Claude) Bots', pattern: /ClaudeBot/i },
  { name: 'Claude-User', category: 'Anthropic (Claude) Bots', pattern: /Claude-User/i },
  { name: 'Claude-SearchBot', category: 'Anthropic (Claude) Bots', pattern: /Claude-SearchBot/i },
  { name: 'Claude-Web', category: 'Anthropic (Claude) Bots', pattern: /Claude-Web/i },
  { name: 'Anthropic-AI', category: 'Anthropic (Claude) Bots', pattern: /Anthropic-AI/i },
  { name: 'PerplexityBot', category: 'Perplexity Bots', pattern: /PerplexityBot/i },
  { name: 'Perplexity-User', category: 'Perplexity Bots', pattern: /Perplexity-User/i },
  { name: 'Meta-ExternalAgent', category: 'Meta AI Bots', pattern: /Meta-ExternalAgent/i },
  { name: 'FacebookBot', category: 'Meta AI Bots', pattern: /FacebookBot/i },
  { name: 'Llama-User', category: 'Meta AI Bots', pattern: /Llama-User/i },
  { name: 'Bingbot', category: 'Search Engine Bots', pattern: /bingbot/i },
  { name: 'Slurp', category: 'Search Engine Bots', pattern: /Slurp/i },
  { name: 'DuckDuckBot', category: 'Search Engine Bots', pattern: /DuckDuckBot/i },
  { name: 'Baiduspider', category: 'Search Engine Bots', pattern: /Baiduspider/i },
  { name: 'YandexBot', category: 'Search Engine Bots', pattern: /YandexBot/i },
  { name: 'AhrefsBot', category: 'SEO & Monitoring Bots', pattern: /AhrefsBot/i },
  { name: 'SemrushBot', category: 'SEO & Monitoring Bots', pattern: /SemrushBot/i },
  { name: 'MJ12bot', category: 'SEO & Monitoring Bots', pattern: /MJ12bot/i },
  { name: 'UptimeRobot', category: 'SEO & Monitoring Bots', pattern: /UptimeRobot/i },
];

const GENERIC_BOT_PATTERNS = [
  { name: 'Generic Crawler', category: 'Generic Bots', pattern: /(?:crawler|crawling)/i },
  { name: 'Generic Spider', category: 'Generic Bots', pattern: /(?:spider|scraper)/i },
  { name: 'Generic Bot', category: 'Generic Bots', pattern: /(?:^bot|bot$|[\s\/]bot[\s\/])/i },
];

const BROWSER_INDICATORS = /Mozilla\/5\.0.*(?:Chrome|Safari|Firefox|Edge)/i;
const HEADLESS_INDICATORS = /headless|phantom|puppeteer|selenium/i;

function detectBot(userAgent: string): BotDetectionResult | null {
  if (!userAgent || userAgent.trim() === '') {
    return null;
  }

  for (const pattern of BOT_PATTERNS) {
    if (pattern.pattern.test(userAgent)) {
      return { name: pattern.name, category: pattern.category };
    }
  }

  const hasHeadless = HEADLESS_INDICATORS.test(userAgent);
  if (hasHeadless) {
    return { name: 'Headless Browser', category: 'Generic Bots' };
  }

  const hasBrowser = BROWSER_INDICATORS.test(userAgent);

  for (const pattern of GENERIC_BOT_PATTERNS) {
    if (pattern.pattern.test(userAgent)) {
      if (hasBrowser && !hasHeadless) {
        continue;
      }
      return { name: pattern.name, category: pattern.category };
    }
  }

  return null;
}

const REFERRER_PATTERNS = [
  { domains: ['chat.openai.com', 'chatgpt.com'], source: 'ChatGPT', category: 'AI Chat Interfaces', medium: 'referral' },
  { domains: ['claude.ai'], source: 'Claude.ai', category: 'AI Chat Interfaces', medium: 'referral' },
  { domains: ['perplexity.ai'], source: 'Perplexity AI', category: 'AI Chat Interfaces', medium: 'referral' },
  { domains: ['gemini.google.com', 'bard.google.com'], source: 'Google Gemini', category: 'AI Chat Interfaces', medium: 'referral' },
  { domains: ['google.com', 'google.ca', 'google.co.uk'], source: 'Google', category: 'Search Engines', medium: 'organic', requiresQuery: true },
  { domains: ['bing.com'], source: 'Bing', category: 'Search Engines', medium: 'organic', requiresQuery: true },
  { domains: ['duckduckgo.com'], source: 'DuckDuckGo', category: 'Search Engines', medium: 'organic' },
  { domains: ['facebook.com', 'fb.com'], source: 'Facebook', category: 'Social Media', medium: 'social' },
  { domains: ['twitter.com', 'x.com'], source: 'Twitter', category: 'Social Media', medium: 'social' },
  { domains: ['linkedin.com'], source: 'LinkedIn', category: 'Social Media', medium: 'social' },
  { domains: ['reddit.com'], source: 'Reddit', category: 'Social Media', medium: 'social' },
  { domains: ['instagram.com'], source: 'Instagram', category: 'Social Media', medium: 'social' },
  { domains: ['youtube.com'], source: 'YouTube', category: 'Social Media', medium: 'social' },
  { domains: ['tiktok.com'], source: 'TikTok', category: 'Social Media', medium: 'social' },
];

function parseReferrer(referrerUrl: string): ReferrerResult | null {
  if (!referrerUrl) return null;

  try {
    const url = new URL(referrerUrl);
    const domain = url.hostname.replace(/^www\./, '');

    for (const pattern of REFERRER_PATTERNS) {
      for (const patternDomain of pattern.domains) {
        if (domain === patternDomain || domain.endsWith(`.${patternDomain}`)) {
          if (pattern.requiresQuery && !url.searchParams.has('q') && !url.searchParams.has('query')) {
            continue;
          }
          return { source: pattern.source, category: pattern.category, medium: pattern.medium };
        }
      }
    }

    return { source: domain, category: 'Other Sources', medium: 'referral' };
  } catch {
    return null;
  }
}

function parseDeviceInfo(userAgent: string): DeviceInfo {
  let device_type = 'desktop';
  let browser = 'Unknown';
  let os = 'Unknown';

  if (/mobile|android|iphone|ipad|ipod/i.test(userAgent)) {
    device_type = /ipad|tablet/i.test(userAgent) ? 'tablet' : 'mobile';
  }

  if (/chrome/i.test(userAgent) && !/edg/i.test(userAgent)) browser = 'Chrome';
  else if (/safari/i.test(userAgent) && !/chrome/i.test(userAgent)) browser = 'Safari';
  else if (/firefox/i.test(userAgent)) browser = 'Firefox';
  else if (/edg/i.test(userAgent)) browser = 'Edge';

  if (/windows/i.test(userAgent)) os = 'Windows';
  else if (/mac os/i.test(userAgent)) os = 'macOS';
  else if (/linux/i.test(userAgent)) os = 'Linux';
  else if (/android/i.test(userAgent)) os = 'Android';
  else if (/ios|iphone|ipad/i.test(userAgent)) os = 'iOS';

  return { device_type, browser, os };
}

function determineTrafficType(
  referrer: string | undefined,
  utmSource: string | undefined,
  utmMedium: string | undefined,
  referrerResult: ReferrerResult | null,
  isBot: boolean
): string {
  if (isBot) return 'bot';
  if (utmMedium) {
    if (['cpc', 'ppc', 'paid'].includes(utmMedium.toLowerCase())) return 'paid';
    if (utmMedium.toLowerCase() === 'email') return 'email';
    if (utmMedium.toLowerCase() === 'social') return 'social';
  }
  if (referrerResult) {
    if (referrerResult.medium === 'organic') return 'organic';
    if (referrerResult.medium === 'social') return 'social';
    return 'referral';
  }
  if (!referrer || referrer === '') return 'direct';
  return 'referral';
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const payload: TrackingPayload = await req.json();
    const {
      type,
      site_id,
      session_id,
      visitor_id,
      user_agent,
      page_url,
      page_title,
      referrer,
      utm_source,
      utm_medium,
      utm_campaign,
      utm_term,
      utm_content,
      event_type,
      event_name,
      element_id,
      element_class,
      element_text,
      element_tag,
      event_value,
      metadata,
      scroll_depth,
      time_on_page,
    } = payload;

    if (!site_id || !session_id || !visitor_id || !user_agent || !page_url) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: site, error: siteError } = await supabase
      .from('sites')
      .select('site_id, is_active')
      .eq('site_id', site_id)
      .maybeSingle();

    if (siteError || !site || !site.is_active) {
      return new Response(JSON.stringify({ error: 'Invalid or inactive site' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const botResult = detectBot(user_agent);
    const referrerResult = referrer ? parseReferrer(referrer) : null;
    const deviceInfo = parseDeviceInfo(user_agent);
    const trafficType = determineTrafficType(referrer, utm_source, utm_medium, referrerResult, !!botResult);
    const now = new Date();

    if (type === 'session_start' || type === 'pageview') {
      const { data: existingSession } = await supabase
        .from('sessions')
        .select('id')
        .eq('session_id', session_id)
        .maybeSingle();

      if (!existingSession) {
        const sessionData = {
          site_id,
          session_id,
          visitor_id,
          started_at: now.toISOString(),
          last_activity: now.toISOString(),
          entry_page: page_url,
          user_agent,
          referrer_source: referrerResult?.source || utm_source || null,
          referrer_medium: referrerResult?.medium || utm_medium || (referrer ? 'referral' : 'direct'),
          referrer_campaign: utm_campaign || null,
          utm_source: utm_source || null,
          utm_medium: utm_medium || null,
          utm_campaign: utm_campaign || null,
          utm_term: utm_term || null,
          utm_content: utm_content || null,
          is_bot: !!botResult,
          bot_name: botResult?.name || null,
          device_type: deviceInfo.device_type,
          browser: deviceInfo.browser,
          os: deviceInfo.os,
          page_views: 1,
          events_count: 0,
        };

        await supabase.from('sessions').insert(sessionData);
      } else {
        await supabase
          .from('sessions')
          .update({
            last_activity: now.toISOString(),
            page_views: supabase.rpc('increment', { row_id: existingSession.id, column_name: 'page_views' }),
            exit_page: page_url,
          })
          .eq('id', existingSession.id);
      }
    }

    if (type === 'pageview') {
      const { data: session } = await supabase
        .from('sessions')
        .select('id')
        .eq('session_id', session_id)
        .maybeSingle();

      const pagePath = new URL(page_url).pathname;

      await supabase.from('page_views').insert({
        session_id: session?.id || null,
        site_id,
        visitor_id,
        page_url,
        page_title: page_title || null,
        page_path: pagePath,
        viewed_at: now.toISOString(),
        time_on_page: time_on_page || null,
        scroll_depth: scroll_depth || null,
        referrer: referrer || null,
      });

      await supabase.from('visits').insert({
        site_id,
        session_id,
        visitor_id,
        user_agent,
        page_url,
        page_title: page_title || null,
        visit_time: now.toISOString(),
        visit_type: botResult ? 'bot_crawler' : 'human_referral',
        bot_name: botResult?.name || null,
        bot_category: botResult?.category || null,
        referrer_source: referrerResult?.source || utm_source || null,
        referrer_category: referrerResult?.category || null,
        referrer_url: referrer || null,
        traffic_type: trafficType,
        device_type: deviceInfo.device_type,
        browser: deviceInfo.browser,
        os: deviceInfo.os,
        is_first_visit: false,
      });
    }

    if (type === 'event') {
      const { data: session } = await supabase
        .from('sessions')
        .select('id')
        .eq('session_id', session_id)
        .maybeSingle();

      await supabase.from('events').insert({
        session_id: session?.id || null,
        site_id,
        visitor_id,
        event_type: event_type || 'custom',
        event_name: event_name || null,
        page_url,
        element_id: element_id || null,
        element_class: element_class || null,
        element_text: element_text || null,
        element_tag: element_tag || null,
        event_value: event_value || null,
        metadata: metadata || null,
        occurred_at: now.toISOString(),
      });

      if (session) {
        await supabase
          .from('sessions')
          .update({
            last_activity: now.toISOString(),
            events_count: supabase.rpc('increment', { row_id: session.id, column_name: 'events_count' }),
          })
          .eq('id', session.id);
      }
    }

    if (type === 'session_end') {
      const { data: session } = await supabase
        .from('sessions')
        .select('id, started_at')
        .eq('session_id', session_id)
        .maybeSingle();

      if (session) {
        const duration = Math.floor((now.getTime() - new Date(session.started_at).getTime()) / 1000);
        await supabase
          .from('sessions')
          .update({
            ended_at: now.toISOString(),
            duration_seconds: duration,
          })
          .eq('id', session.id);
      }
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error', details: String(error) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});