export interface BotPattern {
  name: string;
  category: string;
  pattern: RegExp;
}

export const BOT_PATTERNS: BotPattern[] = [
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

  { name: 'YouBot', category: 'Other AI Bots', pattern: /YouBot/i },
  { name: 'Applebot', category: 'Other AI Bots', pattern: /Applebot/i },
  { name: 'Bytespider', category: 'Other AI Bots', pattern: /Bytespider/i },
  { name: 'CCBot', category: 'Other AI Bots', pattern: /CCBot/i },
  { name: 'anthropic', category: 'Other AI Bots', pattern: /anthropic/i },
  { name: 'cohere-ai', category: 'Other AI Bots', pattern: /cohere-ai/i },
  { name: 'Diffbot', category: 'Other AI Bots', pattern: /Diffbot/i },
  { name: 'ImagesiftBot', category: 'Other AI Bots', pattern: /ImagesiftBot/i },
  { name: 'Omgilibot', category: 'Other AI Bots', pattern: /Omgilibot/i },
  { name: 'PerplexityBot', category: 'Other AI Bots', pattern: /PerplexityBot/i },
  { name: 'YouBot', category: 'Other AI Bots', pattern: /YouBot/i },

  { name: 'Bingbot', category: 'Search Engine Bots', pattern: /bingbot/i },
  { name: 'Slurp', category: 'Search Engine Bots', pattern: /Slurp/i },
  { name: 'DuckDuckBot', category: 'Search Engine Bots', pattern: /DuckDuckBot/i },
  { name: 'Baiduspider', category: 'Search Engine Bots', pattern: /Baiduspider/i },
  { name: 'YandexBot', category: 'Search Engine Bots', pattern: /YandexBot/i },
  { name: 'Sogou', category: 'Search Engine Bots', pattern: /Sogou/i },
  { name: 'Exabot', category: 'Search Engine Bots', pattern: /Exabot/i },

  { name: 'AhrefsBot', category: 'SEO & Monitoring Bots', pattern: /AhrefsBot/i },
  { name: 'SemrushBot', category: 'SEO & Monitoring Bots', pattern: /SemrushBot/i },
  { name: 'Screaming Frog', category: 'SEO & Monitoring Bots', pattern: /Screaming Frog/i },
  { name: 'MJ12bot', category: 'SEO & Monitoring Bots', pattern: /MJ12bot/i },
  { name: 'SEMrushBot', category: 'SEO & Monitoring Bots', pattern: /SEMrushBot/i },
  { name: 'DotBot', category: 'SEO & Monitoring Bots', pattern: /DotBot/i },
  { name: 'Rogerbot', category: 'SEO & Monitoring Bots', pattern: /rogerbot/i },
  { name: 'SiteAuditBot', category: 'SEO & Monitoring Bots', pattern: /SiteAuditBot/i },
  { name: 'LinkpadBot', category: 'SEO & Monitoring Bots', pattern: /LinkpadBot/i },
  { name: 'Uptimebot', category: 'SEO & Monitoring Bots', pattern: /Uptimebot/i },
  { name: 'StatusCake', category: 'SEO & Monitoring Bots', pattern: /StatusCake/i },
  { name: 'Pingdom', category: 'SEO & Monitoring Bots', pattern: /Pingdom/i },
  { name: 'UptimeRobot', category: 'SEO & Monitoring Bots', pattern: /UptimeRobot/i },

  { name: 'Slackbot', category: 'Social Media Bots', pattern: /Slackbot/i },
  { name: 'Twitterbot', category: 'Social Media Bots', pattern: /Twitterbot/i },
  { name: 'LinkedInBot', category: 'Social Media Bots', pattern: /LinkedInBot/i },
  { name: 'Pinterestbot', category: 'Social Media Bots', pattern: /Pinterestbot/i },
  { name: 'TelegramBot', category: 'Social Media Bots', pattern: /TelegramBot/i },
  { name: 'Discordbot', category: 'Social Media Bots', pattern: /Discordbot/i },
  { name: 'WhatsApp', category: 'Social Media Bots', pattern: /WhatsApp/i },

  { name: 'Qualys', category: 'Security & Compliance Bots', pattern: /Qualys/i },
  { name: 'Nessus', category: 'Security & Compliance Bots', pattern: /Nessus/i },
  { name: 'Nmap Scripting Engine', category: 'Security & Compliance Bots', pattern: /Nmap Scripting Engine/i },
  { name: 'masscan', category: 'Security & Compliance Bots', pattern: /masscan/i },

  { name: 'Mediapartners-Google', category: 'Ad & Verification Bots', pattern: /Mediapartners-Google/i },
  { name: 'AdIdxBot', category: 'Ad & Verification Bots', pattern: /AdIdxBot/i },
  { name: 'AdSense', category: 'Ad & Verification Bots', pattern: /AdSense/i },
];

export const GENERIC_BOT_PATTERNS: BotPattern[] = [
  { name: 'Generic Crawler', category: 'Generic Bots', pattern: /(?:crawler|crawling)/i },
  { name: 'Generic Spider', category: 'Generic Bots', pattern: /(?:spider|scraper)/i },
  { name: 'Generic Bot', category: 'Generic Bots', pattern: /(?:^bot|bot$|[\s\/]bot[\s\/])/i },
];

const BROWSER_INDICATORS = /Mozilla\/5\.0.*(?:Chrome|Safari|Firefox|Edge)/i;
const HEADLESS_INDICATORS = /headless|phantom|puppeteer|selenium/i;

export function detectBot(userAgent: string): { name: string; category: string } | null {
  if (!userAgent || userAgent.trim() === '') {
    return null;
  }

  for (const pattern of BOT_PATTERNS) {
    if (pattern.pattern.test(userAgent)) {
      return { name: pattern.name, category: pattern.category };
    }
  }

  const hasHeadlessIndicator = HEADLESS_INDICATORS.test(userAgent);
  if (hasHeadlessIndicator) {
    return { name: 'Headless Browser', category: 'Generic Bots' };
  }

  const hasBrowserIndicator = BROWSER_INDICATORS.test(userAgent);

  for (const pattern of GENERIC_BOT_PATTERNS) {
    if (pattern.pattern.test(userAgent)) {
      if (hasBrowserIndicator && !hasHeadlessIndicator) {
        continue;
      }
      return { name: pattern.name, category: pattern.category };
    }
  }

  return null;
}
