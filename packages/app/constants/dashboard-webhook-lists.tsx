import {
  DASHBOARD_DELIVERY_STATES,
  DASHBOARD_WEBHOOK_EVENTS,
  DASHBOARD_WEBHOOK_FORMATS,
  DASHBOARD_WEBHOOK_STATUSES,
} from '@repo/api/constants/dashboard-sets'
import type {
  DashboardCreateField,
  DashboardDeliveryRow,
  DashboardStatusLook,
  DashboardWebhook,
} from '@/types/interfaces/dashboard-lists'
import type {
  DashboardDeliveryState,
  DashboardWebhookEvent,
  DashboardWebhookStatus,
} from '@repo/api/types/types/dashboard-sets'
import { DASHBOARD_FIELD_KINDS, DASHBOARD_FILTER_ALL } from '@/constants/dashboard-lists'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { DataColumn, DataTableSlot } from '@repo/ui/types/types/ui'
import { m } from '@repo/messages/paraglide/messages'
import { valuesOf } from '@repo/api/constants/sets'
import { Badge } from '@repo/ui/components/badge'

export const DASHBOARD_DELIVERY_LOOKS = (): Record<
  DashboardDeliveryState,
  DashboardStatusLook
> => ({
  [DASHBOARD_DELIVERY_STATES.PENDING]: {
    label: m['dashboard.lists.deliveryLooks.pending.label'](),
    badge: 'warning',
  },
  [DASHBOARD_DELIVERY_STATES.DELIVERED]: {
    label: m['dashboard.lists.deliveryLooks.delivered.label'](),
    badge: 'success',
  },
  [DASHBOARD_DELIVERY_STATES.FAILED]: {
    label: m['dashboard.lists.deliveryLooks.failed.label'](),
    badge: 'danger',
  },
})

export const DASHBOARD_DELIVERY_COLUMNS = (): DataColumn<DashboardDeliveryRow>[] => [
  {
    id: 'event',
    header: m['dashboard.lists.deliveryColumns.event.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.event,
  },
  {
    id: 'state',
    header: m['dashboard.lists.deliveryColumns.state.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={DASHBOARD_DELIVERY_LOOKS()[row.state].badge}>
        {DASHBOARD_DELIVERY_LOOKS()[row.state].label}
      </Badge>
    ),
  },
  {
    id: 'answer',
    header: m['dashboard.lists.deliveryColumns.answer.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    cell: (row) => row.answer,
  },
  {
    id: 'attempts',
    header: m['dashboard.lists.deliveryColumns.attempts.header'](),
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => row.attempts,
  },
  {
    id: 'when',
    header: m['dashboard.lists.deliveryColumns.when.header'](),
    kind: DATA_CELL_KINDS.DATE,
    cell: (row) => row.when,
  },
]

export const DASHBOARD_DELIVERY_EMPTY = (): DataTableSlot => ({
  title: m['dashboard.lists.deliveryEmpty.title'](),
  description: m['dashboard.lists.deliveryEmpty.description'](),
})

export const DASHBOARD_DELIVERY_LIMIT: number = 25

export const DASHBOARD_WEBHOOK_LOOKS = (): Record<DashboardWebhookStatus, DashboardStatusLook> => ({
  [DASHBOARD_WEBHOOK_STATUSES.ENABLED]: {
    label: m['dashboard.lists.webhookLooks.enabled.label'](),
    badge: 'success',
  },
  [DASHBOARD_WEBHOOK_STATUSES.DISABLED]: {
    label: m['dashboard.lists.webhookLooks.disabled.label'](),
    badge: 'neutral',
  },
})

export const DASHBOARD_WEBHOOK_COLUMNS = (): DataColumn<DashboardWebhook>[] => [
  {
    id: 'endpoint',
    header: m['dashboard.lists.webhookColumns.endpoint.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    width: 'w-[40%]',
    cell: (row) => <span className="font-mono text-xs font-normal">{row.url}</span>,
  },
  {
    id: 'events',
    header: m['dashboard.lists.webhookColumns.events.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.events,
  },
  {
    id: 'status',
    header: m['dashboard.lists.webhookColumns.status.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={DASHBOARD_WEBHOOK_LOOKS()[row.status].badge}>
        {DASHBOARD_WEBHOOK_LOOKS()[row.status].label}
      </Badge>
    ),
  },
  {
    id: 'lastDelivery',
    header: m['dashboard.lists.webhookColumns.lastDelivery.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.lastDelivery,
  },
  {
    id: 'created',
    header: m['dashboard.lists.webhookColumns.created.header'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    stacked: (row) => row.created,
    cell: (row) => row.created,
  },
]

export const DASHBOARD_WEBHOOK_STATUS_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.lists.webhookStatusFilters.filterAll.label'](),
    description: '',
  },
  {
    value: DASHBOARD_WEBHOOK_STATUSES.ENABLED,
    label: m['dashboard.lists.webhookStatusFilters.enabled.label'](),
    description: '',
  },
  {
    value: DASHBOARD_WEBHOOK_STATUSES.DISABLED,
    label: m['dashboard.lists.webhookStatusFilters.disabled.label'](),
    description: '',
  },
]

export const dashboardWebhookEventOptions = (untracked: string | null): DesignSystemOption[] => [
  {
    value: 'all',
    label: m['dashboard.lists.webhookEventOptions.all.label'](),
    description: m['dashboard.lists.webhookEventOptions.all.description'](),
  },
  {
    value: 'delivery',
    label: m['dashboard.lists.webhookEventOptions.delivery.label'](),
    description: m['dashboard.lists.webhookEventOptions.delivery.description'](),
  },
  {
    value: 'engagement',
    label: m['dashboard.lists.webhookEventOptions.engagement.label'](),
    description:
      untracked === null
        ? m['dashboard.lists.webhookEventOptions.engagement.description']()
        : m['dashboard.lists.webhookEventOptions.engagement.never']({ name: untracked }),
  },
  {
    value: 'failures',
    label: m['dashboard.lists.webhookEventOptions.failures.label'](),
    description: m['dashboard.lists.webhookEventOptions.failures.description'](),
  },
  {
    value: 'received',
    label: m['dashboard.lists.webhookEventOptions.received.label'](),
    description: m['dashboard.lists.webhookEventOptions.received.description'](),
  },
  {
    value: 'people',
    label: m['dashboard.lists.webhookEventOptions.people.label'](),
    description: m['dashboard.lists.webhookEventOptions.people.description'](),
  },
  {
    value: 'automations',
    label: m['dashboard.lists.webhookEventOptions.automations.label'](),
    description: m['dashboard.lists.webhookEventOptions.automations.description'](),
  },
  {
    value: 'domains',
    label: m['dashboard.lists.webhookEventOptions.domains.label'](),
    description: m['dashboard.lists.webhookEventOptions.domains.description'](),
  },
  {
    value: 'suppressions',
    label: m['dashboard.lists.webhookEventOptions.suppressions.label'](),
    description: m['dashboard.lists.webhookEventOptions.suppressions.description'](),
  },
]

export const DASHBOARD_WEBHOOK_EVENT_SETS: Record<string, DashboardWebhookEvent[]> = {
  all: valuesOf(DASHBOARD_WEBHOOK_EVENTS),
  delivery: [
    DASHBOARD_WEBHOOK_EVENTS.EMAIL_SENT,
    DASHBOARD_WEBHOOK_EVENTS.EMAIL_DELIVERED,
    DASHBOARD_WEBHOOK_EVENTS.EMAIL_DELAYED,
  ],
  engagement: [DASHBOARD_WEBHOOK_EVENTS.EMAIL_OPENED, DASHBOARD_WEBHOOK_EVENTS.EMAIL_CLICKED],
  failures: [
    DASHBOARD_WEBHOOK_EVENTS.EMAIL_BOUNCED,
    DASHBOARD_WEBHOOK_EVENTS.EMAIL_COMPLAINED,
    DASHBOARD_WEBHOOK_EVENTS.EMAIL_FAILED,
  ],
  received: [DASHBOARD_WEBHOOK_EVENTS.EMAIL_RECEIVED],
  people: [
    DASHBOARD_WEBHOOK_EVENTS.CONTACT_CREATED,
    DASHBOARD_WEBHOOK_EVENTS.CONTACT_UPDATED,
    DASHBOARD_WEBHOOK_EVENTS.CONTACT_DELETED,
    DASHBOARD_WEBHOOK_EVENTS.CONTACT_TOPICS_UPDATED,
    DASHBOARD_WEBHOOK_EVENTS.TOPIC_CREATED,
    DASHBOARD_WEBHOOK_EVENTS.TOPIC_UPDATED,
    DASHBOARD_WEBHOOK_EVENTS.TOPIC_DELETED,
  ],
  automations: [
    DASHBOARD_WEBHOOK_EVENTS.AUTOMATION_ENTERED,
    DASHBOARD_WEBHOOK_EVENTS.AUTOMATION_FINISHED,
    DASHBOARD_WEBHOOK_EVENTS.AUTOMATION_STEP,
  ],
  domains: [
    DASHBOARD_WEBHOOK_EVENTS.DOMAIN_CREATED,
    DASHBOARD_WEBHOOK_EVENTS.DOMAIN_UPDATED,
    DASHBOARD_WEBHOOK_EVENTS.DOMAIN_DELETED,
  ],
  suppressions: [
    DASHBOARD_WEBHOOK_EVENTS.SUPPRESSION_ADDED,
    DASHBOARD_WEBHOOK_EVENTS.SUPPRESSION_REMOVED,
  ],
}

export const dashboardWebhookEventsFields = (untracked: string | null): DashboardCreateField[] => [
  {
    id: 'events',
    label: m['dashboard.lists.webhookEventsFields.events.label'](),
    kind: DASHBOARD_FIELD_KINDS.SELECT,
    options: dashboardWebhookEventOptions(untracked),
  },
]

export const DASHBOARD_WEBHOOK_FORMAT_OPTIONS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_WEBHOOK_FORMATS.NATIVE,
    label: m['dashboard.lists.webhookFormatOptions.native.label'](),
    description: m['dashboard.lists.webhookFormatOptions.native.description'](),
  },
  {
    value: DASHBOARD_WEBHOOK_FORMATS.RESEND,
    label: m['dashboard.lists.webhookFormatOptions.resend.label'](),
    description: m['dashboard.lists.webhookFormatOptions.resend.description'](),
  },
]

export const dashboardWebhookFields = (untracked: string | null): DashboardCreateField[] => [
  {
    id: 'url',
    label: m['dashboard.lists.webhookFields.url.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'https://example.com/webhooks',
    required: true,
  },
  {
    id: 'events',
    label: m['dashboard.lists.webhookFields.events.label'](),
    kind: DASHBOARD_FIELD_KINDS.SELECT,
    options: dashboardWebhookEventOptions(untracked),
  },
  {
    id: 'format',
    label: m['dashboard.lists.webhookFields.format.label'](),
    kind: DASHBOARD_FIELD_KINDS.SELECT,
    options: DASHBOARD_WEBHOOK_FORMAT_OPTIONS(),
    more: true,
  },
  {
    id: 'secret',
    label: m['dashboard.lists.webhookFields.secret.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'whsec_...',
    more: true,
  },
]
