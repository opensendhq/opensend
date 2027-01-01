export interface GoogleDnsPaths {
  RESOLVE: '/resolve'
}

export interface GithubApiPaths {
  REPOSITORY: '/repos/:owner/:repo'
}

export interface GithubWebPaths {
  FILE: '/blob/main/:file'
  DEPLOY_FILE: '/blob/main/apps/server/deploy/:file'
  DEPLOY_SCRIPT: '/raw/main/apps/server/deploy/:file'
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
  INBOXES: '/inboxes'
  INBOX: '/inboxes/:id'
  INBOX_LABELS: '/inboxes/:id/labels'
  INBOX_AGENT: '/inboxes/:id/agent'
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

export interface IndexNowPaths {
  SUBMIT: '/indexnow'
}

export interface OpenEmailApiPaths {
  WHOAMI: '/api/v1/auth/whoami'
  ACCOUNT: '/api/v1/accounts/:accountId'
  ACCOUNT_SEND_USAGE: '/api/v1/accounts/:accountId/send-usage'
  ACCOUNT_LISTS: '/api/v1/accounts/:accountId/lists'
  ACCOUNT_LIST_ENTRIES: '/api/v1/accounts/:accountId/lists/:listId/entries'
  ACCOUNT_LIST_ENTRIES_BATCH: '/api/v1/accounts/:accountId/lists/:listId/entries/batch'
  ACCOUNT_LIST_ENTRY: '/api/v1/accounts/:accountId/lists/:listId/entries/:pattern'
  DOMAINS: '/api/v1/domains'
  DOMAIN: '/api/v1/domains/:domain'
  DOMAIN_DNS_CHECK: '/api/v1/domains/:domain/dns/check'
  IDENTITIES: '/api/v1/identities'
  IDENTITY: '/api/v1/identities/:identityId'
  ROUTE: '/api/v1/routes/:address'
  PATTERNS: '/api/v1/patterns'
  PATTERN: '/api/v1/patterns/:patternId'
  MAILBOX_SEND: '/api/v1/mailboxes/:mailboxId/send'
  MAILBOX_SEND_USAGE: '/api/v1/mailboxes/:mailboxId/send-usage'
  MAILBOX_MESSAGE_WEBHOOK: '/api/v1/mailboxes/:mailboxId/message-webhook'
  MAILBOX_EVENT_WEBHOOK: '/api/v1/mailboxes/:mailboxId/event-webhook'
  MAILBOX_FILTERING: '/api/v1/mailboxes/:mailboxId/filtering'
  SUPPRESSIONS: '/api/v1/suppressions'
  SUPPRESSION: '/api/v1/suppressions/:address'
}

export interface AmazonSesApiPaths {
  ACCOUNT: '/v2/email/account'
  SEND: '/v2/email/outbound-emails'
  IDENTITIES: '/v2/email/identities'
  IDENTITY: '/v2/email/identities/:domain'
  IDENTITY_DKIM: '/v2/email/identities/:domain/dkim/signing'
  IDENTITY_MAIL_FROM: '/v2/email/identities/:domain/mail-from'
  IDENTITY_FEEDBACK: '/v2/email/identities/:domain/feedback'
  IDENTITY_DNS_SETUP: '/v2/email/identities/:domain/dns-setup-url'
  CONFIGURATION_SETS: '/v2/email/configuration-sets'
  CONFIGURATION_SET: '/v2/email/configuration-sets/:name'
  EVENT_DESTINATIONS: '/v2/email/configuration-sets/:name/event-destinations'
  EVENT_DESTINATION: '/v2/email/configuration-sets/:name/event-destinations/:destination'
  TENANTS: '/v2/email/tenants'
  TENANT: '/v2/email/tenants/get'
  TENANT_REMOVAL: '/v2/email/tenants/delete'
  TENANT_SUPPRESSION: '/v2/email/tenant/suppression'
  TENANT_RESOURCES: '/v2/email/tenants/resources'
  TENANT_RESOURCE_REMOVAL: '/v2/email/tenants/resources/delete'
  SUPPRESSIONS: '/v2/email/suppression/addresses'
  SUPPRESSION: '/v2/email/suppression/addresses/:address'
}

export interface CloudflareApiPaths {
  ZONES: '/client/v4/zones'
  EMAIL_SEND: '/client/v4/accounts/:accountId/email/sending/send'
  EMAIL_LIMITS: '/client/v4/accounts/:accountId/email/sending/limits'
  EMAIL_REPUTATION: '/client/v4/accounts/:accountId/email/sending/reputation'
  EMAIL_SUPPRESSIONS: '/client/v4/accounts/:accountId/email/sending/suppressions'
  EMAIL_SUPPRESSION: '/client/v4/accounts/:accountId/email/sending/suppressions/:suppressionId'
  EMAIL_SUPPRESSIONS_BULK: '/client/v4/accounts/:accountId/email/sending/suppressions/bulk'
  SENDING_DOMAINS: '/client/v4/zones/:zoneId/email/sending/subdomains'
  SENDING_DOMAIN: '/client/v4/zones/:zoneId/email/sending/subdomains/:tag'
  SENDING_DOMAIN_DNS: '/client/v4/zones/:zoneId/email/sending/subdomains/:tag/dns'
  SENDING_DOMAIN_DNS_STATUS: '/client/v4/zones/:zoneId/email/sending/subdomains/:tag/dns/status'
  ROUTING: '/client/v4/zones/:zoneId/email/routing'
  ROUTING_DNS: '/client/v4/zones/:zoneId/email/routing/dns'
  ROUTING_RULES: '/client/v4/zones/:zoneId/email/routing/rules'
  ROUTING_RULE: '/client/v4/zones/:zoneId/email/routing/rules/:ruleId'
  ROUTING_CATCH_ALL: '/client/v4/zones/:zoneId/email/routing/rules/catch_all'
  QUEUES: '/client/v4/accounts/:accountId/queues'
  QUEUE: '/client/v4/accounts/:accountId/queues/:queueId'
  QUEUE_CONSUMERS: '/client/v4/accounts/:accountId/queues/:queueId/consumers'
  QUEUE_CONSUMER: '/client/v4/accounts/:accountId/queues/:queueId/consumers/:consumerId'
  SUBSCRIPTIONS: '/client/v4/accounts/:accountId/event_subscriptions/subscriptions'
  SUBSCRIPTION: '/client/v4/accounts/:accountId/event_subscriptions/subscriptions/:subscriptionId'
  WORKER: '/client/v4/accounts/:accountId/workers/scripts/:scriptName'
  WORKER_SETTINGS: '/client/v4/accounts/:accountId/workers/scripts/:scriptName/settings'
}

export interface SocialSharePaths {
  X: '/intent/tweet'
  LINKEDIN: '/sharing/share-offsite/'
  FACEBOOK: '/sharer/sharer.php'
  REDDIT: '/submit'
  WHATSAPP: '/'
  HACKER_NEWS: '/submitlink'
}
