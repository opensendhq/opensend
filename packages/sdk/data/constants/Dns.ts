export interface DnsConnectionStatuses {
    ACTIVE: 'active'
    NEEDS_REAUTH: 'needs-reauth'
    REVOKED: 'revoked'
    ERROR: 'error'
}

export const DNS_CONNECTION_STATUSES: DnsConnectionStatuses = {
    ACTIVE: 'active',
    NEEDS_REAUTH: 'needs-reauth',
    REVOKED: 'revoked',
    ERROR: 'error'
}

export interface DnsProvisionStates {
    UNMANAGED: 'unmanaged'
    READY: 'ready'
    AWAITING_SYNC: 'awaiting-sync'
    AWAITING_SIGNING: 'awaiting-signing'
    CONFLICT: 'conflict'
    BLOCKED: 'blocked'
}

export const DNS_PROVISION_STATES: DnsProvisionStates = {
    UNMANAGED: 'unmanaged',
    READY: 'ready',
    AWAITING_SYNC: 'awaiting-sync',
    AWAITING_SIGNING: 'awaiting-signing',
    CONFLICT: 'conflict',
    BLOCKED: 'blocked'
}

export interface DnsZoneResolutionKinds {
    RESOLVED: 'resolved'
    AMBIGUOUS: 'ambiguous'
    NONE: 'none'
    UNUSABLE: 'unusable'
}

export const DNS_ZONE_RESOLUTION_KINDS: DnsZoneResolutionKinds = {
    RESOLVED: 'resolved',
    AMBIGUOUS: 'ambiguous',
    NONE: 'none',
    UNUSABLE: 'unusable'
}

export interface DnsSyncPurposes {
    DMARC: 'dmarc'
    TRACKING: 'tracking'
    STORAGE: 'storage'
    BIMI: 'bimi'
    APP_HOST: 'app-host'
}

export const DNS_SYNC_PURPOSES: DnsSyncPurposes = {
    DMARC: 'dmarc',
    TRACKING: 'tracking',
    STORAGE: 'storage',
    BIMI: 'bimi',
    APP_HOST: 'app-host'
}

export interface DnsSyncOutcomes {
    SYNCED: 'synced'
    REFUSED: 'refused'
}

export const DNS_SYNC_OUTCOMES: DnsSyncOutcomes = {
    SYNCED: 'synced',
    REFUSED: 'refused'
}