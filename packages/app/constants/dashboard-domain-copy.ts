import { DASHBOARD_DNS_CONNECTION_STATUSES } from '@repo/api/constants/dashboard-dns'
import type { DashboardDnsConnectionStatus } from '@repo/api/types/types/dashboard-dns'
import type { DashboardStatusLook } from '@/types/interfaces/dashboard-lists'
import type { DashboardDnsPublishState } from '@/types/interfaces/dashboard-dns'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_DNS_PUBLISH_IDLE: DashboardDnsPublishState = { open: false, conflicts: [] }

export const DASHBOARD_DOMAINS_DESCRIPTION = (): string =>
  m['dashboard.domainCopy.domainsDescription']()

export const DASHBOARD_DOMAINS_SEARCH_LABEL = (): string =>
  m['dashboard.domainCopy.domainsSearchLabel']()

export const DASHBOARD_DOMAINS_SEARCH_PLACEHOLDER = (): string =>
  m['dashboard.domainCopy.domainsSearchPlaceholder']()

export const DASHBOARD_DOMAINS_STATUS_LABEL = (): string =>
  m['dashboard.domainCopy.domainsStatusLabel']()

export const DASHBOARD_DOMAINS_REGION_LABEL = (): string =>
  m['dashboard.domainCopy.domainsRegionLabel']()

export const DASHBOARD_DOMAIN_ADD_TITLE = (): string => m['dashboard.domainCopy.domainAddTitle']()

export const DASHBOARD_DOMAIN_ADD_DESCRIPTION = (): string =>
  m['dashboard.domainCopy.domainAddDescription']()

export const dashboardDomainAddOwn = (name: string): string =>
  m['dashboard.domainCopy.domainAddOwnDescription']({ name })

export const dashboardDomainAddOwnerOnly = (name: string): string =>
  m['dashboard.domainCopy.domainAddOwnerOnlyDescription']({ name })

export const dashboardDomainRemoval = (receives: boolean): string =>
  receives
    ? m['dashboard.domain.receivingFromItStops']()
    : m['dashboard.domain.sendingFromItStops2']()

export const DASHBOARD_DOMAIN_EYEBROW = (): string => m['dashboard.domainCopy.domainEyebrow']()

export const DASHBOARD_DOMAIN_DESCRIPTION = (): string =>
  m['dashboard.domainCopy.domainDescription']()

export const DASHBOARD_DOMAIN_TITLE_CLASS: string = 'flex flex-wrap items-center gap-3'

export const DASHBOARD_DOMAIN_TRACKING_TITLE = (): string =>
  m['dashboard.domainCopy.domainTrackingTitle']()

export const DASHBOARD_DOMAIN_TRACKING_DESCRIPTION = (): string =>
  m['dashboard.domainCopy.domainTrackingDescription']()

export const DASHBOARD_DOMAIN_OPEN_TRACKING = (): string =>
  m['dashboard.domainCopy.domainOpenTracking']()

export const DASHBOARD_DOMAIN_OPEN_TRACKING_HINT = (): string =>
  m['dashboard.domainCopy.domainOpenTrackingHint']()

export const DASHBOARD_DOMAIN_CLICK_TRACKING = (): string =>
  m['dashboard.domainCopy.domainClickTracking']()

export const DASHBOARD_DOMAIN_CLICK_TRACKING_HINT = (): string =>
  m['dashboard.domainCopy.domainClickTrackingHint']()

export const dashboardTrackingOff = (name: string): string =>
  m['dashboard.domainCopy.domainTrackingOff']({ name })

export const DASHBOARD_DOMAIN_CHECK_AGAIN = (): string =>
  m['dashboard.domainCopy.domainCheckAgain']()

export const DASHBOARD_DOMAIN_NO_RECORDS = (): string => m['dashboard.domainCopy.domainNoRecords']()

export const DASHBOARD_DOMAIN_RECORDS_MISSING = (): string =>
  m['dashboard.domainCopy.domainRecordsMissing']()

export const DASHBOARD_DOMAIN_RECORDS_TITLE = (): string =>
  m['dashboard.domainCopy.domainRecordsTitle']()

export const DASHBOARD_DOMAIN_RECORDS_DESCRIPTION = (): string =>
  m['dashboard.domainCopy.domainRecordsDescription']()

export const DASHBOARD_DOMAIN_RECORDS_RECEIVING = (): string =>
  m['dashboard.domainCopy.domainRecordsReceiving']()

export const dashboardOwnRecords = (name: string, receives: boolean): string =>
  receives
    ? m['dashboard.domainCopy.domainRecordsOwn']({ name })
    : m['dashboard.domainCopy.domainRecordsOwnReceiving']({ name })

export const DASHBOARD_DOMAIN_RECORDS_EMPTY = (): string =>
  m['dashboard.domainCopy.domainRecordsEmpty']()

export const DASHBOARD_RECEIVING_TURN_ON = (): string =>
  m['dashboard.domainCopy.receivingTurnOn']()

export const DASHBOARD_RECEIVING_SET_AGAIN = (): string =>
  m['dashboard.domainCopy.receivingSetAgain']()

export const DASHBOARD_RECEIVING_ON = (): string => m['dashboard.domainCopy.receivingOn']()

export const dashboardReceivingOnDescription = (domain: string): string =>
  m['dashboard.domainCopy.receivingOnDescription']({ domain })

export const dashboardReceivingListedDescription = (domain: string): string =>
  m['dashboard.domainCopy.receivingListedDescription']({ domain })

export const DASHBOARD_RECEIVING_SOON = (): string => m['dashboard.domainCopy.receivingSoon']()

export const dashboardReceivingSoonDescription = (domain: string): string =>
  m['dashboard.domainCopy.receivingSoonDescription']({ domain })

export const dashboardReceivingRecordLeft = (domain: string): string =>
  m['dashboard.domainCopy.receivingRecordLeft']({ domain })

export const dashboardReceivingEveryAddress = (domain: string): string =>
  m['dashboard.domainCopy.receivingEveryAddress']({ domain })

export const dashboardReceivingElsewhere = (domain: string): string =>
  m['dashboard.domainCopy.receivingElsewhere']({ domain })

export const DASHBOARD_RECEIVING_STUCK = (): string => m['dashboard.domainCopy.receivingStuck']()

export const dashboardReceivingStuckDescription = (name: string): string =>
  m['dashboard.domainCopy.receivingStuckDescription']({ name })

export const DASHBOARD_RECEIVING_FAILED = (): string => m['dashboard.domainCopy.receivingFailed']()

export const DASHBOARD_RECEIVING_RESULT_TITLE = (): string =>
  m['dashboard.domainCopy.receivingResultTitle']()

export const DASHBOARD_DNS_CONNECTIONS_TITLE = (): string =>
  m['dashboard.domainCopy.dnsConnectionsTitle']()

export const DASHBOARD_DNS_CONNECTIONS_DESCRIPTION = (): string =>
  m['dashboard.domainCopy.dnsConnectionsDescription']()

export const DASHBOARD_DNS_CONNECT = (): string => m['dashboard.domainCopy.dnsConnect']()

export const DASHBOARD_DNS_CONNECT_STARTED = (): string =>
  m['dashboard.domainCopy.dnsConnectStarted']()

export const DASHBOARD_DNS_CONNECT_STARTED_DESCRIPTION = (): string =>
  m['dashboard.domainCopy.dnsConnectStartedDescription']()

export const DASHBOARD_DNS_CONNECT_OPEN = (): string => m['dashboard.domainCopy.dnsConnectOpen']()

export const DASHBOARD_DNS_CONNECT_FAILED = (): string =>
  m['dashboard.domainCopy.dnsConnectFailed']()

export const DASHBOARD_DNS_EMPTY_TITLE = (): string => m['dashboard.domainCopy.dnsEmptyTitle']()

export const DASHBOARD_DNS_EMPTY_DESCRIPTION = (): string =>
  m['dashboard.domainCopy.dnsEmptyDescription']()

export const DASHBOARD_DNS_EMPTY_SOON = (): string => m['dashboard.domainCopy.dnsEmptySoon']()

export const DASHBOARD_DNS_OFF_TITLE = (): string => m['dashboard.domainCopy.dnsOffTitle']()

export const DASHBOARD_DNS_OFF_DESCRIPTION = (): string =>
  m['dashboard.domainCopy.dnsOffDescription']()

export const DASHBOARD_DNS_LOADING = (): string => m['dashboard.domainCopy.dnsLoading']()

export const DASHBOARD_DNS_REMOVE = (): string => m['dashboard.domainCopy.dnsRemove']()

export const DASHBOARD_DNS_REMOVE_DESCRIPTION = (): string =>
  m['dashboard.domainCopy.dnsRemoveDescription']()

export const DASHBOARD_DNS_REMOVE_ACTION = (): string => m['dashboard.domainCopy.dnsRemoveAction']()

export const DASHBOARD_DNS_REMOVED_TITLE = (): string => m['dashboard.domainCopy.dnsRemovedTitle']()

export const DASHBOARD_DNS_REMOVE_FAILED = (): string => m['dashboard.domainCopy.dnsRemoveFailed']()

export const DASHBOARD_DNS_ID_LABEL = (): string => m['dashboard.domainCopy.dnsIdLabel']()

export const DASHBOARD_DNS_ID_COPY = (): string => m['dashboard.domainCopy.dnsIdCopy']()

export const DASHBOARD_DNS_PROVIDER_NAMES: Record<string, () => string> = {
  cloudflare: () => m['dashboard.domainCopy.dnsProviderNames.cloudflare'](),
}

export const DASHBOARD_DNS_PUBLISH = (): string => m['dashboard.domainCopy.dnsPublish']()

export const DASHBOARD_DNS_PUBLISHED = (): string => m['dashboard.domainCopy.dnsPublished']()

export const DASHBOARD_DNS_PUBLISH_FAILED = (): string =>
  m['dashboard.domainCopy.dnsPublishFailed']()

export const DASHBOARD_DNS_FRAME = (): string => m['dashboard.domainCopy.dnsFrame']()

export const DASHBOARD_DNS_CHOICE_TITLE = (): string => m['dashboard.domainCopy.dnsChoiceTitle']()

export const DASHBOARD_DNS_CHOICE_DESCRIPTION = (): string =>
  m['dashboard.domainCopy.dnsChoiceDescription']()

export const DASHBOARD_DNS_REPLACE = (): string => m['dashboard.domainCopy.dnsReplace']()

export const DASHBOARD_DNS_PICK_TITLE = (): string => m['dashboard.domainCopy.dnsPickTitle']()

export const DASHBOARD_DNS_PICK_DESCRIPTION = (): string =>
  m['dashboard.domainCopy.dnsPickDescription']()

export const DASHBOARD_DNS_PICK_LABEL = (): string => m['dashboard.domainCopy.dnsPickLabel']()

export const DASHBOARD_DNS_PICK_PLACEHOLDER = (): string =>
  m['dashboard.domainCopy.dnsPickPlaceholder']()

export const DASHBOARD_DNS_NOW = (): string => m['dashboard.domainCopy.dnsNow']()

export const DASHBOARD_DNS_OURS = (): string => m['dashboard.domainCopy.dnsOurs']()

export const DASHBOARD_DNS_RESULT_TITLE = (): string => m['dashboard.domainCopy.dnsResultTitle']()

export const DASHBOARD_DNS_RESULT_WRITTEN = (): string =>
  m['dashboard.domainCopy.dnsResultWritten']()

export const DASHBOARD_DNS_RESULT_MERGED = (): string => m['dashboard.domainCopy.dnsResultMerged']()

export const DASHBOARD_DNS_RESULT_FIX = (): string => m['dashboard.domainCopy.dnsResultFix']()

export const DASHBOARD_DNS_RESULT_FAILED = (): string => m['dashboard.domainCopy.dnsResultFailed']()

export const DASHBOARD_DNS_RESULT_LEFT = (): string => m['dashboard.domainCopy.dnsResultLeft']()

export const DASHBOARD_DNS_RESULT_NOTHING = (): string =>
  m['dashboard.domainCopy.dnsResultNothing']()

export const DASHBOARD_DNS_CONNECTIONS_OPEN = (): string =>
  m['dashboard.domainCopy.dnsConnectionsOpen']()

export const DASHBOARD_DNS_SETUP_LINE = (): string => m['dashboard.domainCopy.dnsSetupLine']()

export const DASHBOARD_DNS_SETUP_SENDING_LINE = (): string =>
  m['dashboard.domainCopy.dnsSetupSendingLine']()

export const DASHBOARD_DNS_SETUP_OPEN = (): string => m['dashboard.domainCopy.dnsSetupOpen']()

const counted = (count: number, one: string, many: string): string =>
  count === 1 ? `1 ${one}` : `${count} ${many}`

export const dashboardDnsProviderName = (provider: string): string =>
  DASHBOARD_DNS_PROVIDER_NAMES[provider]?.() ?? provider

export const dashboardDnsConnectionDetail = (
  provider: string,
  accounts: readonly string[],
  domains: readonly string[],
): string => {
  const name = dashboardDnsProviderName(provider)
  const where = accounts.length > 0 ? `${name}, ${accounts.join(', ')}.` : `${name}.`
  const writes =
    domains.length > 0
      ? ` ${m['dashboard.domainCopy.dnsConnectionDetail']({ domains: domains.join(', ') })}`
      : ` ${m['dashboard.domainCopy.dnsConnectionDetail2']()}`
  return `${where}${writes}`
}

export const DASHBOARD_DNS_STATUS_LOOKS = (): Record<DashboardDnsConnectionStatus, DashboardStatusLook> => ({
  [DASHBOARD_DNS_CONNECTION_STATUSES.ACTIVE]: { label: m['dashboard.domainCopy.dnsStatusLooks.active.label'](), badge: 'success' },
  [DASHBOARD_DNS_CONNECTION_STATUSES.NEEDS_REAUTH]: { label: m['dashboard.domainCopy.dnsStatusLooks.needsReauth.label'](), badge: 'warning' },
  [DASHBOARD_DNS_CONNECTION_STATUSES.REVOKED]: { label: m['dashboard.domainCopy.dnsStatusLooks.revoked.label'](), badge: 'neutral' },
  [DASHBOARD_DNS_CONNECTION_STATUSES.ERROR]: { label: m['dashboard.domainCopy.dnsStatusLooks.error.label'](), badge: 'danger' },
})

export const dashboardDnsRemoveTitle = (account: string): string =>
  m['dashboard.domainCopy.dnsRemoveTitle']({ account })

export const dashboardDnsRemovedDescription = (removed: number, restored: number): string =>
  m['dashboard.domainCopy.dnsRemovedDescription']({
    counted: counted(
      removed,
      m['dashboard.domainCopy.dnsRemovedDescription2'](),
      m['dashboard.domainCopy.dnsRemovedDescription3'](),
    ),
    counted2: counted(
      restored,
      m['dashboard.domainCopy.dnsRemovedDescription4'](),
      m['dashboard.domainCopy.dnsRemovedDescription5'](),
    ),
  })

export const dashboardDnsHeldBy = (zone: string | null, account: string | null): string =>
  account
    ? m['dashboard.domainCopy.dnsHeldBy']({
        account,
        value: zone ?? m['dashboard.domainCopy.dnsHeldByFallback'](),
      })
    : m['dashboard.domainCopy.dnsHeldBy2']({
        value: zone ?? m['dashboard.domainCopy.dnsHeldBy2Fallback'](),
      })

export const dashboardDnsPublishedDescription = (written: number, fix: number): string =>
  fix > 0
    ? m['dashboard.domainCopy.dnsPublishedDescription']({
        counted: counted(
          written,
          m['dashboard.domainCopy.dnsPublishedDescription2'](),
          m['dashboard.domainCopy.dnsPublishedDescription3'](),
        ),
        counted2: counted(
          fix,
          m['dashboard.domainCopy.dnsPublishedDescription4'](),
          m['dashboard.domainCopy.dnsPublishedDescription5'](),
        ),
      })
    : m['dashboard.domainCopy.dnsPublishedDescription6']({
        counted: counted(
          written,
          m['dashboard.domainCopy.dnsPublishedDescription7'](),
          m['dashboard.domainCopy.dnsPublishedDescription8'](),
        ),
      })

export const dashboardDnsResultDescription = (written: number, kept: number): string =>
  m['dashboard.domainCopy.dnsResultDescription']({
    counted: counted(
      written,
      m['dashboard.domainCopy.dnsResultDescription2'](),
      m['dashboard.domainCopy.dnsResultDescription3'](),
    ),
    counted2: counted(
      kept,
      m['dashboard.domainCopy.dnsResultDescription4'](),
      m['dashboard.domainCopy.dnsResultDescription5'](),
    ),
  })

export const dashboardDnsChoiceLine = (type: string | null, found: readonly string[]): string =>
  `${type ? `${type}, ` : ''}${DASHBOARD_DNS_NOW().toLowerCase()} ${found.join(', ')}`
