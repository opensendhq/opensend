export interface GoogleDnsPaths {
  RESOLVE: '/resolve'
}

export interface GithubApiPaths {
  REPOSITORY: '/repos/:owner/:repo'
}

export interface TurnstilePaths {
  SITEVERIFY: '/turnstile/v0/siteverify'
  SCRIPT: '/turnstile/v0/api.js'
}

export interface Ip2GeoPaths {
  CONVERT: '/convert'
}

export interface CloudflareAccessPaths {
  CERTS: '/cdn-cgi/access/certs'
}

export interface ResendApiPaths {
  API_KEYS: '/api-keys'
  DOMAINS: '/domains'
  SUPPRESSIONS: '/suppressions'
  SEGMENTS: '/segments'
  SEGMENT_CONTACTS: '/segments/:id/contacts'
  CONTACTS: '/contacts'
  CONTACT: '/contacts/:id'
  CONTACT_TOPICS: '/contacts/:id/topics'
  TEMPLATES: '/templates'
  TEMPLATE: '/templates/:id'
  BROADCASTS: '/broadcasts'
  BROADCAST: '/broadcasts/:id'
  WEBHOOKS: '/webhooks'
  WEBHOOK: '/webhooks/:id'
  TOPICS: '/topics'
  CONTACT_PROPERTIES: '/contact-properties'
  AUTOMATIONS: '/automations'
  EVENTS: '/events'
}
