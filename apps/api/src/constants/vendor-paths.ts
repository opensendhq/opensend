import type {
  ClarityPaths,
  CloudflareAccessPaths,
  GithubApiPaths,
  GithubWebPaths,
  GoogleDnsPaths,
  GoogleTagPaths,
  HotjarPaths,
  IncidentIoPaths,
  Ip2GeoPaths,
  PolarApiPaths,
  ResendApiPaths,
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
