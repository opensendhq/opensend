export interface DomainSendingStates {
  VERIFIED: 'verified'
  PENDING: 'pending'
  FAILED: 'failed'
  NO_IDENTITY: 'no_identity'
  UNKNOWN: 'unknown'
}

export const DOMAIN_SENDING_STATES: DomainSendingStates = {
    VERIFIED: 'verified',
    PENDING: 'pending',
    FAILED: 'failed',
    NO_IDENTITY: 'no_identity',
    UNKNOWN: 'unknown'
}

export interface DomainTrackingStates {
  NONE: 'none'
  PENDING: 'pending'
  ACTIVE: 'active'
  FAILED: 'failed'
}

export const DOMAIN_TRACKING_STATES: DomainTrackingStates = {
    NONE: 'none',
    PENDING: 'pending',
    ACTIVE: 'active',
    FAILED: 'failed'
}

export interface DomainStorageStates {
  NONE: 'none'
  PENDING: 'pending'
  ACTIVE: 'active'
  FAILED: 'failed'
}

export const DOMAIN_STORAGE_STATES: DomainStorageStates = {
    NONE: 'none',
    PENDING: 'pending',
    ACTIVE: 'active',
    FAILED: 'failed'
}

export interface DomainRecordStatuses {
    FOUND: 'found'
    MISSING: 'missing'
}

export interface DomainRecordProblems {
    NOTHING_PUBLISHED: 'nothing-published'
    DIFFERENT_VALUE: 'different-value'
    DOUBLED_NAME: 'doubled-name'
    QUOTED_VALUE: 'quoted-value'
    RELATIVE_TARGET: 'relative-target'
    PROXIED: 'proxied'
    SEVERAL_SPF: 'several-spf'
    SEVERAL_DMARC: 'several-dmarc'
    UNREADABLE: 'unreadable'
}

export interface DomainDmarcStages {
    MISSING: 'missing'
    INVALID: 'invalid'
    MONITOR: 'monitor'
    QUARANTINE: 'quarantine'
    REJECT: 'reject'
}

export interface DomainDmarcPolicies {
    NONE: 'none'
    QUARANTINE: 'quarantine'
    REJECT: 'reject'
}

export interface DomainLogoMarkKinds {
    VERIFIED: 'verified'
    COMMON: 'common'
    UNKNOWN: 'unknown'
}

export interface DomainLogoRecordOutcomes {
    PUBLISHED: 'published'
    MANUAL: 'manual'
    BLOCKED: 'blocked'
    BUSY: 'busy'
    FAILED: 'failed'
}

export interface DomainAddressDestinations {
    MAILBOX: 'mailbox'
    FORWARD: 'forward'
    WEBHOOK: 'webhook'
    GROUP: 'group'
}

export interface AddressExpiryActions {
    STOP: 'stop'
    DELETE: 'delete'
}

export interface AddressGroupPostingPolicies {
    ANYONE: 'anyone'
    MEMBERS: 'members'
    WORKSPACE: 'workspace'
}

export interface AddressForwardStatuses {
    LIVE: 'live'
    PENDING: 'pending'
    REFUSED: 'refused'
    PAUSED: 'paused'
    BOUNCED: 'bounced'
}

export interface AddressForwardConsentStatuses {
    SENT: 'sent'
    ALREADY_CONFIRMED: 'already-confirmed'
    REVOKED: 'revoked'
    TOO_SOON: 'too-soon'
    SEND_FAILED: 'send-failed'
}

export interface AddressMemberVias {
    OWNER: 'owner'
    EVERY_ADDRESS: 'every-address'
    WHOLE_DOMAIN: 'whole-domain'
    DIRECT: 'direct'
}

export interface MailAppSecurities {
    SSL_TLS: 'ssl-tls'
    STARTTLS: 'starttls'
}

export interface MailAppProtocols {
    IMAP: 'imap'
    SMTP: 'smtp'
    POP3: 'pop3'
    CALDAV: 'caldav'
    CARDDAV: 'carddav'
}

export interface AddressHolds {
    PAUSED: 'paused'
    DISABLED: 'disabled'
}

export interface AppPasswordOrigins {
    SETTINGS: 'settings'
    SETUP_LINK: 'setup-link'
    API: 'api'
}

export interface AddressRouteActions {
    DELIVER: 'deliver'
    FORWARD: 'forward'
    WEBHOOK: 'webhook'
    REWRITE: 'rewrite'
}

export interface AddressRouteInactiveReasons {
    SWITCHED_OFF: 'switched_off'
    TARGET_REMOVED: 'target_removed'
    TARGET_DISABLED: 'target_disabled'
    WEBHOOK_DELETED: 'webhook_deleted'
    WEBHOOK_DISABLED: 'webhook_disabled'
    REWRITE_DOMAIN_REMOVED: 'rewrite_domain_removed'
    FORWARD_PENDING: 'forward_pending'
    FORWARD_REFUSED: 'forward_refused'
    FORWARD_BOUNCED: 'forward_bounced'
}

export interface GroupMemberKinds {
    ADDRESS: 'address'
    EMAIL: 'email'
}

export interface AddressRouteTestSteps {
    ADDRESS: 'address'
    ALIAS: 'alias'
    ROUTE: 'route'
    CATCH_ALL: 'catch_all'
    NONE: 'none'
}
