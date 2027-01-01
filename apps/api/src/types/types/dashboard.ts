import type {
  DashboardActor,
  DashboardApiKeyRow,
  DashboardAudienceRow,
  DashboardBroadcastRow,
  DashboardContactRow,
  DashboardContext,
  DashboardDomainRow,
  DashboardEmailRow,
  DashboardEnv,
  DashboardIdempotencyRow,
  DashboardInboundRow,
  DashboardLimitIds,
  DashboardLogRow,
  DashboardMemberRow,
  DashboardMetricDayRow,
  DashboardPlatformEventRow,
  DashboardPlatformLinkRow,
  DashboardRow,
  DashboardStoreKinds,
  DashboardTemplateRow,
  DashboardTemplateVersionRow,
  DashboardSandboxRunRow,
  DashboardServerRow,
  DashboardThrottleRow,
  DashboardUsageReportRow,
  DashboardWebhookDeliveryRow,
  DashboardWebhookRow,
  DashboardWorkspaceOrderRow,
  DashboardWorkspaceRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardChatRow } from '#api/types/interfaces/dashboard-ask'
import type { DashboardImageRow } from '#api/types/interfaces/dashboard-images'
import type {
  DashboardInboxDraftRow,
  DashboardInboxEmailRow,
  DashboardInboxNoteRow,
  DashboardInboxRow,
  DashboardInboxThreadRow,
} from '#api/types/interfaces/dashboard-inboxes'
import type { DashboardOauthGrantRow } from '#api/types/interfaces/dashboard-oauth'
import type { DashboardNoticeRow } from '#api/types/interfaces/dashboard-notices'
import type { DashboardTwoFactorRow } from '#api/types/interfaces/dashboard-two-factor'
import type { DashboardVisitRow } from '#api/types/interfaces/dashboard-visits'
import type { DashboardActivityRow } from '#api/types/interfaces/dashboard-activity'
import type { DashboardHeldEmailRow } from '#api/types/interfaces/dashboard-email-holds'
import type {
  DashboardSystemMailEventRow,
  DashboardSystemMailRow,
} from '#api/types/interfaces/dashboard-system-mail'
import type {
  DashboardStorageMeasureRow,
  DashboardStoredFileRow,
} from '#api/types/interfaces/dashboard-storage'
import type {
  DashboardContactAliasRow,
  DashboardContactPropertyRow,
  DashboardMembershipRow,
  DashboardTopicRow,
} from '#api/types/interfaces/dashboard-people'
import type {
  DashboardImportRefRow,
  DashboardImportRow,
} from '#api/types/interfaces/dashboard-imports'
import type {
  DashboardAutomationEntryRow,
  DashboardAutomationSendsRow,
  DashboardAutomationFlowRow,
  DashboardAutomationRow,
  DashboardAutomationRunRow,
  DashboardAutomationStateRow,
  DashboardEventLogRow,
  DashboardEventRow,
} from '#api/types/interfaces/dashboard-automations'

export type DashboardStoreKind = DashboardStoreKinds[keyof DashboardStoreKinds]

export type DashboardLimitId = DashboardLimitIds[keyof DashboardLimitIds]

export type DashboardMonthCounts = Record<
  string,
  Partial<Record<DashboardLimitId, Record<string, number>>>
>

export type DashboardFieldValue = string | number | null

export type DashboardLiveActor = () => Promise<DashboardActor | null>

export type DashboardBillingAlone = <Answer>(work: () => Promise<Answer>) => Promise<Answer>

export type DashboardBillingTurn = <Answer>(
  workspaceId: string,
  work: () => Promise<Answer>,
) => Promise<Answer>

export type DashboardDefer = (work: Promise<unknown>) => void

export type DashboardMailRow = DashboardEmailRow | DashboardInboundRow

export type DashboardRows = {
  emails: DashboardEmailRow
  broadcasts: DashboardBroadcastRow
  audiences: DashboardAudienceRow
  templates: DashboardTemplateRow
  automations: DashboardAutomationRow
  domains: DashboardDomainRow
  api_keys: DashboardApiKeyRow
  webhooks: DashboardWebhookRow
  logs: DashboardLogRow
  metric_days: DashboardMetricDayRow
  workspaces: DashboardWorkspaceRow
  members: DashboardMemberRow
  throttles: DashboardThrottleRow
  server: DashboardServerRow
  platform_links: DashboardPlatformLinkRow
  platform_events: DashboardPlatformEventRow
  inbound: DashboardInboundRow
  webhook_deliveries: DashboardWebhookDeliveryRow
  contacts: DashboardContactRow
  idempotency: DashboardIdempotencyRow
  chats: DashboardChatRow
  automation_flows: DashboardAutomationFlowRow
  automation_runs: DashboardAutomationRunRow
  automation_states: DashboardAutomationStateRow
  automation_entries: DashboardAutomationEntryRow
  automation_sends: DashboardAutomationSendsRow
  events: DashboardEventRow
  event_logs: DashboardEventLogRow
  template_versions: DashboardTemplateVersionRow
  imports: DashboardImportRow
  import_refs: DashboardImportRefRow
  memberships: DashboardMembershipRow
  contact_aliases: DashboardContactAliasRow
  topics: DashboardTopicRow
  contact_properties: DashboardContactPropertyRow
  images: DashboardImageRow
  sandbox_runs: DashboardSandboxRunRow
  oauth_grants: DashboardOauthGrantRow
  two_factors: DashboardTwoFactorRow
  workspace_orders: DashboardWorkspaceOrderRow
  notices: DashboardNoticeRow
  usage_reports: DashboardUsageReportRow
  visits: DashboardVisitRow
  activity: DashboardActivityRow
  stored_files: DashboardStoredFileRow
  storage_measures: DashboardStorageMeasureRow
  held_emails: DashboardHeldEmailRow
  system_mails: DashboardSystemMailRow
  system_mail_events: DashboardSystemMailEventRow
  suppression_notes: DashboardRow
  inboxes: DashboardInboxRow
  inbox_threads: DashboardInboxThreadRow
  inbox_emails: DashboardInboxEmailRow
  inbox_drafts: DashboardInboxDraftRow
  inbox_notes: DashboardInboxNoteRow
}

export type DashboardHonoEnv = {
  Bindings: DashboardEnv
  Variables: {
    requestId: string
    actor: DashboardActor | null
    context: DashboardContext | null
  }
}

export type DashboardTrpcContext = {
  actor: DashboardActor | null
  context: DashboardContext | null
  keySent: boolean
}

export type DashboardSeedEntry<Row extends DashboardRow> = Omit<
  Row,
  'workspaceId' | 'createdAt' | 'updatedAt'
> & { age: number }

export type DashboardMetricCounts = Pick<
  DashboardMetricDayRow,
  'sent' | 'delivered' | 'opened' | 'clicked' | 'bounced' | 'complained'
>
