export const FAKE_PLATFORM_OWNER_WORKSPACE: string = 'pw_owner'

export const FAKE_PLATFORM_OK: number = 200

export const FAKE_PLATFORM_SCOPES: Record<string, string> = {
  'POST profiles': 'profiles:write',
  'GET workspaces': 'account:read',
  'POST workspaces': 'account:write',
  'DELETE profiles': 'profiles:write',
  'DELETE workspaces': 'account:write',
  'POST keys': 'keys:manage',
  'GET webhooks': 'webhooks:read',
  'POST webhooks': 'webhooks:write',
  'DELETE webhooks': 'webhooks:write',
  'GET domains': 'domains:read',
  'POST domains': 'domains:write',
  'PATCH domains': 'domains:write',
  'DELETE domains': 'domains:write',
  'POST emails': 'emails:send',
  'PATCH emails': 'emails:send',
  'GET suppressions': 'settings:read',
  'POST suppressions': 'settings:write',
  'DELETE suppressions': 'settings:write',
  'GET analytics': 'emails:read',
  'PATCH keys': 'keys:manage',
  'PUT domains': 'domains:write',
  'GET dns-connections': 'domains:read',
  'POST dns-connections': 'domains:write',
  'DELETE dns-connections': 'domains:write',
}

export const FAKE_PLATFORM_DNS_START_URL: string = 'https://dash.cloudflare.com/oauth2/auth'

export const FAKE_PLATFORM_DNS_NAME_SERVERS: string[] = [
  'ada.ns.cloudflare.com',
  'bob.ns.cloudflare.com',
]

export const FAKE_PLATFORM_DNS_INCLUDE: string = 'include:platform.test'

export const FAKE_PLATFORM_DNS_ALL_TERM: RegExp = /\s[~?+-]all$/i

export const FAKE_PLATFORM_DNS_SPF: RegExp = /^"?v=spf1(\s|$)/i

export const FAKE_PLATFORM_DNS_ROUTING_HOST: RegExp = /(^|\.)mx\.cloudflare\.net\.?$/i

export const FAKE_PLATFORM_DNS_TRAILING_DOT: RegExp = /\.$/

export const FAKE_PLATFORM_SELF: string = 'self'

export const FAKE_PLATFORM_OWNER_KEY_ID: string = 'key_owner'

export const FAKE_PLATFORM_SENDING: string = 'sending'

export const FAKE_PLATFORM_ANALYTICS: string = 'sending_analytics'

export const FAKE_PLATFORM_PENDING: string = 'pending'

export const FAKE_PLATFORM_SOURCE: string = 'api'

export const FAKE_PLATFORM_SCHEDULED: string = 'scheduled'

export const FAKE_PLATFORM_QUEUED: string = 'queued'

export const FAKE_PLATFORM_STREAM: string = 'transactional'

export const FAKE_PLATFORM_TOP_SENDERS: number = 8

export const FAKE_PLATFORM_TAG_SEPARATOR: string = ':'

export const FAKE_PLATFORM_LIST_SEPARATOR: string = ','

export const FAKE_PLATFORM_HEADER_PREFIXES: string[] = ['x-', 'list-']

export const FAKE_PLATFORM_HEADERS_TAKEN: string[] = [
  'reply-to',
  'precedence',
  'auto-submitted',
  'importance',
  'priority',
  'feedback-id',
]

export const FAKE_PLATFORM_THREAD_HEADERS: string[] = ['in-reply-to', 'references']

export const FAKE_PLATFORM_RECIPIENT_FIELDS: string[] = ['to', 'cc', 'bcc']

export const FAKE_PLATFORM_ADDRESS: RegExp = /<([^>]+)>/

export const FAKE_PLATFORM_MISSING_SCOPE: string = 'insufficient_scope'

export const FAKE_PLATFORM_BEYOND_CALLER: string = 'beyond_caller_authority'

export const FAKE_PLATFORM_CONTENT_SCOPE: string = 'threads:read'

export const FAKE_PLATFORM_SIGN_USES: KeyUsage[] = ['sign']

export const FAKE_PLATFORM_ONE: string = 'one'

export const FAKE_PLATFORM_ALL: string = 'all'

export const FAKE_PLATFORM_BATCH: string = 'batch'

export const FAKE_PLATFORM_RAW: string = 'raw'

export const FAKE_PLATFORM_HEAD_END: string = '\r\n\r\n'

export const FAKE_PLATFORM_LINE_END: string = '\r\n'

export const FAKE_PLATFORM_FOLDS: RegExp = /\r\n[ \t]+/g

export const FAKE_PLATFORM_PAGE: number = 20
