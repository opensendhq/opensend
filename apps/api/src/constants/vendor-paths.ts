import type {
  ClarityPaths,
  CloudflareAccessPaths,
  GithubApiPaths,
  GithubWebPaths,
  GoogleDnsPaths,
  GoogleTagPaths,
  HotjarPaths,
  IncidentIoPaths,
  IndexNowPaths,
  Ip2GeoPaths,
  OpenEmailApiPaths,
  PolarApiPaths,
  ResendApiPaths,
  SocialSharePaths,
  TurnstilePaths,
} from '#api/types/interfaces/vendor-paths'

export const GOOGLE_DNS_PATHS: GoogleDnsPaths = {
  RESOLVE: '/resolve',
}

export const GITHUB_API_PATHS: GithubApiPaths = {
  REPOSITORY: '/repos/:owner/:repo',
}

export const GITHUB_WEB_PATHS: GithubWebPaths = {
  FILE: '/blob/main/:file',
  DEPLOY_FILE: '/blob/main/apps/server/deploy/:file',
  NEW_ISSUE: '/issues/new/choose',
  SECURITY_POLICY: '/security/policy',
}

export const TURNSTILE_PATHS: TurnstilePaths = {
  SITEVERIFY: '/turnstile/v0/siteverify',
  SCRIPT: '/turnstile/v0/api.js',
}

export const IP2GEO_PATHS: Ip2GeoPaths = {
  CONVERT: '/convert',
}

export const POLAR_API_PATHS: PolarApiPaths = {
  ORDERS: '/v1/orders/',
  SUBSCRIPTIONS: '/v1/subscriptions/',
  CUSTOMER_EXTERNAL: '/v1/customers/external/:id',
}

export const CLOUDFLARE_ACCESS_PATHS: CloudflareAccessPaths = {
  CERTS: '/cdn-cgi/access/certs',
}

export const RESEND_API_PATHS: ResendApiPaths = {
  API_KEYS: '/api-keys',
  DOMAINS: '/domains',
  SUPPRESSIONS: '/suppressions',
  SEGMENTS: '/segments',
  SEGMENT_CONTACTS: '/segments/:id/contacts',
  CONTACTS: '/contacts',
  CONTACT: '/contacts/:id',
  CONTACT_TOPICS: '/contacts/:id/topics',
  TEMPLATES: '/templates',
  TEMPLATE: '/templates/:id',
  BROADCASTS: '/broadcasts',
  BROADCAST: '/broadcasts/:id',
  WEBHOOKS: '/webhooks',
  WEBHOOK: '/webhooks/:id',
  TOPICS: '/topics',
  CONTACT_PROPERTIES: '/contact-properties',
  AUTOMATIONS: '/automations',
  AUTOMATION: '/automations/:id',
  EVENTS: '/events',
  INBOXES: '/inboxes',
  INBOX: '/inboxes/:id',
  INBOX_LABELS: '/inboxes/:id/labels',
  INBOX_AGENT: '/inboxes/:id/agent',
}

export const GOOGLE_TAG_PATHS: GoogleTagPaths = {
  SCRIPT: '/gtag/js',
}

export const CLARITY_PATHS: ClarityPaths = {
  TAG: '/tag/:id',
}

export const HOTJAR_PATHS: HotjarPaths = {
  SCRIPT: '/c/hotjar-:id.js',
}

export const INCIDENT_IO_PATHS: IncidentIoPaths = {
  SUMMARY: '/api/v1/summary',
}

export const INDEX_NOW_PATHS: IndexNowPaths = {
  SUBMIT: '/indexnow',
}

export const OPEN_EMAIL_API_PATHS: OpenEmailApiPaths = {
  WHOAMI: '/api/v1/auth/whoami',
  ACCOUNT: '/api/v1/accounts/:accountId',
  ACCOUNT_SEND_USAGE: '/api/v1/accounts/:accountId/send-usage',
  ACCOUNT_LISTS: '/api/v1/accounts/:accountId/lists',
  ACCOUNT_LIST_ENTRIES: '/api/v1/accounts/:accountId/lists/:listId/entries',
  ACCOUNT_LIST_ENTRY: '/api/v1/accounts/:accountId/lists/:listId/entries/:pattern',
  DOMAINS: '/api/v1/domains',
  DOMAIN: '/api/v1/domains/:domain',
  DOMAIN_DNS_CHECK: '/api/v1/domains/:domain/dns/check',
  IDENTITIES: '/api/v1/identities',
  IDENTITY: '/api/v1/identities/:identityId',
  ROUTE: '/api/v1/routes/:address',
  PATTERNS: '/api/v1/patterns',
  PATTERN: '/api/v1/patterns/:patternId',
  MAILBOX_SEND: '/api/v1/mailboxes/:mailboxId/send',
  MAILBOX_SEND_USAGE: '/api/v1/mailboxes/:mailboxId/send-usage',
  MAILBOX_MESSAGE_WEBHOOK: '/api/v1/mailboxes/:mailboxId/message-webhook',
  MAILBOX_EVENT_WEBHOOK: '/api/v1/mailboxes/:mailboxId/event-webhook',
  MAILBOX_FILTERING: '/api/v1/mailboxes/:mailboxId/filtering',
  SUPPRESSIONS: '/api/v1/suppressions',
  SUPPRESSION: '/api/v1/suppressions/:address',
}

export const SOCIAL_SHARE_PATHS: SocialSharePaths = {
  X: '/intent/tweet',
  LINKEDIN: '/sharing/share-offsite/',
  FACEBOOK: '/sharer/sharer.php',
  REDDIT: '/submit',
  WHATSAPP: '/',
  HACKER_NEWS: '/submitlink',
}
