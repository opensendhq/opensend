import type {
  CloudflareAccessPaths,
  GithubApiPaths,
  GoogleDnsPaths,
  Ip2GeoPaths,
  ResendApiPaths,
  TurnstilePaths,
} from '#api/types/interfaces/vendor-paths'

export const GOOGLE_DNS_PATHS: GoogleDnsPaths = {
  RESOLVE: '/resolve',
}

export const GITHUB_API_PATHS: GithubApiPaths = {
  REPOSITORY: '/repos/:owner/:repo',
}

export const TURNSTILE_PATHS: TurnstilePaths = {
  SITEVERIFY: '/turnstile/v0/siteverify',
  SCRIPT: '/turnstile/v0/api.js',
}

export const IP2GEO_PATHS: Ip2GeoPaths = {
  CONVERT: '/convert',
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
  EVENTS: '/events',
}
