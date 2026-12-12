export interface GoogleDnsPaths {
  RESOLVE: '/resolve'
}

export interface GithubApiPaths {
  REPOSITORY: '/repos/:owner/:repo'
}

export interface GithubWebPaths {
  FILE: '/blob/main/:file'
  NEW_ISSUE: '/issues/new/choose'
  SECURITY_POLICY: '/security/policy'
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
  AUTOMATION: '/automations/:id'
  EVENTS: '/events'
}

export interface PolarApiPaths {
  ORDERS: '/v1/orders/'
  SUBSCRIPTIONS: '/v1/subscriptions/'
  CUSTOMER_EXTERNAL: '/v1/customers/external/:id'
}

export interface GoogleTagPaths {
  SCRIPT: '/gtag/js'
}

export interface ClarityPaths {
  TAG: '/tag/:id'
}

export interface HotjarPaths {
  SCRIPT: '/c/hotjar-:id.js'
}

export interface IncidentIoPaths {
  SUMMARY: '/api/v1/summary'
}
