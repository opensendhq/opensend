import { DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import {
  DOCS_SCENE_BROADCAST_NAME,
  DOCS_SCENE_DELIVERY_ROWS,
  DOCS_SCENE_DOMAIN,
  DOCS_SCENE_EMAIL_VALUES,
  DOCS_SCENE_RUN_COUNT,
  DOCS_SCENE_SENT_FACT,
  DOCS_SCENE_EMAIL_SUBJECT,
  DOCS_SCENE_EVENT_TIME,
  DOCS_SCENE_LIST_ROWS,
  DOCS_SCENE_MARKS,
  DOCS_SCENE_PAUSED_ROW,
  DOCS_SCENE_REVOKED_KEY_ID,
  DOCS_SCENE_SUBJECT_FACT,
  DOCS_SCENE_SUPPRESSED_EMAIL,
  DOCS_SCENE_SUPPRESSED_ID,
  DOCS_SCENE_TEST_EMAIL_SUBJECT,
  DOCS_SCENE_TO_FACT,
  DOCS_SCENE_TOPIC_CREATED_AT,
  DOCS_SCENE_TOPIC_DESCRIPTION,
  DOCS_SCENE_TOPIC_EMAIL_SUBJECT,
  DOCS_SCENE_TOPIC_EMAIL_TEXT,
  DOCS_SCENE_TOPIC_FACT,
  DOCS_SCENE_TOPIC_ID,
  DOCS_SCENE_TOPIC_NAME,
} from '@/constants/docs-scenes'
import type {
  DashboardAudience,
  DashboardBroadcast,
  DashboardContact,
  DashboardCreateField,
  DashboardDeliveryRow,
  DashboardSuppressed,
  DashboardTemplate,
  DashboardWebhook,
} from '@/types/interfaces/dashboard-lists'
import {
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_MEMBER_STATUSES,
  DASHBOARD_OBJECTS,
  DASHBOARD_SANDBOX_OUTCOMES,
  DASHBOARD_SUPPRESSION_REASONS,
} from '@repo/api/constants/dashboard-sets'
import {
  SITE_AUDIENCES_AUDIENCE_COLUMNS,
  SITE_AUDIENCES_CONTACT_COLUMNS,
  SITE_AUDIENCES_TOPICS,
  SITE_UNSUBSCRIBE_PARTS,
} from '@/constants/site-audiences'
import {
  DASHBOARD_AUTOMATIONS_COLUMNS,
  DASHBOARD_AUTOMATIONS_NAME_FIELD,
  DASHBOARD_AUTOMATIONS_STARTER_FIELD,
} from '@/constants/dashboard-automations'
import {
  DASHBOARD_SETTINGS_VIEW_IDS,
  DASHBOARD_EMAIL_PROPERTIES,
  DASHBOARD_LOG_COLUMNS,
  DASHBOARD_RECEIVED_COLUMNS,
  DASHBOARD_TEST_EMAIL_DETAIL,
} from '@/constants/dashboard'
import type {
  DashboardEditorDraft,
  DashboardEditorLists,
  DashboardEditorRunRow,
} from '@/types/interfaces/dashboard-automation-editor'
import {
  SITE_INBOUND_EMAIL_FACTS,
  SITE_INBOUND_EMAIL_PARTIES,
  SITE_INBOUND_MAILS,
} from '@/constants/site-inbound'
import { SITE_INBOUND_AGES } from '@/constants/site-inbound-mail'
import {
  DASHBOARD_EMAIL_FIELDS,
  DASHBOARD_EMAIL_FROM_FIELD,
  DASHBOARD_EMAIL_TOPIC_FIELD,
} from '@/constants/dashboard-email-lists'
import type {
  DashboardApiAutomationStep,
  DashboardApiAutomationTrigger,
  DashboardApiTopic,
} from '@/types/types/dashboard-api'
import {
  DASHBOARD_SMTP_PLAIN_HOST,
  DASHBOARD_SMTP_PLAIN_PORT,
  DASHBOARD_SMTP_PORT,
} from '@repo/api/constants/dashboard-smtp'
import {
  DASHBOARD_AUTOMATION_STATUSES,
  DASHBOARD_AUTOMATION_STEP_KINDS,
} from '@repo/api/constants/dashboard-automations'
import { DASHBOARD_MOST_AI_STEPS_PER_DAY } from '@repo/api/constants/dashboard-plans'
import {
  SITE_WEBHOOKS_DELIVERIES,
  SITE_WEBHOOKS_ENDPOINT,
  SITE_WEBHOOKS_ENDPOINTS,
} from '@/constants/site-webhooks'
import {
  DASHBOARD_TOPIC_CHOICES,
  DASHBOARD_TOPIC_VISIBILITIES,
} from '@repo/api/constants/dashboard-people'
import {
  DASHBOARD_DELIVERY_COLUMNS,
  DASHBOARD_WEBHOOK_COLUMNS,
} from '@/constants/dashboard-webhook-lists'
import {
  DASHBOARD_TEST_KEY_PREFIX,
  dashboardSandboxAddress,
} from '@repo/api/constants/dashboard-sandbox'
import {
  DESIGN_SYSTEM_EMAIL_COLUMNS,
  DESIGN_SYSTEM_EMAIL_ROWS,
} from '@/constants/design-system-data'
import type { DashboardKey, DashboardLog, DashboardReceivedRow } from '@/types/interfaces/dashboard'
import { DASHBOARD_AUTOMATION_STARTER_IDS } from '@/constants/dashboard-automation-starter-ids'
import type { DashboardTwoFactorSetupState } from '@/types/interfaces/dashboard-two-factor'
import { SITE_BROADCASTS_COLUMNS, SITE_BROADCASTS_ROWS } from '@/constants/site-broadcasts'
import { DASHBOARD_EMAIL_LOOKS, DASHBOARD_EMAIL_TONES } from '@/constants/dashboard-live'
import type { DashboardAutomationItem } from '@/types/interfaces/dashboard-automations'
import { dashboardAutomationStarter } from '@/constants/dashboard-automation-starters'
import type { PropertyListItem, TimelineItem } from '@repo/ui/types/interfaces/shell'
import { HOMEPAGE_TEMPLATE_BASE, HOMEPAGE_TEMPLATE_TAIL } from '@/constants/homepage'
import { DASHBOARD_FILTER_ALL } from '@/constants/dashboard-lists'
import type {
  DashboardSettingsMember,
  DashboardTeamFilters,
} from '@/types/interfaces/dashboard-settings'
import { DASHBOARD_TWO_FACTOR_SETUP_STEPS } from '@/constants/dashboard-two-factor'
import { SITE_API_KEYS_ROWS, SITE_API_KEYS_TOKEN } from '@/constants/site-api-keys'
import type { DashboardSmtpHost } from '@repo/api/types/interfaces/dashboard-host'
import { DASHBOARD_SETTINGS_MEMBER_COLUMNS } from '@/constants/dashboard-settings'
import { DASHBOARD_TEMPLATE_COLUMNS } from '@/constants/dashboard-template-lists'
import type { DashboardEmailStatus } from '@repo/api/types/types/dashboard-sets'
import type { DashboardEventItem } from '@/types/interfaces/dashboard-events'
import { DASHBOARD_EMAIL_TOPIC_LABEL } from '@/constants/dashboard-mail-copy'
import type { DesignSystemEmailRow } from '@/types/interfaces/design-system'
import { SITE_AUTOMATIONS_RUN_ROWS } from '@/constants/site-automations'
import { editorListsOf } from '@/lib/dashboard-automation-editor-lists'
import { PRODUCT_KEY_PREFIX } from '@repo/api/constants/product-config'
import type { SiteUnsubscribePart } from '@/types/types/site-audiences'
import { DASHBOARD_EVENTS_COLUMNS } from '@/constants/dashboard-events'
import { SITE_SUPPRESSIONS_ROWS } from '@/constants/site-suppressions'
import { emailSendFields } from '@/lib/dashboard-email-fields'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import type { DataColumn } from '@repo/ui/types/types/ui'
import type { DocsSceneMark } from '@/types/types/docs'
import type { DashboardSettingsView } from '@/types/types/dashboard'
import { m } from '@repo/messages/paraglide/messages'
import { siteLogsLive } from '@/constants/site-logs'

export const DOCS_SCENE_DATE_COLUMNS: string[] = ['sent', 'created', 'time', 'updated']

export const docsSceneNarrow = <Row>(columns: DataColumn<Row>[]): DataColumn<Row>[] =>
  columns.filter(
    (column) =>
      !column.hideBelow ||
      (column.hideBelow === DATA_HIDE_BELOWS.MD && DOCS_SCENE_DATE_COLUMNS.includes(column.id)),
  )

export const DOCS_SCENE_TEST_KEY: string = `${DASHBOARD_TEST_KEY_PREFIX}${SITE_API_KEYS_TOKEN.slice(PRODUCT_KEY_PREFIX.length)}`

export const docsSceneRevokedKey = (): DashboardKey | undefined =>
  SITE_API_KEYS_ROWS().find((row) => row.id === DOCS_SCENE_REVOKED_KEY_ID)

export const DOCS_SCENE_EMAIL_FIELDS = (): DashboardCreateField[] => [
  DASHBOARD_EMAIL_FROM_FIELD(),
  ...DASHBOARD_EMAIL_FIELDS(),
]

export const DOCS_SCENE_EMAIL_COLUMNS = (): DataColumn<DesignSystemEmailRow>[] =>
  docsSceneNarrow(DESIGN_SYSTEM_EMAIL_COLUMNS())

export const DOCS_SCENE_EMAIL_ROWS: DesignSystemEmailRow[] = DESIGN_SYSTEM_EMAIL_ROWS.filter(
  (row) => row.subject !== DOCS_SCENE_EMAIL_SUBJECT,
)

export const docsSceneEmailEvents = (statuses: DashboardEmailStatus[]): TimelineItem[] =>
  statuses.map((status) => ({
    id: status,
    title: DASHBOARD_EMAIL_LOOKS()[status].label,
    time: DOCS_SCENE_EVENT_TIME,
    tone: DASHBOARD_EMAIL_TONES[status],
  }))

export const DOCS_SCENE_EMAIL_EVENTS: TimelineItem[] = docsSceneEmailEvents([
  DASHBOARD_EMAIL_STATUSES.DELIVERED,
  DASHBOARD_EMAIL_STATUSES.SENT,
  DASHBOARD_EMAIL_STATUSES.QUEUED,
])

export const DOCS_SCENE_TEST_EMAIL_EVENTS: TimelineItem[] = docsSceneEmailEvents([
  DASHBOARD_EMAIL_STATUSES.BOUNCED,
  DASHBOARD_EMAIL_STATUSES.SENT,
  DASHBOARD_EMAIL_STATUSES.QUEUED,
])

export const docsSceneTestRow = (
  id: string,
  status: DashboardEmailStatus,
  to: string,
  subject: string,
  sent: string,
): DesignSystemEmailRow => ({
  id,
  to,
  subject,
  status: DASHBOARD_EMAIL_LOOKS()[status].badge,
  statusLabel: DASHBOARD_EMAIL_LOOKS()[status].label,
  sent,
  test: true,
})

export const DOCS_SCENE_TEST_EMAIL_ROWS: DesignSystemEmailRow[] = [
  docsSceneTestRow(
    'em_14',
    DASHBOARD_EMAIL_STATUSES.BOUNCED,
    dashboardSandboxAddress(DASHBOARD_SANDBOX_OUTCOMES.BOUNCED),
    DOCS_SCENE_TEST_EMAIL_SUBJECT,
    'Just now',
  ),
  docsSceneTestRow(
    'em_13',
    DASHBOARD_EMAIL_STATUSES.DELIVERED,
    dashboardSandboxAddress(DASHBOARD_SANDBOX_OUTCOMES.DELIVERED),
    DOCS_SCENE_TEST_EMAIL_SUBJECT,
    '1 minute ago',
  ),
  docsSceneTestRow(
    'em_12',
    DASHBOARD_EMAIL_STATUSES.OPENED,
    dashboardSandboxAddress(DASHBOARD_SANDBOX_OUTCOMES.OPENED),
    'Welcome aboard',
    '6 minutes ago',
  ),
]

export const DOCS_SCENE_SANDBOX_ROWS: DesignSystemEmailRow[] = [
  ...DOCS_SCENE_TEST_EMAIL_ROWS,
  ...DOCS_SCENE_EMAIL_ROWS,
]

export const docsSceneEmailFacts = (values: Record<string, string>): PropertyListItem[] =>
  DASHBOARD_EMAIL_PROPERTIES().map((item) => {
    const value = values[item.id]
    return value === undefined ? item : { ...item, value }
  })

export const DOCS_SCENE_TEST_EMAIL_FACTS = (): PropertyListItem[] => [
  ...docsSceneEmailFacts({
    [DOCS_SCENE_TO_FACT]: dashboardSandboxAddress(DASHBOARD_SANDBOX_OUTCOMES.BOUNCED),
    [DOCS_SCENE_SUBJECT_FACT]: DOCS_SCENE_TEST_EMAIL_SUBJECT,
  }),
  DASHBOARD_TEST_EMAIL_DETAIL(),
]

export const DOCS_SCENE_TOPIC_EMAIL_FACTS = (): PropertyListItem[] => [
  ...docsSceneEmailFacts({ [DOCS_SCENE_SUBJECT_FACT]: DOCS_SCENE_TOPIC_EMAIL_SUBJECT }),
  { id: DOCS_SCENE_TOPIC_FACT, label: DASHBOARD_EMAIL_TOPIC_LABEL(), value: DOCS_SCENE_TOPIC_NAME },
]

export const DOCS_SCENE_TOPICS: DashboardApiTopic[] = [
  ...SITE_AUDIENCES_TOPICS.map((topic) => ({
    object: DASHBOARD_OBJECTS.TOPIC,
    id: topic.id,
    name: topic.name,
    description: topic.description,
    defaultSubscription: topic.start,
    visibility: topic.seen,
    subscription: null,
    createdAt: DOCS_SCENE_TOPIC_CREATED_AT,
    updatedAt: DOCS_SCENE_TOPIC_CREATED_AT,
  })),
  {
    object: DASHBOARD_OBJECTS.TOPIC,
    id: DOCS_SCENE_TOPIC_ID,
    name: DOCS_SCENE_TOPIC_NAME,
    description: DOCS_SCENE_TOPIC_DESCRIPTION,
    defaultSubscription: DASHBOARD_TOPIC_CHOICES.OPT_IN,
    visibility: DASHBOARD_TOPIC_VISIBILITIES.PUBLIC,
    subscription: null,
    createdAt: DOCS_SCENE_TOPIC_CREATED_AT,
    updatedAt: DOCS_SCENE_TOPIC_CREATED_AT,
  },
]

export const DOCS_SCENE_TOPIC_EMAIL_VALUES = (): Record<string, string> => ({
  ...DOCS_SCENE_EMAIL_VALUES,
  subject: DOCS_SCENE_TOPIC_EMAIL_SUBJECT,
  text: DOCS_SCENE_TOPIC_EMAIL_TEXT,
  [DASHBOARD_EMAIL_TOPIC_FIELD().id]: DOCS_SCENE_TOPIC_ID,
})

export const docsSceneTopicEmailFields = (): DashboardCreateField[] =>
  emailSendFields(DOCS_SCENE_DOMAIN, [], DOCS_SCENE_TOPICS)

export const docsSceneDigestDraft = (): DashboardEditorDraft | null => {
  const starter = dashboardAutomationStarter(DASHBOARD_AUTOMATION_STARTER_IDS.WEEKLY_DIGEST)
  const trigger = starter.draft.trigger as DashboardApiAutomationTrigger | undefined
  if (!trigger) return null
  const steps = (starter.draft.steps ?? []) as DashboardApiAutomationStep[]
  return {
    trigger,
    steps: steps.map((step) =>
      step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL
        ? { ...step, topicId: DOCS_SCENE_TOPIC_ID }
        : step,
    ),
  }
}

export const docsSceneDigestLists = (steps: DashboardApiAutomationStep[]): DashboardEditorLists =>
  editorListsOf([], [], [], [], DOCS_SCENE_TOPICS, steps, DASHBOARD_MOST_AI_STEPS_PER_DAY)

export const DOCS_SCENE_RECEIVED_COLUMNS = (): DataColumn<DashboardReceivedRow>[] =>
  docsSceneNarrow(DASHBOARD_RECEIVED_COLUMNS())

export const DOCS_SCENE_RECEIVED_ROWS = (): DashboardReceivedRow[] =>
  SITE_INBOUND_AGES()
    .slice(0, DOCS_SCENE_LIST_ROWS)
    .flatMap((received, index) => {
      const mail = SITE_INBOUND_MAILS[index]
      return mail ? [{ ...mail, received }] : []
    })

export const DOCS_SCENE_RECEIVED_FACTS = (): PropertyListItem[] => [
  ...SITE_INBOUND_EMAIL_PARTIES(),
  ...SITE_INBOUND_EMAIL_FACTS(),
]

export const docsSceneSuppressedRows = (added: boolean): DashboardSuppressed[] =>
  [
    ...(added
      ? [
          {
            id: DOCS_SCENE_SUPPRESSED_ID,
            email: DOCS_SCENE_SUPPRESSED_EMAIL,
            reason: DASHBOARD_SUPPRESSION_REASONS.MANUAL,
            detail: '',
            removable: true,
            added: m['homepage.send.now'](),
          },
        ]
      : []),
    ...SITE_SUPPRESSIONS_ROWS().filter((row) => row.email !== DOCS_SCENE_SUPPRESSED_EMAIL),
  ].slice(0, DOCS_SCENE_LIST_ROWS)

export const docsSceneWebhookRows = (added: boolean): DashboardWebhook[] =>
  SITE_WEBHOOKS_ENDPOINTS().filter((row) => added || row.url !== SITE_WEBHOOKS_ENDPOINT)

export const DOCS_SCENE_WEBHOOK_COLUMNS = (): DataColumn<DashboardWebhook>[] =>
  docsSceneNarrow(DASHBOARD_WEBHOOK_COLUMNS())

export const DOCS_SCENE_DELIVERY_COLUMNS = (): DataColumn<DashboardDeliveryRow>[] =>
  docsSceneNarrow(DASHBOARD_DELIVERY_COLUMNS())

export const DOCS_SCENE_DELIVERIES = (): DashboardDeliveryRow[] =>
  SITE_WEBHOOKS_DELIVERIES().slice(0, DOCS_SCENE_DELIVERY_ROWS)

export const DOCS_SCENE_WEBHOOK_VALUES: Record<string, string> = { url: SITE_WEBHOOKS_ENDPOINT }

export const DOCS_SCENE_SCHEDULED_FACTS = (): PropertyListItem[] =>
  DASHBOARD_EMAIL_PROPERTIES().filter((item) => item.id !== DOCS_SCENE_SENT_FACT)

export const DOCS_SCENE_MEMBER_COLUMNS = (): DataColumn<DashboardSettingsMember>[] =>
  DASHBOARD_SETTINGS_MEMBER_COLUMNS().filter(
    (column) => !column.hideBelow || column.hideBelow === DATA_HIDE_BELOWS.SM,
  )

export const DOCS_SCENE_MEMBERS: DashboardSettingsMember[] = [
  {
    id: 'mem_01',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    role: DASHBOARD_MEMBER_ROLES.OWNER,
    status: DASHBOARD_MEMBER_STATUSES.ACTIVE,
    joined: '12 Nov 2026',
    active: 'Just now',
    invitation: null,
    you: true,
  },
  {
    id: 'mem_02',
    name: 'Grace Hopper',
    email: 'grace@example.com',
    role: DASHBOARD_MEMBER_ROLES.ADMIN,
    status: DASHBOARD_MEMBER_STATUSES.ACTIVE,
    joined: '14 Nov 2026',
    active: '2 hours ago',
    invitation: null,
    you: false,
  },
  {
    id: 'mem_03',
    name: 'linus@example.org',
    email: 'linus@example.org',
    role: DASHBOARD_MEMBER_ROLES.MEMBER,
    status: DASHBOARD_MEMBER_STATUSES.INVITED,
    joined: 'Expires 27 Nov 2026',
    active: 'Invited yesterday',
    invitation: { by: 'Ada Lovelace', expires: '27 Nov 2026', link: null },
    you: false,
  },
]

export const DOCS_SCENE_TEAM_FILTERS: DashboardTeamFilters = {
  query: '',
  setQuery: () => undefined,
  status: [DASHBOARD_FILTER_ALL, () => undefined],
  role: [DASHBOARD_FILTER_ALL, () => undefined],
  matches: () => true,
}

export const DOCS_SCENE_TWO_FACTOR_STATE: DashboardTwoFactorSetupState = {
  step: DASHBOARD_TWO_FACTOR_SETUP_STEPS.SCAN,
  setup: {
    secret: 'JBSWY3DPEHPK3PXP',
    uri: 'otpauth://totp/Acme:ada@example.com?secret=JBSWY3DPEHPK3PXP&issuer=Acme',
  },
  code: '',
  problem: '',
  busy: false,
  attempt: 0,
  backupCodes: [],
  setCode: () => undefined,
  start: () => undefined,
  confirm: () => undefined,
  signInAgain: () => undefined,
  reset: () => undefined,
}

export const DOCS_SCENE_EVENT_COLUMNS = (): DataColumn<DashboardEventItem>[] =>
  docsSceneNarrow(DASHBOARD_EVENTS_COLUMNS())

export const DOCS_SCENE_EVENT_ROWS: DashboardEventItem[] = [
  {
    id: 'evt_01',
    name: 'user.signed_up',
    fields: 'plan: string',
    received: 84,
    lastReceived: '2 minutes ago',
  },
  {
    id: 'evt_02',
    name: 'order.paid',
    fields: 'order_id: string, total: number',
    received: 31,
    lastReceived: '1 hour ago',
  },
  {
    id: 'evt_03',
    name: 'trial.ending',
    fields: 'days_left: number',
    received: 7,
    lastReceived: 'Yesterday',
  },
]

export const DOCS_SCENE_RUN_ROWS = (): DashboardEditorRunRow[] =>
  SITE_AUTOMATIONS_RUN_ROWS().slice(0, DOCS_SCENE_RUN_COUNT)

export const DOCS_SCENE_LOG_COLUMNS = (): DataColumn<DashboardLog>[] =>
  docsSceneNarrow(DASHBOARD_LOG_COLUMNS())

export const DOCS_SCENE_LOG_ROWS = (): DashboardLog[] =>
  siteLogsLive(0).slice(0, DOCS_SCENE_LIST_ROWS)

export const DOCS_SCENE_TEMPLATE_COLUMNS = (): DataColumn<DashboardTemplate>[] =>
  docsSceneNarrow(DASHBOARD_TEMPLATE_COLUMNS())

export const DOCS_SCENE_TEMPLATE_HTML: string = `${HOMEPAGE_TEMPLATE_BASE}${HOMEPAGE_TEMPLATE_TAIL}`

export const DOCS_SCENE_AUDIENCE_COLUMNS = (): DataColumn<DashboardAudience>[] =>
  docsSceneNarrow(SITE_AUDIENCES_AUDIENCE_COLUMNS())

export const DOCS_SCENE_CONTACT_COLUMNS = (): DataColumn<DashboardContact>[] =>
  docsSceneNarrow(SITE_AUDIENCES_CONTACT_COLUMNS())

export const DOCS_SCENE_BROADCAST_COLUMNS = (): DataColumn<DashboardBroadcast>[] =>
  docsSceneNarrow(SITE_BROADCASTS_COLUMNS())

export const DOCS_SCENE_BROADCAST_ROWS = (): DashboardBroadcast[] =>
  SITE_BROADCASTS_ROWS().filter((row) => row.name !== DOCS_SCENE_BROADCAST_NAME)

export const DOCS_SCENE_AUTOMATION_COLUMNS = (): DataColumn<DashboardAutomationItem>[] =>
  docsSceneNarrow(DASHBOARD_AUTOMATIONS_COLUMNS())

export const DOCS_SCENE_AUTOMATION_ROWS: DashboardAutomationItem[] = [
  DASHBOARD_AUTOMATION_STARTER_IDS.WIN_BACK,
  DASHBOARD_AUTOMATION_STARTER_IDS.FAILED_PAYMENT,
  DASHBOARD_AUTOMATION_STARTER_IDS.WEEKLY_DIGEST,
].map((id, index) => ({
  id,
  name: dashboardAutomationStarter(id).label,
  description: '',
  trigger: '',
  status:
    index === DOCS_SCENE_PAUSED_ROW
      ? DASHBOARD_AUTOMATION_STATUSES.PAUSED
      : DASHBOARD_AUTOMATION_STATUSES.ACTIVE,
  stopped: '',
  active: 0,
  entered: 0,
  sent: 0,
  lastRun: '',
}))

export const DOCS_SCENE_AUTOMATION_VALUES: Record<string, string> = {
  [DASHBOARD_AUTOMATIONS_NAME_FIELD]: dashboardAutomationStarter(
    DASHBOARD_AUTOMATION_STARTER_IDS.WELCOME,
  ).label,
  [DASHBOARD_AUTOMATIONS_STARTER_FIELD]: DASHBOARD_AUTOMATION_STARTER_IDS.WELCOME,
}

export const DOCS_SCENE_WEBHOOK_SECRET: string = DOCS_INDEX.delivery.secret

export const DOCS_SCENE_UNSUBSCRIBE_MARKS: Record<SiteUnsubscribePart, DocsSceneMark> = {
  [SITE_UNSUBSCRIBE_PARTS.CONFIRM]: DOCS_SCENE_MARKS.UNSUBSCRIBE_CONFIRM,
  [SITE_UNSUBSCRIBE_PARTS.DONE]: DOCS_SCENE_MARKS.UNSUBSCRIBE_DONE,
  [SITE_UNSUBSCRIBE_PARTS.REASON]: DOCS_SCENE_MARKS.UNSUBSCRIBE_REASON,
  [SITE_UNSUBSCRIBE_PARTS.AGAIN]: DOCS_SCENE_MARKS.UNSUBSCRIBE_AGAIN,
  [SITE_UNSUBSCRIBE_PARTS.TOPICS]: DOCS_SCENE_MARKS.UNSUBSCRIBE_TOPICS,
  [SITE_UNSUBSCRIBE_PARTS.ALL]: DOCS_SCENE_MARKS.UNSUBSCRIBE_ALL,
}

export const DOCS_SCENE_UNSUBSCRIBE_BLOCKS: SiteUnsubscribePart[] = [
  SITE_UNSUBSCRIBE_PARTS.DONE,
  SITE_UNSUBSCRIBE_PARTS.REASON,
  SITE_UNSUBSCRIBE_PARTS.TOPICS,
]

export const DOCS_SCENE_SMTP: DashboardSmtpHost = {
  host: 'mail.example.com',
  port: DASHBOARD_SMTP_PORT,
  plainHost: DASHBOARD_SMTP_PLAIN_HOST,
  plainPort: DASHBOARD_SMTP_PLAIN_PORT,
}

export const DOCS_SCENE_SERVER_VIEWS: Partial<Record<DocsSceneMark, DashboardSettingsView>> = {
  [DOCS_SCENE_MARKS.SERVER_SIGN_UPS]: DASHBOARD_SETTINGS_VIEW_IDS.SIGN_UPS,
  [DOCS_SCENE_MARKS.SERVER_SENDING]: DASHBOARD_SETTINGS_VIEW_IDS.SENDING,
  [DOCS_SCENE_MARKS.SERVER_LIMITS]: DASHBOARD_SETTINGS_VIEW_IDS.LIMITS,
}
