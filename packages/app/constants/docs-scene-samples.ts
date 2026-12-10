import {
  DASHBOARD_EMAIL_PROPERTIES,
  DASHBOARD_LOG_COLUMNS,
  DASHBOARD_RECEIVED_COLUMNS,
} from '@/constants/dashboard'
import { DASHBOARD_EVENTS_COLUMNS } from '@/constants/dashboard-events'
import { DASHBOARD_SETTINGS_MEMBER_COLUMNS } from '@/constants/dashboard-settings'
import { SITE_AUTOMATIONS_RUN_ROWS } from '@/constants/site-automations'
import { DASHBOARD_TWO_FACTOR_SETUP_STEPS } from '@/constants/dashboard-two-factor'
import {
  DASHBOARD_AUTOMATION_STARTER_IDS,
  dashboardAutomationStarter,
} from '@/constants/dashboard-automation-starters'
import {
  DASHBOARD_AUTOMATIONS_COLUMNS,
  DASHBOARD_AUTOMATIONS_NAME_FIELD,
  DASHBOARD_AUTOMATIONS_STARTER_FIELD,
} from '@/constants/dashboard-automations'
import {
  DASHBOARD_BROADCAST_AUDIENCE_FIELD,
  DASHBOARD_BROADCAST_NAME_FIELD,
  DASHBOARD_DELIVERY_COLUMNS,
  DASHBOARD_DESIGN_START_CHOICE,
  DASHBOARD_EMAIL_FIELDS,
  DASHBOARD_EMAIL_FROM_FIELD,
  DASHBOARD_TEMPLATE_COLUMNS,
  DASHBOARD_WEBHOOK_COLUMNS,
} from '@/constants/dashboard-lists'
import { DASHBOARD_EMAIL_LOOKS, DASHBOARD_EMAIL_TONES } from '@/constants/dashboard-live'
import {
  DESIGN_SYSTEM_EMAIL_COLUMNS,
  DESIGN_SYSTEM_EMAIL_ROWS,
} from '@/constants/design-system-data'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import {
  DOCS_SCENE_BROADCAST_NAME,
  DOCS_SCENE_DELIVERY_ROWS,
  DOCS_SCENE_RUN_COUNT,
  DOCS_SCENE_SENT_FACT,
  DOCS_SCENE_EMAIL_SUBJECT,
  DOCS_SCENE_EVENT_TIME,
  DOCS_SCENE_LIST_ROWS,
  DOCS_SCENE_PAUSED_ROW,
  DOCS_SCENE_SUPPRESSED_EMAIL,
  DOCS_SCENE_SUPPRESSED_ID,
} from '@/constants/docs-scenes'
import { HOMEPAGE_TEMPLATE_BASE, HOMEPAGE_TEMPLATE_TAIL } from '@/constants/homepage'
import { SITE_API_KEYS_TOKEN } from '@/constants/site-api-keys'
import {
  SITE_AUDIENCES_AUDIENCE_COLUMNS,
  SITE_AUDIENCES_AUDIENCE_ROWS,
  SITE_AUDIENCES_CONTACT_COLUMNS,
} from '@/constants/site-audiences'
import { SITE_BROADCASTS_COLUMNS, SITE_BROADCASTS_ROWS } from '@/constants/site-broadcasts'
import {
  SITE_INBOUND_AGES,
  SITE_INBOUND_EMAIL_FACTS,
  SITE_INBOUND_EMAIL_PARTIES,
  SITE_INBOUND_MAILS,
} from '@/constants/site-inbound'
import { siteLogsLive } from '@/constants/site-logs'
import { SITE_SUPPRESSIONS_ROWS } from '@/constants/site-suppressions'
import {
  SITE_WEBHOOKS_DELIVERIES,
  SITE_WEBHOOKS_ENDPOINT,
  SITE_WEBHOOKS_ENDPOINTS,
} from '@/constants/site-webhooks'
import type { DashboardLog, DashboardReceivedRow } from '@/types/interfaces/dashboard'
import type { DashboardAutomationItem } from '@/types/interfaces/dashboard-automations'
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
import type { DashboardEditorRunRow } from '@/types/interfaces/dashboard-automation-editor'
import type { DashboardEventItem } from '@/types/interfaces/dashboard-events'
import type { DashboardSettingsMember } from '@/types/interfaces/dashboard-settings'
import type { DashboardTwoFactorSetupState } from '@/types/interfaces/dashboard-two-factor'
import type { DesignSystemEmailRow } from '@/types/interfaces/design-system'
import { DASHBOARD_TEST_KEY_PREFIX } from '@repo/api/constants/dashboard-sandbox'
import { DASHBOARD_AUTOMATION_STATUSES } from '@repo/api/constants/dashboard-automations'
import {
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_SUPPRESSION_REASONS,
} from '@repo/api/constants/dashboard-sets'
import { PRODUCT_KEY_PREFIX } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import type { PropertyListItem, TimelineItem } from '@repo/ui/types/interfaces/shell'
import type { DataColumn } from '@repo/ui/types/types/ui'

export const docsSceneNarrow = <Row>(columns: DataColumn<Row>[]): DataColumn<Row>[] =>
  columns.filter((column) => !column.hideBelow)

export const DOCS_SCENE_TEST_KEY: string = `${DASHBOARD_TEST_KEY_PREFIX}${SITE_API_KEYS_TOKEN.slice(PRODUCT_KEY_PREFIX.length)}`

export const DOCS_SCENE_EMAIL_FIELDS: DashboardCreateField[] = [
  DASHBOARD_EMAIL_FROM_FIELD,
  ...DASHBOARD_EMAIL_FIELDS,
]

export const DOCS_SCENE_EMAIL_COLUMNS: DataColumn<DesignSystemEmailRow>[] = docsSceneNarrow(
  DESIGN_SYSTEM_EMAIL_COLUMNS,
)

export const DOCS_SCENE_EMAIL_ROWS: DesignSystemEmailRow[] = DESIGN_SYSTEM_EMAIL_ROWS.filter(
  (row) => row.subject !== DOCS_SCENE_EMAIL_SUBJECT,
)

export const DOCS_SCENE_EMAIL_EVENTS: TimelineItem[] = [
  DASHBOARD_EMAIL_STATUSES.DELIVERED,
  DASHBOARD_EMAIL_STATUSES.SENT,
  DASHBOARD_EMAIL_STATUSES.QUEUED,
].map((status) => ({
  id: status,
  title: DASHBOARD_EMAIL_LOOKS[status].label,
  time: DOCS_SCENE_EVENT_TIME,
  tone: DASHBOARD_EMAIL_TONES[status],
}))

export const DOCS_SCENE_RECEIVED_COLUMNS: DataColumn<DashboardReceivedRow>[] = docsSceneNarrow(
  DASHBOARD_RECEIVED_COLUMNS,
)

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

export const DOCS_SCENE_WEBHOOK_COLUMNS: DataColumn<DashboardWebhook>[] = docsSceneNarrow(
  DASHBOARD_WEBHOOK_COLUMNS,
)

export const DOCS_SCENE_DELIVERY_COLUMNS: DataColumn<DashboardDeliveryRow>[] = docsSceneNarrow(
  DASHBOARD_DELIVERY_COLUMNS,
)

export const DOCS_SCENE_DELIVERIES = (): DashboardDeliveryRow[] =>
  SITE_WEBHOOKS_DELIVERIES().slice(0, DOCS_SCENE_DELIVERY_ROWS)

export const DOCS_SCENE_WEBHOOK_VALUES: Record<string, string> = { url: SITE_WEBHOOKS_ENDPOINT }

export const DOCS_SCENE_SCHEDULED_FACTS: PropertyListItem[] = DASHBOARD_EMAIL_PROPERTIES.filter(
  (item) => item.id !== DOCS_SCENE_SENT_FACT,
)

export const DOCS_SCENE_MEMBER_COLUMNS: DataColumn<DashboardSettingsMember>[] = docsSceneNarrow(
  DASHBOARD_SETTINGS_MEMBER_COLUMNS,
)

export const DOCS_SCENE_MEMBERS: DashboardSettingsMember[] = [
  {
    id: 'mem_01',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    role: DASHBOARD_MEMBER_ROLES.OWNER,
    joined: '12 Nov 2026',
    active: 'Just now',
    you: true,
  },
  {
    id: 'mem_02',
    name: 'Grace Hopper',
    email: 'grace@example.com',
    role: DASHBOARD_MEMBER_ROLES.ADMIN,
    joined: '14 Nov 2026',
    active: '2 hours ago',
    you: false,
  },
  {
    id: 'mem_03',
    name: 'Linus Torvalds',
    email: 'linus@example.org',
    role: DASHBOARD_MEMBER_ROLES.MEMBER,
    joined: '20 Nov 2026',
    active: 'Yesterday',
    you: false,
  },
]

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

export const DOCS_SCENE_EVENT_COLUMNS: DataColumn<DashboardEventItem>[] =
  docsSceneNarrow(DASHBOARD_EVENTS_COLUMNS)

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

export const DOCS_SCENE_RUN_ROWS: DashboardEditorRunRow[] = SITE_AUTOMATIONS_RUN_ROWS.slice(
  0,
  DOCS_SCENE_RUN_COUNT,
)

export const DOCS_SCENE_LOG_COLUMNS: DataColumn<DashboardLog>[] = docsSceneNarrow(
  DASHBOARD_LOG_COLUMNS,
)

export const DOCS_SCENE_LOG_ROWS = (): DashboardLog[] =>
  siteLogsLive(0).slice(0, DOCS_SCENE_LIST_ROWS)

export const DOCS_SCENE_TEMPLATE_COLUMNS: DataColumn<DashboardTemplate>[] = docsSceneNarrow(
  DASHBOARD_TEMPLATE_COLUMNS,
)

export const DOCS_SCENE_TEMPLATE_HTML: string = `${HOMEPAGE_TEMPLATE_BASE}${HOMEPAGE_TEMPLATE_TAIL}`

export const DOCS_SCENE_AUDIENCE_COLUMNS: DataColumn<DashboardAudience>[] = docsSceneNarrow(
  SITE_AUDIENCES_AUDIENCE_COLUMNS,
)

export const DOCS_SCENE_CONTACT_COLUMNS: DataColumn<DashboardContact>[] = docsSceneNarrow(
  SITE_AUDIENCES_CONTACT_COLUMNS,
)

export const DOCS_SCENE_BROADCAST_COLUMNS: DataColumn<DashboardBroadcast>[] = docsSceneNarrow(
  SITE_BROADCASTS_COLUMNS,
)

export const DOCS_SCENE_BROADCAST_ROWS = (): DashboardBroadcast[] =>
  SITE_BROADCASTS_ROWS().filter((row) => row.name !== DOCS_SCENE_BROADCAST_NAME)

export const DOCS_SCENE_BROADCAST_FIELDS: DashboardCreateField[] = [
  DASHBOARD_BROADCAST_NAME_FIELD,
  {
    ...DASHBOARD_BROADCAST_AUDIENCE_FIELD,
    options: SITE_AUDIENCES_AUDIENCE_ROWS.map((row) => ({
      value: row.id,
      label: row.name,
      description: '',
    })),
  },
  DASHBOARD_DESIGN_START_CHOICE,
]

export const DOCS_SCENE_BROADCAST_VALUES: Record<string, string> = {
  name: DOCS_SCENE_BROADCAST_NAME,
}

export const DOCS_SCENE_AUTOMATION_COLUMNS: DataColumn<DashboardAutomationItem>[] =
  docsSceneNarrow(DASHBOARD_AUTOMATIONS_COLUMNS)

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
