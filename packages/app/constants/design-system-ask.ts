import type {
  DesignSystemAskChat,
  DesignSystemAskReplies,
  DesignSystemAskTopic,
} from '@/types/interfaces/design-system-ask'
import { ASK_ROLES } from '@repo/ui/constants/ask'
import type { AskSuggestionData } from '@repo/ui/types/interfaces/ask'

export const DESIGN_SYSTEM_ASK_REPLIES: DesignSystemAskReplies = {
  BOUNCE: 'bounce',
  KEY: 'key',
  DOMAIN: 'domain',
  REPORT: 'report',
  FALLBACK: 'fallback',
}

export const DESIGN_SYSTEM_ASK_HOTKEY: string = 'mod+j'

export const DESIGN_SYSTEM_ASK_KEYS: string[] = ['mod', 'j']

export const DESIGN_SYSTEM_ASK_DELAY_MS: number = 900

export const DESIGN_SYSTEM_ASK_ACTION_MS: number = 800

export const DESIGN_SYSTEM_ASK_SUGGESTIONS: AskSuggestionData[] = [
  { id: DESIGN_SYSTEM_ASK_REPLIES.BOUNCE, label: 'Why did my last email bounce?' },
  { id: DESIGN_SYSTEM_ASK_REPLIES.KEY, label: 'Create an API key for production' },
  { id: DESIGN_SYSTEM_ASK_REPLIES.DOMAIN, label: 'Check the DNS records of mail.example.com' },
  { id: DESIGN_SYSTEM_ASK_REPLIES.REPORT, label: 'How many emails did I send this week?' },
]

export const DESIGN_SYSTEM_ASK_HISTORY: DesignSystemAskChat[] = [
  {
    id: 'chat-domain',
    title: 'Check the DNS records of mail.example.com',
    caption: 'Yesterday',
    entries: [
      {
        id: 'chat-domain-prompt',
        role: ASK_ROLES.USER,
        text: 'Check the DNS records of mail.example.com',
      },
      {
        id: 'chat-domain-answer',
        role: ASK_ROLES.ASSISTANT,
        reply: DESIGN_SYSTEM_ASK_REPLIES.DOMAIN,
      },
    ],
  },
  {
    id: 'chat-report',
    title: 'How many emails did I send this week?',
    caption: 'Monday',
    entries: [
      {
        id: 'chat-report-prompt',
        role: ASK_ROLES.USER,
        text: 'How many emails did I send this week?',
      },
      {
        id: 'chat-report-answer',
        role: ASK_ROLES.ASSISTANT,
        reply: DESIGN_SYSTEM_ASK_REPLIES.REPORT,
      },
    ],
  },
]

export const DESIGN_SYSTEM_ASK_RECENT_CAPTION: string = 'Just now'

export const DESIGN_SYSTEM_ASK_TOPICS: DesignSystemAskTopic[] = [
  { reply: DESIGN_SYSTEM_ASK_REPLIES.BOUNCE, words: ['bounce', 'bounced', 'failed', 'undelivered'] },
  { reply: DESIGN_SYSTEM_ASK_REPLIES.KEY, words: ['api key', 'key', 'token'] },
  { reply: DESIGN_SYSTEM_ASK_REPLIES.DOMAIN, words: ['dns', 'domain', 'record', 'dkim', 'spf'] },
  {
    reply: DESIGN_SYSTEM_ASK_REPLIES.REPORT,
    words: ['how many', 'this week', 'sent', 'metrics', 'volume'],
  },
]
