import { createHash } from 'crypto';

const AI_SERVICE_MAPPINGS: Record<string, string> = {
  'GPTBot': 'openai',
  'ChatGPT-User': 'openai',
  'OAI-SearchBot': 'openai',
  'ChatGPT': 'openai',

  'ClaudeBot': 'anthropic',
  'Claude-User': 'anthropic',
  'Claude-SearchBot': 'anthropic',
  'Claude-Web': 'anthropic',
  'Anthropic-AI': 'anthropic',
  'Claude.ai': 'anthropic',

  'PerplexityBot': 'perplexity',
  'Perplexity-User': 'perplexity',
  'Perplexity AI': 'perplexity',

  'Google-Extended': 'google_ai',
  'GoogleOther': 'google_ai',
  'Gemini-User': 'google_ai',
  'Gemini-Deep-Research': 'google_ai',
  'Bardbot': 'google_ai',
  'Google-CloudVertexBot': 'google_ai',
  'Google Gemini': 'google_ai',

  'Meta-ExternalAgent': 'meta',
  'FacebookBot': 'meta',
  'Llama-User': 'meta',
  'Meta AI': 'meta',

  'MistralAI-User': 'mistral',

  'YouBot': 'you',
  'You.com AI': 'you',

  'Bing AI Chat': 'bing_ai',
};

function normalizeAIService(identifier: string): string | null {
  for (const [key, service] of Object.entries(AI_SERVICE_MAPPINGS)) {
    if (key.toLowerCase() === identifier.toLowerCase()) {
      return service;
    }
  }

  return null;
}

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

function generateMD5(input: string): string {
  return createHash('md5').update(input).digest('hex');
}

export function generateCorrelationId(
  visitType: 'bot_crawler' | 'human_referral',
  identifier: string,
  date: Date = new Date()
): string | null {
  let service: string | null = null;

  if (visitType === 'bot_crawler') {
    service = normalizeAIService(identifier);
  } else if (visitType === 'human_referral') {
    service = normalizeAIService(identifier);
  }

  if (!service) {
    return null;
  }

  const dateStr = formatDate(date);
  const input = `${service}_${dateStr}`;

  return generateMD5(input);
}

export function isAIService(identifier: string): boolean {
  return normalizeAIService(identifier) !== null;
}
