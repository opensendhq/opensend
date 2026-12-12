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
import type { DataColumn, DataTableSlot } from '@repo/ui/types/types/ui'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS, TONE_VALUES } from '@repo/ui/constants/ui'
import { DASHBOARD_PERMISSIONS, DASHBOARD_SCREENS } from '@/constants/dashboard'
import type { TimeFilterValues } from '@repo/ui/types/interfaces/analytics'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import { EMAIL_THUMB_LAYOUTS } from '@repo/ui/constants/email-thumb'
import { DASHBOARD_REGION_LABELS } from '@/constants/dashboard-live'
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
  WebhooksLogo,
} from '@phosphor-icons/react'
import { TIME_RANGES } from '@repo/api/constants/ranges'
import { valuesOf } from '@repo/api/constants/sets'
import { todayKey } from '@repo/ui/lib/time-range'
import { Badge } from '@repo/ui/components/badge'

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

export const DASHBOARD_NO_MATCHES: DataTableSlot = {
  tone: TONE_VALUES.SEARCH,
  title: 'No matches',
  description: 'Try a shorter word.',
}

export const DASHBOARD_BLANKS: Partial<Record<DashboardScreen, DashboardBlank>> = {
  [DASHBOARD_SCREENS.EMAILS]: {
    icon: EnvelopeSimple,
    title: 'No emails yet',
    description: 'Send your first email.',
  },
  [DASHBOARD_SCREENS.BROADCASTS]: {
    icon: Megaphone,
    title: 'No broadcasts yet',
    description: 'Send one message to everyone.',
  },
  [DASHBOARD_SCREENS.AUDIENCES]: {
    icon: UsersThree,
    title: 'No audiences yet',
    description: 'Group contacts who opted in.',
  },
  [DASHBOARD_SCREENS.TEMPLATES]: {
    icon: Layout,
    title: 'No templates yet',
    description: 'Save a layout, reuse it.',
  },
  [DASHBOARD_SCREENS.AUTOMATIONS]: {
    icon: TreeStructure,
    title: 'No automations yet',
    description: 'Send messages on a trigger.',
  },
  [DASHBOARD_SCREENS.EVENTS]: {
    icon: TreeStructure,
    title: 'No events yet',
    description: 'Send one from your app.',
  },
  [DASHBOARD_SCREENS.DOMAINS]: {
    icon: Globe,
    title: 'No domains yet',
    description: 'Verify a domain to send.',
  },
  [DASHBOARD_SCREENS.API_KEYS]: {
    icon: Key,
    title: 'No API keys yet',
    description: 'Create a key to send.',
  },
  [DASHBOARD_SCREENS.WEBHOOKS]: {
    icon: WebhooksLogo,
    title: 'No webhooks yet',
    description: 'Get events as signed requests.',
  },
  [DASHBOARD_SCREENS.LOGS]: {
    icon: ListMagnifyingGlass,
    title: 'No requests yet',
    description: 'Every API request lands here.',
  },
  [DASHBOARD_SCREENS.AUDIENCE]: {
    icon: UsersThree,
    title: 'No contacts yet',
    description: 'Add the first person.',
  },
  [DASHBOARD_SCREENS.RECEIVED]: {
    icon: EnvelopeSimple,
    title: 'No mail received yet',
    description: 'Mail to your domains lands here.',
  },
  [DASHBOARD_SCREENS.SUPPRESSED]: {
    icon: EnvelopeSimple,
    title: 'No suppressed addresses',
    description: 'Bounces and complaints land here.',
  },
}

export const DASHBOARD_SUPPRESSED_OFF: DataTableSlot = {
  icon: EnvelopeSimple,
  title: 'No sending provider yet',
  description: 'The list fills once one is connected.',
}

export const dashboardEmpty = (
  screen: DashboardScreen,
  narrowed: boolean,
  onCreate?: () => void,
): DataTableSlot => {
  const blank = DASHBOARD_BLANKS[screen]
  if (narrowed || !blank) return DASHBOARD_NO_MATCHES
  const action = dashboardAction(screen)
  return {
    icon: blank.icon,
    title: blank.title,
    description: blank.description,
    action:
      action && onCreate
        ? { label: action.label, onClick: onCreate, icon: action.icon }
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

export const DASHBOARD_MORE_FIELDS_LABEL: string = 'More options'

export const DASHBOARD_CREATE_CANCEL: string = 'Cancel'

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

export const DASHBOARD_RECEIVED_DOMAIN_ALL: DesignSystemOption = {
  value: DASHBOARD_FILTER_ALL,
  label: 'All domains',
  description: '',
}

export const DASHBOARD_EMAIL_FROM_FIELD: DashboardCreateField = {
  id: 'from',
  label: 'From',
  kind: DASHBOARD_FIELD_KINDS.TEXT,
  placeholder: 'Acme <hello@mail.example.com>',
  required: true,
}

export const DASHBOARD_EMAIL_FIELDS: DashboardCreateField[] = [
  {
    id: 'to',
    label: 'To',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'ada@example.com',
    required: true,
  },
  {
    id: 'subject',
    label: 'Subject',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'Your receipt for November',
    required: true,
    optionalWith: 'template',
  },
  {
    id: 'text',
    label: 'Message',
    kind: DASHBOARD_FIELD_KINDS.LONG,
    placeholder: 'Write the message.',
    required: true,
    optionalWith: 'template',
  },
  {
    id: 'cc',
    label: 'Cc',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'grace@example.com',
    more: true,
  },
  {
    id: 'bcc',
    label: 'Bcc',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'audit@example.com',
    more: true,
  },
  {
    id: 'replyTo',
    label: 'Reply to',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'support@example.com',
    more: true,
  },
  { id: 'template', label: 'Template', kind: DASHBOARD_FIELD_KINDS.SELECT, more: true },
  {
    id: 'variables',
    label: 'Template variables',
    kind: DASHBOARD_FIELD_KINDS.LONG,
    placeholder: 'FIRST_NAME=Ada',
    more: true,
  },
  {
    id: 'tags',
    label: 'Tags',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'campaign=welcome, plan=pro',
    more: true,
  },
  { id: 'attachments', label: 'Attachments', kind: DASHBOARD_FIELD_KINDS.FILES, more: true },
  { id: 'scheduledAt', label: 'Send at', kind: DASHBOARD_FIELD_KINDS.WHEN, more: true },
]

export const DASHBOARD_EMAIL_TEMPLATE_FIELD: string = 'template'

export const DASHBOARD_EMAIL_ATTACHMENTS_FIELD: string = 'attachments'

export const DASHBOARD_EMAIL_TEMPLATE_NONE: DesignSystemOption = {
  value: DASHBOARD_FIELD_NONE,
  label: 'No template',
  description: 'Write the subject and message here',
}

export const DASHBOARD_EMAIL_TOPIC_FIELD: DashboardCreateField = {
  id: 'topicId',
  label: 'Topic',
  kind: DASHBOARD_FIELD_KINDS.SELECT,
  more: true,
  demo: 'email-topic',
}

export const DASHBOARD_EMAIL_TOPIC_AFTER: string = 'replyTo'

export const DASHBOARD_EMAIL_TOPIC_NONE: DesignSystemOption = {
  value: DASHBOARD_FIELD_NONE,
  label: 'No topic',
  description: 'Everyone you name gets it',
}

export const DASHBOARD_RESCHEDULE_FIELDS: DashboardCreateField[] = [
  { id: 'scheduledAt', label: 'Send at', kind: DASHBOARD_FIELD_KINDS.WHEN, required: true },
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

export const DASHBOARD_AUDIENCE_COLUMNS: DataColumn<DashboardAudience>[] = [
  { id: 'name', header: 'Audience', kind: DATA_CELL_KINDS.PRIMARY, cell: (row) => row.name },
  {
    id: 'contacts',
    header: 'Contacts',
    kind: DATA_CELL_KINDS.NUMBER,
    cell: (row) => row.contacts.toLocaleString(),
  },
  {
    id: 'subscribed',
    header: 'Subscribed',
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.subscribed.toLocaleString(),
  },
  {
    id: 'unsubscribed',
    header: 'Unsubscribed',
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.unsubscribed.toLocaleString(),
  },
  {
    id: 'created',
    header: 'Created',
    kind: DATA_CELL_KINDS.DATE,
    cell: (row) => dashboardDayLabel(row.day),
  },
]

export const DASHBOARD_CONTACT_LOOKS: Record<DashboardContactStatus, DashboardStatusLook> = {
  [DASHBOARD_CONTACT_STATUSES.SUBSCRIBED]: { label: 'Subscribed', badge: 'success' },
  [DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED]: { label: 'Unsubscribed', badge: 'neutral' },
}

export const DASHBOARD_CONTACT_COLUMNS: DataColumn<DashboardContact>[] = [
  { id: 'email', header: 'Email', kind: DATA_CELL_KINDS.PRIMARY, cell: (row) => row.email },
  {
    id: 'name',
    header: 'Name',
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.name,
  },
  {
    id: 'status',
    header: 'Status',
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={DASHBOARD_CONTACT_LOOKS[row.status].badge}>
        {DASHBOARD_CONTACT_LOOKS[row.status].label}
      </Badge>
    ),
  },
  { id: 'added', header: 'Added', kind: DATA_CELL_KINDS.DATE, cell: (row) => row.added },
]

export const DASHBOARD_DELIVERY_LOOKS: Record<DashboardDeliveryState, DashboardStatusLook> = {
  [DASHBOARD_DELIVERY_STATES.PENDING]: { label: 'Trying', badge: 'warning' },
  [DASHBOARD_DELIVERY_STATES.DELIVERED]: { label: 'Delivered', badge: 'success' },
  [DASHBOARD_DELIVERY_STATES.FAILED]: { label: 'Failed', badge: 'danger' },
}

export const DASHBOARD_DELIVERY_COLUMNS: DataColumn<DashboardDeliveryRow>[] = [
  { id: 'event', header: 'Event', kind: DATA_CELL_KINDS.PRIMARY, cell: (row) => row.event },
  {
    id: 'state',
    header: 'Result',
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={DASHBOARD_DELIVERY_LOOKS[row.state].badge}>
        {DASHBOARD_DELIVERY_LOOKS[row.state].label}
      </Badge>
    ),
  },
  { id: 'answer', header: 'Answer', kind: DATA_CELL_KINDS.TEXT, cell: (row) => row.answer },
  {
    id: 'attempts',
    header: 'Attempts',
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => row.attempts,
  },
  { id: 'when', header: 'When', kind: DATA_CELL_KINDS.DATE, cell: (row) => row.when },
]

export const DASHBOARD_DELIVERY_EMPTY: DataTableSlot = {
  title: 'No deliveries yet',
  description: 'Events sent to it show here.',
}

export const DASHBOARD_DELIVERY_LIMIT: number = 25

export const DASHBOARD_SUPPRESSION_LOOKS: Record<DashboardSuppressionReason, DashboardStatusLook> =
  {
    [DASHBOARD_SUPPRESSION_REASONS.BOUNCE]: { label: 'Bounced', badge: 'danger' },
    [DASHBOARD_SUPPRESSION_REASONS.COMPLAINT]: { label: 'Complained', badge: 'danger' },
    [DASHBOARD_SUPPRESSION_REASONS.MANUAL]: { label: 'Added by hand', badge: 'neutral' },
  }

export const DASHBOARD_SUPPRESSED_COLUMNS: DataColumn<DashboardSuppressed>[] = [
  { id: 'email', header: 'Address', kind: DATA_CELL_KINDS.PRIMARY, cell: (row) => row.email },
  {
    id: 'reason',
    header: 'Reason',
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={DASHBOARD_SUPPRESSION_LOOKS[row.reason].badge}>
        {DASHBOARD_SUPPRESSION_LOOKS[row.reason].label}
      </Badge>
    ),
  },
  {
    id: 'detail',
    header: 'Detail',
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.detail,
  },
  {
    id: 'added',
    header: 'Added',
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => row.added,
  },
]

export const DASHBOARD_SUPPRESSION_FILTERS: DesignSystemOption[] = [
  { value: DASHBOARD_FILTER_ALL, label: 'All reasons', description: '' },
  { value: DASHBOARD_SUPPRESSION_REASONS.BOUNCE, label: 'Bounced', description: '' },
  { value: DASHBOARD_SUPPRESSION_REASONS.COMPLAINT, label: 'Complained', description: '' },
  { value: DASHBOARD_SUPPRESSION_REASONS.MANUAL, label: 'Added by hand', description: '' },
]

export const DASHBOARD_SUPPRESSION_FIELDS: DashboardCreateField[] = [
  {
    id: 'email',
    label: 'Email',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'ada@example.com',
    required: true,
  },
]

export const DASHBOARD_SUPPRESSION_PAGE: number = 50

export const DASHBOARD_CONTACT_STATUS_FILTERS: DesignSystemOption[] = [
  { value: DASHBOARD_FILTER_ALL, label: 'All contacts', description: '' },
  { value: DASHBOARD_CONTACT_STATUSES.SUBSCRIBED, label: 'Subscribed', description: '' },
  { value: DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED, label: 'Unsubscribed', description: '' },
]

export const DASHBOARD_CONTACT_FIELDS: DashboardCreateField[] = [
  {
    id: 'email',
    label: 'Email',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'ada@example.com',
    required: true,
  },
  { id: 'firstName', label: 'First name', kind: DASHBOARD_FIELD_KINDS.TEXT, placeholder: 'Ada' },
  { id: 'lastName', label: 'Last name', kind: DASHBOARD_FIELD_KINDS.TEXT, placeholder: 'Lovelace' },
]

export const DASHBOARD_AUDIENCE_FIELDS: DashboardCreateField[] = [
  {
    id: 'name',
    label: 'Name',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'Newsletter',
    required: true,
  },
]

export const DASHBOARD_BROADCAST_LOOKS: Record<DashboardBroadcastStatus, DashboardStatusLook> = {
  [DASHBOARD_BROADCAST_STATUSES.DRAFT]: { label: 'Draft', badge: 'neutral' },
  [DASHBOARD_BROADCAST_STATUSES.SCHEDULED]: { label: 'Scheduled', badge: 'info' },
  [DASHBOARD_BROADCAST_STATUSES.SENDING]: { label: 'Sending', badge: 'info' },
  [DASHBOARD_BROADCAST_STATUSES.SENT]: { label: 'Sent', badge: 'success' },
}

export const DASHBOARD_BROADCAST_UNSCHEDULED: string = 'Not scheduled'

export const DASHBOARD_BROADCAST_COLUMNS: DataColumn<DashboardBroadcast>[] = [
  { id: 'name', header: 'Broadcast', kind: DATA_CELL_KINDS.PRIMARY, cell: (row) => row.name },
  {
    id: 'status',
    header: 'Status',
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={DASHBOARD_BROADCAST_LOOKS[row.status].badge}>
        {DASHBOARD_BROADCAST_LOOKS[row.status].label}
      </Badge>
    ),
  },
  {
    id: 'audience',
    header: 'Audience',
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.audience,
  },
  {
    id: 'recipients',
    header: 'Recipients',
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.recipients.toLocaleString(),
  },
  {
    id: 'delivered',
    header: 'Delivered',
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => (row.delivered === null ? null : `${row.delivered}%`),
  },
  { id: 'when', header: 'When', kind: DATA_CELL_KINDS.DATE, cell: (row) => row.when },
]

export const DASHBOARD_BROADCAST_STATUS_FILTERS: DesignSystemOption[] = [
  { value: DASHBOARD_FILTER_ALL, label: 'All statuses', description: '' },
  { value: DASHBOARD_BROADCAST_STATUSES.DRAFT, label: 'Draft', description: '' },
  {
    value: DASHBOARD_BROADCAST_STATUSES.SCHEDULED,
    label: 'Scheduled',
    description: '',
  },
  { value: DASHBOARD_BROADCAST_STATUSES.SENT, label: 'Sent', description: '' },
]

export const DASHBOARD_BROADCAST_AUDIENCE_ALL: DesignSystemOption = {
  value: DASHBOARD_FILTER_ALL,
  label: 'All audiences',
  description: '',
}

export const DASHBOARD_BROADCAST_AUDIENCE_FIELD: DashboardCreateField = {
  id: 'audience',
  label: 'Audience',
  kind: DASHBOARD_FIELD_KINDS.SELECT,
  required: true,
}

export const DASHBOARD_TEMPLATE_LOOKS: Record<DashboardTemplateStatus, DashboardStatusLook> = {
  [DASHBOARD_TEMPLATE_STATUSES.DRAFT]: { label: 'Draft', badge: 'neutral' },
  [DASHBOARD_TEMPLATE_STATUSES.PUBLISHED]: { label: 'Published', badge: 'success' },
}

export const DESIGN_SYSTEM_THUMB_CARD_SAMPLES: DashboardTemplate[] = [
  {
    id: 'tpl_06',
    name: 'Welcome email',
    alias: 'welcome-email',
    status: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED,
    layout: EMAIL_THUMB_LAYOUTS.START,
    html: '',
    updated: '2 hours ago',
  },
  {
    id: 'tpl_05',
    name: 'Password reset',
    alias: 'password-reset',
    status: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED,
    layout: EMAIL_THUMB_LAYOUTS.CENTER,
    html: '',
    updated: 'Yesterday',
  },
  {
    id: 'tpl_04',
    name: 'Monthly receipt',
    alias: 'monthly-receipt',
    status: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED,
    layout: EMAIL_THUMB_LAYOUTS.SPLIT,
    html: '',
    updated: '3 days ago',
  },
]

export const DASHBOARD_TEMPLATE_COLUMNS: DataColumn<DashboardTemplate>[] = [
  { id: 'name', header: 'Template', kind: DATA_CELL_KINDS.PRIMARY, cell: (row) => row.name },
  {
    id: 'alias',
    header: 'Alias',
    kind: DATA_CELL_KINDS.MONO,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.alias,
  },
  {
    id: 'status',
    header: 'Status',
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={DASHBOARD_TEMPLATE_LOOKS[row.status].badge}>
        {DASHBOARD_TEMPLATE_LOOKS[row.status].label}
      </Badge>
    ),
  },
  { id: 'updated', header: 'Updated', kind: DATA_CELL_KINDS.DATE, cell: (row) => row.updated },
]

export const DASHBOARD_TEMPLATE_STATUS_FILTERS: DesignSystemOption[] = [
  { value: DASHBOARD_FILTER_ALL, label: 'All statuses', description: '' },
  { value: DASHBOARD_TEMPLATE_STATUSES.DRAFT, label: 'Draft', description: '' },
  {
    value: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED,
    label: 'Published',
    description: '',
  },
]

export const DASHBOARD_WEBHOOK_LOOKS: Record<DashboardWebhookStatus, DashboardStatusLook> = {
  [DASHBOARD_WEBHOOK_STATUSES.ENABLED]: { label: 'Enabled', badge: 'success' },
  [DASHBOARD_WEBHOOK_STATUSES.DISABLED]: { label: 'Disabled', badge: 'neutral' },
}

export const DASHBOARD_WEBHOOK_COLUMNS: DataColumn<DashboardWebhook>[] = [
  {
    id: 'endpoint',
    header: 'Endpoint',
    kind: DATA_CELL_KINDS.PRIMARY,
    width: 'w-[40%]',
    cell: (row) => <span className="font-mono text-xs font-normal">{row.url}</span>,
  },
  {
    id: 'events',
    header: 'Events',
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.events,
  },
  {
    id: 'status',
    header: 'Status',
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={DASHBOARD_WEBHOOK_LOOKS[row.status].badge}>
        {DASHBOARD_WEBHOOK_LOOKS[row.status].label}
      </Badge>
    ),
  },
  {
    id: 'lastDelivery',
    header: 'Last delivery',
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.lastDelivery,
  },
  { id: 'created', header: 'Created', kind: DATA_CELL_KINDS.DATE, cell: (row) => row.created },
]

export const DASHBOARD_WEBHOOK_STATUS_FILTERS: DesignSystemOption[] = [
  { value: DASHBOARD_FILTER_ALL, label: 'All statuses', description: '' },
  { value: DASHBOARD_WEBHOOK_STATUSES.ENABLED, label: 'Enabled', description: '' },
  { value: DASHBOARD_WEBHOOK_STATUSES.DISABLED, label: 'Disabled', description: '' },
]

export const DASHBOARD_WEBHOOK_EVENT_OPTIONS: DesignSystemOption[] = [
  {
    value: 'all',
    label: 'All events',
    description: 'Emails, people, domains and automations.',
  },
  { value: 'delivery', label: 'Delivery events', description: 'Sent, delivered and delayed.' },
  { value: 'engagement', label: 'Opens and clicks', description: 'Each time a person reacts.' },
  {
    value: 'failures',
    label: 'Bounces and complaints',
    description: 'What can hurt your reputation.',
  },
  { value: 'received', label: 'Received mail', description: 'Mail that arrives at your domains.' },
  {
    value: 'people',
    label: 'Contacts and topics',
    description: 'Made, changed or deleted, and topic choices.',
  },
  {
    value: 'automations',
    label: 'Automations',
    description: 'Runs that start and end, and webhook steps.',
  },
  {
    value: 'domains',
    label: 'Domains',
    description: 'Added, checked, changed or removed.',
  },
  {
    value: 'suppressions',
    label: 'Suppression list',
    description: 'Addresses put on it or taken off.',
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

export const DASHBOARD_WEBHOOK_EVENTS_FIELDS: DashboardCreateField[] = [
  {
    id: 'events',
    label: 'Events',
    kind: DASHBOARD_FIELD_KINDS.SELECT,
    options: DASHBOARD_WEBHOOK_EVENT_OPTIONS,
  },
]

export const DASHBOARD_WEBHOOK_FORMAT_OPTIONS: DesignSystemOption[] = [
  {
    value: DASHBOARD_WEBHOOK_FORMATS.NATIVE,
    label: 'This API',
    description: 'Our headers, signature and body.',
  },
  {
    value: DASHBOARD_WEBHOOK_FORMATS.RESEND,
    label: 'Resend',
    description: 'For an endpoint built for Resend.',
  },
]

export const DASHBOARD_WEBHOOK_FIELDS: DashboardCreateField[] = [
  {
    id: 'url',
    label: 'Endpoint URL',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'https://example.com/webhooks',
    required: true,
  },
  {
    id: 'events',
    label: 'Events',
    kind: DASHBOARD_FIELD_KINDS.SELECT,
    options: DASHBOARD_WEBHOOK_EVENT_OPTIONS,
  },
  {
    id: 'format',
    label: 'Format',
    kind: DASHBOARD_FIELD_KINDS.SELECT,
    options: DASHBOARD_WEBHOOK_FORMAT_OPTIONS,
    more: true,
  },
  {
    id: 'secret',
    label: 'Signing secret from Resend',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'whsec_...',
    more: true,
  },
]

export const DASHBOARD_DOMAIN_STATUS_FILTERS: DesignSystemOption[] = [
  { value: DASHBOARD_FILTER_ALL, label: 'All statuses', description: '' },
  { value: 'verified', label: 'Verified', description: '' },
  { value: 'pending', label: 'Pending', description: '' },
  { value: 'failed', label: 'Failed', description: '' },
]

export const DASHBOARD_REGION_OPTIONS: DesignSystemOption[] = valuesOf(DASHBOARD_REGIONS).map(
  (region) => ({ value: region, label: DASHBOARD_REGION_LABELS[region], description: '' }),
)

export const DASHBOARD_REGION_FILTERS: DesignSystemOption[] = [
  { value: DASHBOARD_FILTER_ALL, label: 'All regions', description: '' },
  ...DASHBOARD_REGION_OPTIONS,
]

export const DASHBOARD_DOMAIN_FIELDS: DashboardCreateField[] = [
  {
    id: 'domain',
    label: 'Domain',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'mail.example.com',
    required: true,
  },
  {
    id: 'region',
    label: 'Region',
    kind: DASHBOARD_FIELD_KINDS.SELECT,
    options: DASHBOARD_REGION_OPTIONS,
  },
]

export const DASHBOARD_PERMISSION_FILTERS: DesignSystemOption[] = [
  { value: DASHBOARD_FILTER_ALL, label: 'All permissions', description: '' },
  ...DASHBOARD_PERMISSIONS.map((permission) => ({
    value: permission.value,
    label: permission.label,
    description: '',
  })),
]

export const DASHBOARD_LOG_STATUS_FILTERS: DesignSystemOption[] = [
  { value: DASHBOARD_FILTER_ALL, label: 'All statuses', description: '' },
  { value: DASHBOARD_LOG_OUTCOMES.SUCCESS, label: '2xx', description: '' },
  { value: DASHBOARD_LOG_OUTCOMES.CLIENT_ERROR, label: '4xx', description: '' },
  { value: DASHBOARD_LOG_OUTCOMES.SERVER_ERROR, label: '5xx', description: '' },
]

export const DASHBOARD_LOG_METHOD_FILTERS: DesignSystemOption[] = [
  { value: DASHBOARD_FILTER_ALL, label: 'All methods', description: '' },
  { value: 'GET', label: 'GET', description: '' },
  { value: 'POST', label: 'POST', description: '' },
  { value: 'PATCH', label: 'PATCH', description: '' },
  { value: 'DELETE', label: 'DELETE', description: '' },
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
