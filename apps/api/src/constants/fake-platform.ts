export const FAKE_PLATFORM_OWNER_WORKSPACE: string = 'pw_owner'

export const FAKE_PLATFORM_OK: number = 200

export const FAKE_PLATFORM_SCOPES: Record<string, string> = {
  'POST workspaces': 'account:write',
  'DELETE workspaces': 'account:write',
  'POST keys': 'keys:manage',
  'GET webhooks': 'webhooks:read',
  'POST webhooks': 'webhooks:write',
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
}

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

export const FAKE_PLATFORM_RECIPIENT_FIELDS: string[] = ['to', 'cc', 'bcc']

export const FAKE_PLATFORM_ADDRESS: RegExp = /<([^>]+)>/

export const FAKE_PLATFORM_MISSING_SCOPE: string = 'insufficient_scope'

export const FAKE_PLATFORM_BEYOND_CALLER: string = 'beyond_caller_authority'

export const FAKE_PLATFORM_CONTENT_SCOPE: string = 'threads:read'

export const FAKE_PLATFORM_SIGN_USES: KeyUsage[] = ['sign']

export const FAKE_PLATFORM_ONE: string = 'one'

export const FAKE_PLATFORM_ALL: string = 'all'

export const FAKE_PLATFORM_BATCH: string = 'batch'

export const FAKE_PLATFORM_PAGE: number = 20
