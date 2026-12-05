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
}

export const FAKE_PLATFORM_MISSING_SCOPE: string = 'insufficient_scope'

export const FAKE_PLATFORM_BEYOND_CALLER: string = 'beyond_caller_authority'

export const FAKE_PLATFORM_CONTENT_SCOPE: string = 'threads:read'

export const FAKE_PLATFORM_SIGN_USES: KeyUsage[] = ['sign']

export const FAKE_PLATFORM_ONE: string = 'one'

export const FAKE_PLATFORM_ALL: string = 'all'

export const FAKE_PLATFORM_BATCH: string = 'batch'

export const FAKE_PLATFORM_PAGE: number = 20
