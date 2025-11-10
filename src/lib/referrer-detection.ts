export interface ReferrerSource {
  source: string;
  category: string;
}

interface ReferrerPattern {
  domains: string[];
  source: string;
  category: string;
  requiresQueryParam?: string;
}

const REFERRER_PATTERNS: ReferrerPattern[] = [
  {
    domains: ['chat.openai.com', 'chatgpt.com'],
    source: 'ChatGPT',
    category: 'AI Chat Interfaces',
  },
  {
    domains: ['claude.ai'],
    source: 'Claude.ai',
    category: 'AI Chat Interfaces',
  },
  {
    domains: ['perplexity.ai'],
    source: 'Perplexity AI',
    category: 'AI Chat Interfaces',
  },
  {
    domains: ['gemini.google.com', 'bard.google.com'],
    source: 'Google Gemini',
    category: 'AI Chat Interfaces',
  },
  {
    domains: ['bing.com/chat', 'copilot.microsoft.com'],
    source: 'Bing AI Chat',
    category: 'AI Chat Interfaces',
  },
  {
    domains: ['meta.ai'],
    source: 'Meta AI',
    category: 'AI Chat Interfaces',
  },
  {
    domains: ['pi.ai'],
    source: 'Pi by Inflection',
    category: 'AI Chat Interfaces',
  },
  {
    domains: ['cohere.com'],
    source: 'Cohere',
    category: 'AI Chat Interfaces',
  },
  {
    domains: ['poe.com'],
    source: 'Poe AI',
    category: 'AI Chat Interfaces',
  },
  {
    domains: ['character.ai', 'beta.character.ai'],
    source: 'Character.AI',
    category: 'AI Chat Interfaces',
  },
  {
    domains: ['you.com'],
    source: 'You.com AI',
    category: 'AI Chat Interfaces',
  },

  {
    domains: ['google.com', 'google.ca', 'google.co.uk', 'google.de', 'google.fr', 'google.es', 'google.it', 'google.com.au', 'google.co.jp', 'google.co.in'],
    source: 'Google Search',
    category: 'Search Engines',
    requiresQueryParam: 'q',
  },
  {
    domains: ['bing.com'],
    source: 'Bing Search',
    category: 'Search Engines',
    requiresQueryParam: 'q',
  },
  {
    domains: ['duckduckgo.com'],
    source: 'DuckDuckGo Search',
    category: 'Search Engines',
    requiresQueryParam: 'q',
  },
  {
    domains: ['yahoo.com', 'search.yahoo.com'],
    source: 'Yahoo Search',
    category: 'Search Engines',
    requiresQueryParam: 'p',
  },
  {
    domains: ['yandex.com', 'yandex.ru'],
    source: 'Yandex Search',
    category: 'Search Engines',
    requiresQueryParam: 'text',
  },
  {
    domains: ['baidu.com'],
    source: 'Baidu Search',
    category: 'Search Engines',
    requiresQueryParam: 'wd',
  },
  {
    domains: ['ecosia.org'],
    source: 'Ecosia Search',
    category: 'Search Engines',
  },
  {
    domains: ['qwant.com'],
    source: 'Qwant Search',
    category: 'Search Engines',
  },

  {
    domains: ['facebook.com', 'fb.com', 'm.facebook.com'],
    source: 'Facebook',
    category: 'Social Media',
  },
  {
    domains: ['twitter.com', 'x.com', 't.co'],
    source: 'Twitter/X',
    category: 'Social Media',
  },
  {
    domains: ['linkedin.com', 'lnkd.in'],
    source: 'LinkedIn',
    category: 'Social Media',
  },
  {
    domains: ['instagram.com'],
    source: 'Instagram',
    category: 'Social Media',
  },
  {
    domains: ['reddit.com'],
    source: 'Reddit',
    category: 'Social Media',
  },
  {
    domains: ['pinterest.com', 'pin.it'],
    source: 'Pinterest',
    category: 'Social Media',
  },
  {
    domains: ['tiktok.com'],
    source: 'TikTok',
    category: 'Social Media',
  },
  {
    domains: ['youtube.com', 'youtu.be'],
    source: 'YouTube',
    category: 'Social Media',
  },
  {
    domains: ['snapchat.com'],
    source: 'Snapchat',
    category: 'Social Media',
  },
  {
    domains: ['tumblr.com'],
    source: 'Tumblr',
    category: 'Social Media',
  },

  {
    domains: ['web.whatsapp.com', 'whatsapp.com'],
    source: 'WhatsApp',
    category: 'Messaging Platforms',
  },
  {
    domains: ['t.me', 'telegram.org', 'web.telegram.org'],
    source: 'Telegram',
    category: 'Messaging Platforms',
  },
  {
    domains: ['discord.com', 'discord.gg'],
    source: 'Discord',
    category: 'Messaging Platforms',
  },
  {
    domains: ['slack.com'],
    source: 'Slack',
    category: 'Messaging Platforms',
  },
  {
    domains: ['teams.microsoft.com'],
    source: 'Microsoft Teams',
    category: 'Messaging Platforms',
  },

  {
    domains: ['mail.google.com', 'gmail.com'],
    source: 'Gmail',
    category: 'Email',
  },
  {
    domains: ['outlook.com', 'outlook.office.com', 'outlook.live.com'],
    source: 'Outlook',
    category: 'Email',
  },
  {
    domains: ['mail.yahoo.com'],
    source: 'Yahoo Mail',
    category: 'Email',
  },
];

function extractDomain(url: string): string | null {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

function hasQueryParam(url: string, param: string): boolean {
  try {
    const urlObj = new URL(url);
    return urlObj.searchParams.has(param) || urlObj.searchParams.has('query');
  } catch {
    return false;
  }
}

export function parseReferrerSource(referrerUrl: string, ownDomain?: string): ReferrerSource | null {
  if (!referrerUrl || referrerUrl.trim() === '') {
    return null;
  }

  const domain = extractDomain(referrerUrl);
  if (!domain) {
    return null;
  }

  if (ownDomain && domain === ownDomain.replace(/^www\./, '')) {
    return null;
  }

  for (const pattern of REFERRER_PATTERNS) {
    for (const patternDomain of pattern.domains) {
      if (domain === patternDomain || domain.endsWith(`.${patternDomain}`)) {
        if (pattern.requiresQueryParam && !hasQueryParam(referrerUrl, pattern.requiresQueryParam)) {
          continue;
        }
        return {
          source: pattern.source,
          category: pattern.category,
        };
      }
    }
  }

  return {
    source: domain,
    category: 'Other Sources',
  };
}
