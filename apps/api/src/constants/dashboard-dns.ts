import type {
  DashboardDnsConnectionStatuses,
  DashboardDnsPlatformWords,
  DashboardDnsPublishOutcomes,
  DashboardDnsReturnParams,
  DashboardDnsReturnResults,
  DashboardDnsStates,
  DashboardDnsZoneKinds,
} from '#api/types/interfaces/dashboard-dns'
import type {
  DashboardDnsConnectionStatus,
  DashboardDnsState,
  DashboardDnsZoneKind,
} from '#api/types/types/dashboard-dns'

export const DASHBOARD_DNS_RETURN_PARAMS: DashboardDnsReturnParams = {
  RESULT: 'dnsResult',
  CLAIM: 'dnsClaim',
  ERROR: 'dnsError',
}

export const DASHBOARD_DNS_RETURN_RESULTS: DashboardDnsReturnResults = {
  CONNECTED: 'connected',
  DENIED: 'denied',
  INCOMPLETE: 'incomplete',
  EXPIRED: 'expired',
}

export const DASHBOARD_DNS_CLAIM_MAX: number = 512

export const DASHBOARD_DNS_PUBLISH_OUTCOMES: DashboardDnsPublishOutcomes = {
  PUBLISHED: 'published',
  NEEDS_CHOICE: 'needs_choice',
}

export const DASHBOARD_DNS_ZONE_KINDS: DashboardDnsZoneKinds = {
  RESOLVED: 'resolved',
  AMBIGUOUS: 'ambiguous',
  NONE: 'none',
  UNUSABLE: 'unusable',
}

export const DASHBOARD_DNS_CONNECTION_STATUSES: DashboardDnsConnectionStatuses = {
  ACTIVE: 'active',
  NEEDS_REAUTH: 'needs_reauth',
  REVOKED: 'revoked',
  ERROR: 'error',
}

export const DASHBOARD_DNS_STATES: DashboardDnsStates = {
  UNMANAGED: 'unmanaged',
  READY: 'ready',
  AWAITING_SYNC: 'awaiting_sync',
  AWAITING_SIGNING: 'awaiting_signing',
  CONFLICT: 'conflict',
  BLOCKED: 'blocked',
}

export const DASHBOARD_DNS_PLATFORM_WORDS: DashboardDnsPlatformWords = {
  APPLIED: 'applied',
  SYNCED: 'synced',
  MERGED: 'merged',
  DIFFERENT_VALUE: 'different-value',
  FOUND: 'found',
}

export const DASHBOARD_DNS_PLATFORM_STATUSES: Record<string, DashboardDnsConnectionStatus> = {
  active: DASHBOARD_DNS_CONNECTION_STATUSES.ACTIVE,
  'needs-reauth': DASHBOARD_DNS_CONNECTION_STATUSES.NEEDS_REAUTH,
  revoked: DASHBOARD_DNS_CONNECTION_STATUSES.REVOKED,
  error: DASHBOARD_DNS_CONNECTION_STATUSES.ERROR,
}

export const DASHBOARD_DNS_PLATFORM_STATES: Record<string, DashboardDnsState> = {
  unmanaged: DASHBOARD_DNS_STATES.UNMANAGED,
  ready: DASHBOARD_DNS_STATES.READY,
  'awaiting-sync': DASHBOARD_DNS_STATES.AWAITING_SYNC,
  'awaiting-signing': DASHBOARD_DNS_STATES.AWAITING_SIGNING,
  conflict: DASHBOARD_DNS_STATES.CONFLICT,
  blocked: DASHBOARD_DNS_STATES.BLOCKED,
}

export const DASHBOARD_DNS_PLATFORM_ZONE_KINDS: Record<string, DashboardDnsZoneKind> = {
  resolved: DASHBOARD_DNS_ZONE_KINDS.RESOLVED,
  ambiguous: DASHBOARD_DNS_ZONE_KINDS.AMBIGUOUS,
  none: DASHBOARD_DNS_ZONE_KINDS.NONE,
  unusable: DASHBOARD_DNS_ZONE_KINDS.UNUSABLE,
}

export const DASHBOARD_DNS_WRITABLE_ZONES: readonly DashboardDnsZoneKind[] = [
  DASHBOARD_DNS_ZONE_KINDS.RESOLVED,
  DASHBOARD_DNS_ZONE_KINDS.AMBIGUOUS,
]

export const DASHBOARD_DNS_UNAVAILABLE_CODES: readonly string[] = ['dns_unavailable']

export const DASHBOARD_DNS_CLAIM_CODES: readonly string[] = [
  'dns_claim_not_found',
  'dns_claim_elsewhere',
  'dns_claim_expired',
]

export const DASHBOARD_DNS_RETURNS_HERE: boolean = true

export const DASHBOARD_DNS_SERVER_ERROR: number = 500

export const DASHBOARD_DNS_HYPHENS: RegExp = /-/g

export const DASHBOARD_DNS_TOKEN_JOIN: string = '_'

export const DASHBOARD_DNS_SPF_VALUE: RegExp = /^"?v=spf1(\s|$)/i

export const DASHBOARD_DNS_DMARC_VALUE: RegExp = /^"?v=dmarc1(;|\s|$)/i

export const DASHBOARD_DNS_PUBLISHED_TITLE: string = 'Records published'

export const DASHBOARD_DNS_RECEIVING_TITLE: string = 'Receiving turned on'

export const DASHBOARD_DNS_EVENT_TITLES: readonly string[] = [
  DASHBOARD_DNS_PUBLISHED_TITLE,
  DASHBOARD_DNS_RECEIVING_TITLE,
]

export const DASHBOARD_DNS_EVENT_SUFFIX: string = '_dns'

export const DASHBOARD_DNS_LOG_SCOPE: string = 'dashboard-dns'

export const DASHBOARD_DNS_MX_TYPE: string = 'MX'

export const dashboardDnsReplaceDetail = (type: string, name: string, found: string[]): string => {
  const held = `${name} holds ${found.join(', ')}.`
  const replaced = 'Publishing replaces it with this record, and removing the DNS connection puts it back.'
  const mail =
    type.toUpperCase() === DASHBOARD_DNS_MX_TYPE
      ? ` Mail sent to ${name} then goes to the sending platform instead.`
      : ''
  return `${held} ${replaced}${mail}`
}

const placeWritten = (zone: string | null, connected: boolean): string => {
  if (!connected && zone) return `in the zone ${zone}`
  return zone ? `through the DNS connection that holds ${zone}` : 'through a DNS connection'
}

export const dashboardDnsPublishedDetail = (
  zone: string | null,
  written: number,
  conflicts: number,
  connected: boolean,
): string => {
  const counted = written === 1 ? '1 record' : `${written} records`
  const left = conflicts === 1 ? ' 1 needs a change at the DNS provider.' : ''
  const many = conflicts > 1 ? ` ${conflicts} need a change at the DNS provider.` : ''
  return `${counted} written ${placeWritten(zone, connected)}.${left}${many}`
}
