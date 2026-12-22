import type {
  DashboardAudience,
  DashboardBlank,
  DashboardBroadcast,
  DashboardContact,
  DashboardCreateField,
  DashboardDeliveryRow,
  DashboardFieldKinds,
  DashboardMessageTabs,
  DashboardStatusLook,
  DashboardSuppressed,
  DashboardTemplate,
  DashboardWebhook,
} from '@/types/interfaces/dashboard-lists'
import {
  DASHBOARD_BROADCAST_STATUSES,
  DASHBOARD_CONTACT_STATUSES,
  DASHBOARD_DELIVERY_STATES,
  DASHBOARD_LOG_OUTCOMES,
  DASHBOARD_REGIONS,
  DASHBOARD_SUPPRESSION_REASONS,
  DASHBOARD_TEMPLATE_STATUSES,
  DASHBOARD_WEBHOOK_EVENTS,
  DASHBOARD_WEBHOOK_FORMATS,
  DASHBOARD_WEBHOOK_STATUSES,
} from '@repo/api/constants/dashboard-sets'
import type {
  DashboardBroadcastStatus,
  DashboardContactStatus,
  DashboardDeliveryState,
  DashboardSuppressionReason,
  DashboardTemplateStatus,
  DashboardWebhookEvent,
  DashboardWebhookStatus,
} from '@repo/api/types/types/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import type { DataColumn, DataTableSlot } from '@repo/ui/types/types/ui'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS, TONE_VALUES } from '@repo/ui/constants/ui'
import { DASHBOARD_PERMISSIONS, DASHBOARD_SCREENS } from '@/constants/dashboard'
import type { TimeFilterValues } from '@repo/ui/types/interfaces/analytics'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import { EMAIL_THUMB_LAYOUTS } from '@repo/ui/constants/email-thumb'
import { DASHBOARD_REGION_LABELS, DASHBOARD_WAITING_LOOK } from '@/constants/dashboard-live'
import { dashboardAction } from '@/constants/dashboard-actions'
import type { TimePreset } from '@repo/api/types/types/ranges'
import type { DashboardScreen } from '@/types/types/dashboard'
import {
  EnvelopeSimple,
  Globe,
  Key,
  Layout,
  ListMagnifyingGlass,
  Megaphone,
  TreeStructure,
  UsersThree,
  Warning,
  WebhooksLogo,
} from '@phosphor-icons/react'
import { TIME_RANGES } from '@repo/api/constants/ranges'
import { valuesOf } from '@repo/api/constants/sets'
import { todayKey } from '@repo/ui/lib/time-range'
import { Badge } from '@repo/ui/components/badge'
import { Hint } from '@repo/ui/components/hint'

export const DASHBOARD_FILTER_ALL: string = 'all'

export const DASHBOARD_DAY_LOCALE: string = 'en-GB'

export const DASHBOARD_DAY_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
}

export const dashboardDayAt = (day: string): number => new Date(`${day}T00:00:00`).getTime()

export const dashboardDayLabel = (day: string = todayKey()): string =>
  new Date(dashboardDayAt(day)).toLocaleDateString(DASHBOARD_DAY_LOCALE, DASHBOARD_DAY_FORMAT)

export const DASHBOARD_NO_MATCHES = (): DataTableSlot => ({
  tone: TONE_VALUES.SEARCH,
  title: m['dashboard.lists.noMatches.title'](),
  description: m['dashboard.lists.noMatches.description'](),
})

export const DASHBOARD_BLANKS: Partial<Record<DashboardScreen, DashboardBlank>> = {
  [DASHBOARD_SCREENS.EMAILS]: {
    icon: EnvelopeSimple,
    title: () => m['dashboard.lists.blanks.emails.title'](),
    description: () => m['dashboard.lists.blanks.emails.description'](),
  },
  [DASHBOARD_SCREENS.BROADCASTS]: {
    icon: Megaphone,
    title: () => m['dashboard.lists.blanks.broadcasts.title'](),
    description: () => m['dashboard.lists.blanks.broadcasts.description'](),
  },
  [DASHBOARD_SCREENS.AUDIENCES]: {
    icon: UsersThree,
    title: () => m['dashboard.lists.blanks.audiences.title'](),
    description: () => m['dashboard.lists.blanks.audiences.description'](),
  },
  [DASHBOARD_SCREENS.TEMPLATES]: {
    icon: Layout,
    title: () => m['dashboard.lists.blanks.templates.title'](),
    description: () => m['dashboard.lists.blanks.templates.description'](),
  },
  [DASHBOARD_SCREENS.AUTOMATIONS]: {
    icon: TreeStructure,
    title: () => m['dashboard.lists.blanks.automations.title'](),
    description: () => m['dashboard.lists.blanks.automations.description'](),
  },
  [DASHBOARD_SCREENS.EVENTS]: {
    icon: TreeStructure,
    title: () => m['dashboard.lists.blanks.events.title'](),
    description: () => m['dashboard.lists.blanks.events.description'](),
  },
  [DASHBOARD_SCREENS.DOMAINS]: {
    icon: Globe,
    title: () => m['dashboard.lists.blanks.domains.title'](),
    description: () => m['dashboard.lists.blanks.domains.description'](),
  },
  [DASHBOARD_SCREENS.API_KEYS]: {
    icon: Key,
    title: () => m['dashboard.lists.blanks.apiKeys.title'](),
    description: () => m['dashboard.lists.blanks.apiKeys.description'](),
  },
  [DASHBOARD_SCREENS.WEBHOOKS]: {
    icon: WebhooksLogo,
    title: () => m['dashboard.lists.blanks.webhooks.title'](),
    description: () => m['dashboard.lists.blanks.webhooks.description'](),
  },
  [DASHBOARD_SCREENS.LOGS]: {
    icon: ListMagnifyingGlass,
    title: () => m['dashboard.lists.blanks.logs.title'](),
    description: () => m['dashboard.lists.blanks.logs.description'](),
  },
  [DASHBOARD_SCREENS.AUDIENCE]: {
    icon: UsersThree,
    title: () => m['dashboard.lists.blanks.audience.title'](),
    description: () => m['dashboard.lists.blanks.audience.description'](),
  },
  [DASHBOARD_SCREENS.RECEIVED]: {
    icon: EnvelopeSimple,
    title: () => m['dashboard.lists.blanks.received.title'](),
    description: () => m['dashboard.lists.blanks.received.description'](),
  },
  [DASHBOARD_SCREENS.SUPPRESSED]: {
    icon: EnvelopeSimple,
    title: () => m['dashboard.lists.blanks.suppressed.title'](),
    description: () => m['dashboard.lists.blanks.suppressed.description'](),
  },
}

export const DASHBOARD_SUPPRESSED_OFF = (): DataTableSlot => ({
  icon: EnvelopeSimple,
  title: m['dashboard.lists.suppressedOff.title'](),
  description: m['dashboard.lists.suppressedOff.description'](),
})

export const dashboardEmpty = (
  screen: DashboardScreen,
  narrowed: boolean,
  onCreate?: () => void,
): DataTableSlot => {
  const blank = DASHBOARD_BLANKS[screen]
  if (narrowed || !blank) return DASHBOARD_NO_MATCHES()
  const action = dashboardAction(screen)
  return {
    icon: blank.icon,
    title: blank.title(),
    description: blank.description(),
    action:
      action && onCreate
        ? { label: action.label(), onClick: onCreate, icon: action.icon }
        : undefined,
  }
}

export const DASHBOARD_FIELD_KINDS: DashboardFieldKinds = {
  TEXT: 'text',
  SELECT: 'select',
  LONG: 'long',
  WHEN: 'when',
  FILES: 'files',
}

export const DASHBOARD_FIELD_NONE: string = 'none'

export const DASHBOARD_MORE_FIELDS_LABEL = (): string => m['dashboard.lists.moreFieldsLabel']()

export const DASHBOARD_CREATE_CANCEL = (): string => m['common.actions.cancel']()

export const DASHBOARD_PAIR_LINES: RegExp = /\n+/

export const DASHBOARD_PAIR_LIST: RegExp = /[\s,]+/

export const DASHBOARD_PAIR_SEPARATOR: string = '='

export const DASHBOARD_BASE64_CHUNK: number = 32768

export const dashboardPairs = (
  text: string | undefined,
  split: RegExp,
): Record<string, string> | undefined => {
  const pairs = (text ?? '')
    .split(split)
    .map((part) => part.trim())
    .filter((part) => part.indexOf(DASHBOARD_PAIR_SEPARATOR) > 0)
    .map((part): [string, string] => [
      part.slice(0, part.indexOf(DASHBOARD_PAIR_SEPARATOR)).trim(),
      part.slice(part.indexOf(DASHBOARD_PAIR_SEPARATOR) + 1).trim(),
    ])
  return pairs.length > 0 ? Object.fromEntries(pairs) : undefined
}

export const DASHBOARD_WHEN_INPUT: string = 'datetime-local'

export const DASHBOARD_ADDRESS_SPLIT: RegExp = /[\s,;]+/

export const DASHBOARD_LONG_FIELD_ROWS: number = 5

export const DASHBOARD_EMAIL_RANGE: TimePreset = TIME_RANGES.WEEK

export const DASHBOARD_EMAIL_TIME: TimeFilterValues = {
  range: DASHBOARD_EMAIL_RANGE,
  from: '',
  to: '',
}

export const DASHBOARD_LOG_RANGE: TimePreset = TIME_RANGES.ALL

export const DASHBOARD_LOG_TIME: TimeFilterValues = {
  range: DASHBOARD_LOG_RANGE,
  from: '',
  to: '',
}

export const DASHBOARD_RECEIVED_DOMAIN_ALL = (): DesignSystemOption => ({
  value: DASHBOARD_FILTER_ALL,
  label: m['dashboard.lists.receivedDomainAll.label'](),
  description: '',
})

export const DASHBOARD_EMAIL_FROM_FIELD = (): DashboardCreateField => ({
  id: 'from',
  label: m['dashboard.lists.emailFromField.label'](),
  kind: DASHBOARD_FIELD_KINDS.TEXT,
  placeholder: m['dashboard.lists.emailFromField.placeholder'](),
  required: true,
})

export const DASHBOARD_EMAIL_FIELDS = (): DashboardCreateField[] => [
  {
    id: 'to',
    label: m['dashboard.lists.emailFields.to.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.lists.emailFields.to.placeholder'](),
    required: true,
  },
  {
    id: 'subject',
    label: m['dashboard.lists.emailFields.subject.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.lists.emailFields.subject.placeholder'](),
    required: true,
    optionalWith: 'template',
  },
  {
    id: 'text',
    label: m['dashboard.lists.emailFields.text.label'](),
    kind: DASHBOARD_FIELD_KINDS.LONG,
    placeholder: m['dashboard.lists.emailFields.text.placeholder'](),
    required: true,
    optionalWith: 'template',
  },
  {
    id: 'cc',
    label: m['dashboard.lists.emailFields.cc.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.lists.emailFields.cc.placeholder'](),
    more: true,
  },
  {
    id: 'bcc',
    label: m['dashboard.lists.emailFields.bcc.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.lists.emailFields.bcc.placeholder'](),
    more: true,
  },
  {
    id: 'replyTo',
    label: m['dashboard.lists.emailFields.replyTo.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.lists.emailFields.replyTo.placeholder'](),
    more: true,
  },
  {
    id: 'template',
    label: m['dashboard.lists.emailFields.template.label'](),
    kind: DASHBOARD_FIELD_KINDS.SELECT,
    more: true,
  },
  {
    id: 'variables',
    label: m['dashboard.lists.emailFields.variables.label'](),
    kind: DASHBOARD_FIELD_KINDS.LONG,
    placeholder: 'FIRST_NAME=Ada',
    more: true,
  },
  {
    id: 'tags',
    label: m['dashboard.lists.emailFields.tags.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'campaign=welcome, plan=pro',
    more: true,
  },
  {
    id: 'attachments',
    label: m['dashboard.lists.emailFields.attachments.label'](),
    kind: DASHBOARD_FIELD_KINDS.FILES,
    more: true,
  },
  {
    id: 'scheduledAt',
    label: m['dashboard.lists.emailFields.scheduledAt.label'](),
    kind: DASHBOARD_FIELD_KINDS.WHEN,
    more: true,
  },
]

export const DASHBOARD_EMAIL_TEMPLATE_FIELD: string = 'template'

export const DASHBOARD_EMAIL_ATTACHMENTS_FIELD: string = 'attachments'

export const DASHBOARD_EMAIL_TEMPLATE_NONE = (): DesignSystemOption => ({
  value: DASHBOARD_FIELD_NONE,
  label: m['dashboard.lists.emailTemplateNone.label'](),
  description: m['dashboard.lists.emailTemplateNone.description'](),
})

export const DASHBOARD_EMAIL_TOPIC_FIELD = (): DashboardCreateField => ({
  id: 'topicId',
  label: m['dashboard.lists.emailTopicField.label'](),
  kind: DASHBOARD_FIELD_KINDS.SELECT,
  more: true,
  demo: 'email-topic',
})

export const DASHBOARD_EMAIL_TOPIC_AFTER: string = 'replyTo'

export const DASHBOARD_EMAIL_TOPIC_NONE = (): DesignSystemOption => ({
  value: DASHBOARD_FIELD_NONE,
  label: m['dashboard.lists.emailTopicNone.label'](),
  description: m['dashboard.lists.emailTopicNone.description'](),
})

export const DASHBOARD_RESCHEDULE_FIELDS = (): DashboardCreateField[] => [
  {
    id: 'scheduledAt',
    label: m['dashboard.lists.rescheduleFields.scheduledAt.label'](),
    kind: DASHBOARD_FIELD_KINDS.WHEN,
    required: true,
  },
]

export const dashboardAddresses = (text: string | undefined): string[] | undefined => {
  const found = (text ?? '').split(DASHBOARD_ADDRESS_SPLIT).filter(Boolean)
  return found.length > 0 ? found : undefined
}

export const dashboardMomentOf = (local: string | undefined): string | undefined =>
  local ? new Date(local).toISOString() : undefined

export const DASHBOARD_EMAIL_DEFAULT_SENDER: string = 'hello'

export const DASHBOARD_AUDIENCE_RANGE: TimePreset = TIME_RANGES.ALL

export const DASHBOARD_AUDIENCE_TIME: TimeFilterValues = {
  range: DASHBOARD_AUDIENCE_RANGE,
  from: '',
  to: '',
}

export const DASHBOARD_AUDIENCE_COLUMNS = (): DataColumn<DashboardAudience>[] => [
  {
    id: 'name',
    header: m['dashboard.lists.audienceColumns.name.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.name,
  },
  {
    id: 'contacts',
    header: m['dashboard.lists.audienceColumns.contacts.header'](),
    kind: DATA_CELL_KINDS.NUMBER,
    cell: (row) => row.contacts.toLocaleString(),
  },
  {
    id: 'subscribed',
    header: m['dashboard.lists.audienceColumns.subscribed.header'](),
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.subscribed.toLocaleString(),
  },
  {
    id: 'unsubscribed',
    header: m['dashboard.lists.audienceColumns.unsubscribed.header'](),
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.unsubscribed.toLocaleString(),
  },
  {
    id: 'created',
    header: m['dashboard.lists.audienceColumns.created.header'](),
    kind: DATA_CELL_KINDS.DATE,
    cell: (row) => dashboardDayLabel(row.day),
  },
]

export const DASHBOARD_CONTACT_LOOKS = (): Record<DashboardContactStatus, DashboardStatusLook> => ({
  [DASHBOARD_CONTACT_STATUSES.SUBSCRIBED]: {
    label: m['dashboard.lists.contactLooks.subscribed.label'](),
    badge: 'success',
  },
  [DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED]: {
    label: m['dashboard.lists.contactLooks.unsubscribed.label'](),
    badge: 'neutral',
  },
})

export const DASHBOARD_CONTACT_COLUMNS = (): DataColumn<DashboardContact>[] => [
  {
    id: 'email',
    header: m['dashboard.lists.contactColumns.email.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.email,
  },
  {
    id: 'name',
    header: m['dashboard.lists.contactColumns.name.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.name,
  },
  {
    id: 'status',
    header: m['dashboard.lists.contactColumns.status.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={DASHBOARD_CONTACT_LOOKS()[row.status].badge}>
        {DASHBOARD_CONTACT_LOOKS()[row.status].label}
      </Badge>
    ),
  },
  {
    id: 'added',
    header: m['dashboard.lists.contactColumns.added.header'](),
    kind: DATA_CELL_KINDS.DATE,
    cell: (row) => row.added,
  },
]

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

export const DASHBOARD_SUPPRESSION_LOOKS = (): Record<
  DashboardSuppressionReason,
  DashboardStatusLook
> => ({
  [DASHBOARD_SUPPRESSION_REASONS.BOUNCE]: {
    label: m['dashboard.lists.suppressionLooks.bounce.label'](),
    badge: 'danger',
  },
  [DASHBOARD_SUPPRESSION_REASONS.COMPLAINT]: {
    label: m['dashboard.lists.suppressionLooks.complaint.label'](),
    badge: 'danger',
  },
  [DASHBOARD_SUPPRESSION_REASONS.MANUAL]: {
    label: m['dashboard.lists.suppressionLooks.manual.label'](),
    badge: 'neutral',
  },
})

export const DASHBOARD_SUPPRESSED_COLUMNS = (): DataColumn<DashboardSuppressed>[] => [
  {
    id: 'email',
    header: m['dashboard.lists.suppressedColumns.email.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.email,
  },
  {
    id: 'reason',
    header: m['dashboard.lists.suppressedColumns.reason.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={DASHBOARD_SUPPRESSION_LOOKS()[row.reason].badge}>
        {DASHBOARD_SUPPRESSION_LOOKS()[row.reason].label}
      </Badge>
    ),
  },
  {
    id: 'detail',
    header: m['dashboard.lists.suppressedColumns.detail.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.detail,
  },
  {
    id: 'added',
    header: m['dashboard.lists.suppressedColumns.added.header'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => row.added,
  },
]

export const DASHBOARD_SUPPRESSION_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.lists.suppressionFilters.filterAll.label'](),
    description: '',
  },
  {
    value: DASHBOARD_SUPPRESSION_REASONS.BOUNCE,
    label: m['dashboard.lists.suppressionFilters.bounce.label'](),
    description: '',
  },
  {
    value: DASHBOARD_SUPPRESSION_REASONS.COMPLAINT,
    label: m['dashboard.lists.suppressionFilters.complaint.label'](),
    description: '',
  },
  {
    value: DASHBOARD_SUPPRESSION_REASONS.MANUAL,
    label: m['dashboard.lists.suppressionFilters.manual.label'](),
    description: '',
  },
]

export const DASHBOARD_SUPPRESSION_FIELDS = (): DashboardCreateField[] => [
  {
    id: 'email',
    label: m['dashboard.lists.suppressionFields.email.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.lists.suppressionFields.email.placeholder'](),
    required: true,
  },
]

export const DASHBOARD_SUPPRESSION_PAGE: number = 50

export const DASHBOARD_CONTACT_STATUS_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.lists.contactStatusFilters.filterAll.label'](),
    description: '',
  },
  {
    value: DASHBOARD_CONTACT_STATUSES.SUBSCRIBED,
    label: m['dashboard.lists.contactStatusFilters.subscribed.label'](),
    description: '',
  },
  {
    value: DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED,
    label: m['dashboard.lists.contactStatusFilters.unsubscribed.label'](),
    description: '',
  },
]

export const DASHBOARD_CONTACT_FIELDS = (): DashboardCreateField[] => [
  {
    id: 'email',
    label: m['dashboard.lists.contactFields.email.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.lists.contactFields.email.placeholder'](),
    required: true,
  },
  {
    id: 'firstName',
    label: m['dashboard.lists.contactFields.firstName.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.lists.contactFields.firstName.placeholder'](),
  },
  {
    id: 'lastName',
    label: m['dashboard.lists.contactFields.lastName.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.lists.contactFields.lastName.placeholder'](),
  },
]

export const DASHBOARD_AUDIENCE_FIELDS = (): DashboardCreateField[] => [
  {
    id: 'name',
    label: m['dashboard.lists.audienceFields.name.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.lists.audienceFields.name.placeholder'](),
    required: true,
  },
]

export const DASHBOARD_BROADCAST_LOOKS = (): Record<
  DashboardBroadcastStatus,
  DashboardStatusLook
> => ({
  [DASHBOARD_BROADCAST_STATUSES.DRAFT]: {
    label: m['dashboard.lists.broadcastLooks.draft.label'](),
    badge: 'neutral',
  },
  [DASHBOARD_BROADCAST_STATUSES.SCHEDULED]: {
    label: m['dashboard.lists.broadcastLooks.scheduled.label'](),
    badge: 'info',
  },
  [DASHBOARD_BROADCAST_STATUSES.SENDING]: {
    label: m['dashboard.lists.broadcastLooks.sending.label'](),
    badge: 'info',
  },
  [DASHBOARD_BROADCAST_STATUSES.SENT]: {
    label: m['dashboard.lists.broadcastLooks.sent.label'](),
    badge: 'success',
  },
})

export const DASHBOARD_BROADCAST_WAITING_HINT = (): string =>
  m['dashboard.lists.broadcastWaitingHint']()

export const dashboardBroadcastLook = (
  status: DashboardBroadcastStatus,
  waiting: boolean | undefined,
): DashboardStatusLook =>
  waiting ? DASHBOARD_WAITING_LOOK() : DASHBOARD_BROADCAST_LOOKS()[status]

export const DASHBOARD_BROADCAST_UNSCHEDULED = (): string =>
  m['dashboard.lists.broadcastUnscheduled']()

export const DASHBOARD_BROADCAST_COLUMNS = (): DataColumn<DashboardBroadcast>[] => [
  {
    id: 'name',
    header: m['dashboard.lists.broadcastColumns.name.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.name,
  },
  {
    id: 'status',
    header: m['dashboard.lists.broadcastColumns.status.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Hint label={row.waiting ? DASHBOARD_BROADCAST_WAITING_HINT() : undefined}>
        <Badge
          variant={dashboardBroadcastLook(row.status, row.waiting).badge}
          className={row.waiting ? 'relative z-[1] gap-1' : undefined}
          tabIndex={row.waiting ? 0 : undefined}
        >
          {row.waiting ? <Warning aria-hidden className="size-3" /> : null}
          {dashboardBroadcastLook(row.status, row.waiting).label}
        </Badge>
      </Hint>
    ),
  },
  {
    id: 'audience',
    header: m['dashboard.lists.broadcastColumns.audience.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.audience,
  },
  {
    id: 'recipients',
    header: m['dashboard.lists.broadcastColumns.recipients.header'](),
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.recipients.toLocaleString(),
  },
  {
    id: 'delivered',
    header: m['dashboard.lists.broadcastColumns.delivered.header'](),
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => (row.delivered === null ? null : `${row.delivered}%`),
  },
  {
    id: 'when',
    header: m['dashboard.lists.broadcastColumns.when.header'](),
    kind: DATA_CELL_KINDS.DATE,
    cell: (row) => row.when,
  },
]

export const DASHBOARD_BROADCAST_STATUS_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.lists.broadcastStatusFilters.filterAll.label'](),
    description: '',
  },
  {
    value: DASHBOARD_BROADCAST_STATUSES.DRAFT,
    label: m['dashboard.lists.broadcastStatusFilters.draft.label'](),
    description: '',
  },
  {
    value: DASHBOARD_BROADCAST_STATUSES.SCHEDULED,
    label: m['dashboard.lists.broadcastStatusFilters.scheduled.label'](),
    description: '',
  },
  {
    value: DASHBOARD_BROADCAST_STATUSES.SENT,
    label: m['dashboard.lists.broadcastStatusFilters.sent.label'](),
    description: '',
  },
]

export const DASHBOARD_BROADCAST_AUDIENCE_ALL = (): DesignSystemOption => ({
  value: DASHBOARD_FILTER_ALL,
  label: m['dashboard.lists.broadcastAudienceAll.label'](),
  description: '',
})

export const DASHBOARD_BROADCAST_AUDIENCE_FIELD = (): DashboardCreateField => ({
  id: 'audience',
  label: m['dashboard.lists.broadcastAudienceField.label'](),
  kind: DASHBOARD_FIELD_KINDS.SELECT,
  required: true,
})

export const DASHBOARD_TEMPLATE_LOOKS = (): Record<
  DashboardTemplateStatus,
  DashboardStatusLook
> => ({
  [DASHBOARD_TEMPLATE_STATUSES.DRAFT]: {
    label: m['dashboard.lists.templateLooks.draft.label'](),
    badge: 'neutral',
  },
  [DASHBOARD_TEMPLATE_STATUSES.PUBLISHED]: {
    label: m['dashboard.lists.templateLooks.published.label'](),
    badge: 'success',
  },
})

export const DESIGN_SYSTEM_THUMB_CARD_SAMPLES = (): DashboardTemplate[] => [
  {
    id: 'tpl_06',
    name: m['dashboard.lists.designSystemThumbCardSamples.tpl06.name'](),
    alias: 'welcome-email',
    status: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED,
    layout: EMAIL_THUMB_LAYOUTS.START,
    html: '',
    updated: m['dashboard.lists.designSystemThumbCardSamples.tpl06.updated'](),
  },
  {
    id: 'tpl_05',
    name: m['dashboard.lists.designSystemThumbCardSamples.tpl05.name'](),
    alias: 'password-reset',
    status: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED,
    layout: EMAIL_THUMB_LAYOUTS.CENTER,
    html: '',
    updated: m['dashboard.lists.designSystemThumbCardSamples.tpl05.updated'](),
  },
  {
    id: 'tpl_04',
    name: m['dashboard.lists.designSystemThumbCardSamples.tpl04.name'](),
    alias: 'monthly-receipt',
    status: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED,
    layout: EMAIL_THUMB_LAYOUTS.SPLIT,
    html: '',
    updated: m['dashboard.lists.designSystemThumbCardSamples.tpl04.updated'](),
  },
]

export const DASHBOARD_TEMPLATE_COLUMNS = (): DataColumn<DashboardTemplate>[] => [
  {
    id: 'name',
    header: m['dashboard.lists.templateColumns.name.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.name,
  },
  {
    id: 'alias',
    header: m['dashboard.lists.templateColumns.alias.header'](),
    kind: DATA_CELL_KINDS.MONO,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.alias,
  },
  {
    id: 'status',
    header: m['dashboard.lists.templateColumns.status.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={DASHBOARD_TEMPLATE_LOOKS()[row.status].badge}>
        {DASHBOARD_TEMPLATE_LOOKS()[row.status].label}
      </Badge>
    ),
  },
  {
    id: 'updated',
    header: m['dashboard.lists.templateColumns.updated.header'](),
    kind: DATA_CELL_KINDS.DATE,
    cell: (row) => row.updated,
  },
]

export const DASHBOARD_TEMPLATE_STATUS_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.lists.templateStatusFilters.filterAll.label'](),
    description: '',
  },
  {
    value: DASHBOARD_TEMPLATE_STATUSES.DRAFT,
    label: m['dashboard.lists.templateStatusFilters.draft.label'](),
    description: '',
  },
  {
    value: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED,
    label: m['dashboard.lists.templateStatusFilters.published.label'](),
    description: '',
  },
]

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

export const DASHBOARD_WEBHOOK_EVENT_OPTIONS = (): DesignSystemOption[] => [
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
    description: m['dashboard.lists.webhookEventOptions.engagement.description'](),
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

export const DASHBOARD_WEBHOOK_EVENTS_FIELDS = (): DashboardCreateField[] => [
  {
    id: 'events',
    label: m['dashboard.lists.webhookEventsFields.events.label'](),
    kind: DASHBOARD_FIELD_KINDS.SELECT,
    options: DASHBOARD_WEBHOOK_EVENT_OPTIONS(),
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

export const DASHBOARD_WEBHOOK_FIELDS = (): DashboardCreateField[] => [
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
    options: DASHBOARD_WEBHOOK_EVENT_OPTIONS(),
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

export const DASHBOARD_DOMAIN_STATUS_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.lists.domainStatusFilters.filterAll.label'](),
    description: '',
  },
  {
    value: 'verified',
    label: m['dashboard.lists.domainStatusFilters.verified.label'](),
    description: '',
  },
  {
    value: 'pending',
    label: m['dashboard.lists.domainStatusFilters.pending.label'](),
    description: '',
  },
  {
    value: 'failed',
    label: m['dashboard.lists.domainStatusFilters.failed.label'](),
    description: '',
  },
]

export const DASHBOARD_REGION_OPTIONS: DesignSystemOption[] = valuesOf(DASHBOARD_REGIONS).map(
  (region) => ({ value: region, label: DASHBOARD_REGION_LABELS[region]?.(), description: '' }),
)

export const DASHBOARD_REGION_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.lists.regionFilters.0.label'](),
    description: '',
  },
  ...DASHBOARD_REGION_OPTIONS,
]

export const DASHBOARD_DOMAIN_FIELDS = (): DashboardCreateField[] => [
  {
    id: 'domain',
    label: m['dashboard.lists.domainFields.domain.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'mail.example.com',
    required: true,
  },
  {
    id: 'region',
    label: m['dashboard.lists.domainFields.region.label'](),
    kind: DASHBOARD_FIELD_KINDS.SELECT,
    options: DASHBOARD_REGION_OPTIONS,
  },
]

export const DASHBOARD_PERMISSION_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.lists.permissionFilters.0.label'](),
    description: '',
  },
  ...DASHBOARD_PERMISSIONS().map((permission) => ({
    value: permission.value,
    label: permission.label,
    description: '',
  })),
]

export const DASHBOARD_LOG_STATUS_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.lists.logStatusFilters.filterAll.label'](),
    description: '',
  },
  {
    value: DASHBOARD_LOG_OUTCOMES.SUCCESS,
    label: m['dashboard.lists.logStatusFilters.success.label'](),
    description: '',
  },
  {
    value: DASHBOARD_LOG_OUTCOMES.CLIENT_ERROR,
    label: m['dashboard.lists.logStatusFilters.clientError.label'](),
    description: '',
  },
  {
    value: DASHBOARD_LOG_OUTCOMES.SERVER_ERROR,
    label: m['dashboard.lists.logStatusFilters.serverError.label'](),
    description: '',
  },
]

export const DASHBOARD_LOG_METHOD_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.lists.logMethodFilters.filterAll.label'](),
    description: '',
  },
  { value: 'GET', label: m['dashboard.lists.logMethodFilters.get.label'](), description: '' },
  { value: 'POST', label: m['dashboard.lists.logMethodFilters.post.label'](), description: '' },
  { value: 'PATCH', label: m['dashboard.lists.logMethodFilters.patch.label'](), description: '' },
  { value: 'DELETE', label: m['dashboard.lists.logMethodFilters.delete.label'](), description: '' },
]

export const DASHBOARD_MESSAGE_TABS: DashboardMessageTabs = {
  PREVIEW: 'preview',
  TEXT: 'text',
  JSON: 'json',
}

export const DASHBOARD_MESSAGE_TAB_VALUES: string[] = [
  DASHBOARD_MESSAGE_TABS.PREVIEW,
  DASHBOARD_MESSAGE_TABS.TEXT,
  DASHBOARD_MESSAGE_TABS.JSON,
]
