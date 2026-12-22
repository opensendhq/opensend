import {
  DASHBOARD_ALL_DOMAINS,
  DASHBOARD_TEST_EMAIL_DETAIL,
  DASHBOARD_TEST_MODE_LABEL,
} from '@/constants/dashboard'
import { DASHBOARD_AUTOMATIONS_STOPPED_FALLBACK } from '@/constants/dashboard-automations'
import { DASHBOARD_EMAIL_AUTOMATION_LABEL } from '@/constants/dashboard-automation-text'
import { DASHBOARD_BROADCAST_UNSCHEDULED } from '@/constants/dashboard-lists'
import {
  DASHBOARD_EMAIL_TOPIC_LABEL,
  DASHBOARD_RECEIVED_FILE_UNNAMED,
} from '@/constants/dashboard-mail-copy'
import {
  DASHBOARD_ACCESS_LABELS,
  DASHBOARD_DAY_KEY_LENGTH,
  DASHBOARD_DOMAIN_LOOKS,
  DASHBOARD_EMAIL_LOOKS,
  DASHBOARD_EMAIL_TONES,
  DASHBOARD_EVENT_PREFIX,
  DASHBOARD_LEADING_SLASH,
  DASHBOARD_LIMIT_LABELS,
  DASHBOARD_NEVER,
  DASHBOARD_NO_ANSWER,
  DASHBOARD_PERCENT,
  DASHBOARD_REGION_LABELS,
} from '@/constants/dashboard-live'
import { DASHBOARD_SETTINGS_INVITATION_DAYS } from '@/constants/dashboard-settings'
import { automationTriggerText } from '@/lib/dashboard-automation-text'
import { eventFieldsText } from '@/lib/dashboard-events'
import { messageFilled } from '@/lib/dashboard-studio'
import {
  dashboardAgo,
  dashboardDay,
  dashboardLimitValue,
  dashboardMoment,
} from '@/lib/dashboard-format'
import type { DesignSystemEmailRow, DesignSystemOption } from '@/types/interfaces/design-system'
import type {
  DashboardDomainItem,
  DashboardKey,
  DashboardLog,
  DashboardReceivedFile,
  DashboardReceivedRow,
  DashboardRecord,
} from '@/types/interfaces/dashboard'
import type { DashboardAutomationItem } from '@/types/interfaces/dashboard-automations'
import type {
  DashboardEventItem,
  DashboardEventReceiptItem,
} from '@/types/interfaces/dashboard-events'
import type {
  DashboardAudience,
  DashboardBroadcast,
  DashboardContact,
  DashboardDeliveryRow,
  DashboardSuppressed,
  DashboardTemplate,
  DashboardWebhook,
} from '@/types/interfaces/dashboard-lists'
import type {
  DashboardSettingsInvitation,
  DashboardSettingsMember,
} from '@/types/interfaces/dashboard-settings'
import type {
  DashboardApiAudience,
  DashboardApiAutomationSummary,
  DashboardApiContact,
  DashboardApiDelivery,
  DashboardApiBroadcast,
  DashboardApiDomain,
  DashboardApiDomainEvent,
  DashboardApiDomainRecord,
  DashboardApiEmail,
  DashboardApiEmailSummary,
  DashboardApiEvent,
  DashboardApiEventReceipt,
  DashboardApiInboundFile,
  DashboardApiInboundSummary,
  DashboardApiKey,
  DashboardApiLimit,
  DashboardApiLog,
  DashboardApiMember,
  DashboardApiSuppression,
  DashboardApiTemplate,
  DashboardApiTopic,
  DashboardApiWebhook,
} from '@/types/types/dashboard-api'
import { DASHBOARD_AUTOMATION_PAUSE_REASONS } from '@repo/api/constants/dashboard-automations'
import { m } from '@repo/messages/paraglide/messages'
import type { TimeFilterValues } from '@repo/ui/types/interfaces/analytics'
import {
  DASHBOARD_BROADCAST_STATUSES,
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_MODES,
} from '@repo/api/constants/dashboard-sets'
import type { DashboardBroadcastStatus } from '@repo/api/types/types/dashboard-sets'
import { DAY_MS } from '@repo/ui/constants/lib'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { formatBytes } from '@repo/ui/lib/files'
import type { PlanUsageItem } from '@repo/ui/types/interfaces/plan-usage'
import type { PropertyListItem, TimelineItem } from '@repo/ui/types/interfaces/shell'

export const dashboardFilterOf = <Value extends string>(
  picked: string,
  values: readonly Value[],
): Value | undefined => values.find((value) => value === picked)

export const limitItemOf = (limit: DashboardApiLimit): PlanUsageItem => ({
  id: limit.id,
  label: DASHBOARD_LIMIT_LABELS[limit.id]?.() ?? limit.id,
  used: limit.used,
  limit: limit.limit,
  format: (value) => dashboardLimitValue(limit.id, value),
})

export const domainRowOf = (domain: DashboardApiDomain): DashboardDomainItem => ({
  id: domain.id,
  name: domain.name,
  status: DASHBOARD_DOMAIN_LOOKS()[domain.status].badge,
  statusLabel: DASHBOARD_DOMAIN_LOOKS()[domain.status].label,
  region: DASHBOARD_REGION_LABELS[domain.region]?.(),
  created: dashboardDay(domain.createdAt),
})

export const recordRowOf = (record: DashboardApiDomainRecord): DashboardRecord => ({
  id: record.id,
  type: record.type,
  host: record.host,
  value: record.value,
  priority: record.priority === null ? '' : String(record.priority),
  ttl: record.ttl,
  status: DASHBOARD_DOMAIN_LOOKS()[record.status].badge,
  statusLabel: DASHBOARD_DOMAIN_LOOKS()[record.status].label,
})

export const domainEventOf = (event: DashboardApiDomainEvent): TimelineItem => ({
  id: event.id,
  title: event.title,
  time: dashboardDay(event.at),
  tone:
    event.status === DASHBOARD_DOMAIN_STATUSES.VERIFIED
      ? TIMELINE_TONES.SUCCESS
      : event.status === DASHBOARD_DOMAIN_STATUSES.FAILED
        ? TIMELINE_TONES.DANGER
        : TIMELINE_TONES.NEUTRAL,
  description: event.detail || undefined,
})

export const keyRowOf = (key: DashboardApiKey): DashboardKey => ({
  id: key.id,
  name: key.name,
  token: key.preview,
  permission:
    key.mode === DASHBOARD_MODES.TEST ? DASHBOARD_TEST_MODE_LABEL() : DASHBOARD_ACCESS_LABELS[key.access]?.(),
  domain: key.domain ?? DASHBOARD_ALL_DOMAINS(),
  lastUsed: dashboardAgo(key.lastUsedAt),
  created: dashboardDay(key.createdAt),
})

export const webhookRowOf = (webhook: DashboardApiWebhook): DashboardWebhook => ({
  id: webhook.id,
  url: webhook.url,
  events: webhook.events.map((event) => event.replace(DASHBOARD_EVENT_PREFIX, '')).join(', '),
  status: webhook.status,
  lastDelivery:
    webhook.lastDeliveryAt === null
      ? DASHBOARD_NEVER()
      : `${webhook.lastStatus || DASHBOARD_NO_ANSWER()} · ${dashboardAgo(webhook.lastDeliveryAt)}`,
  created: dashboardDay(webhook.createdAt),
})

export const dashboardWindowOf = (time: TimeFilterValues) => ({
  range: time.range,
  from: time.from || undefined,
  to: time.to || undefined,
})

export const emailRowOf = (email: DashboardApiEmailSummary): DesignSystemEmailRow => ({
  id: email.id,
  to: email.to.join(', '),
  subject: email.subject,
  status: DASHBOARD_EMAIL_LOOKS()[email.status].badge,
  statusLabel: DASHBOARD_EMAIL_LOOKS()[email.status].label,
  sent:
    email.status === DASHBOARD_EMAIL_STATUSES.SCHEDULED && email.scheduledAt
      ? dashboardMoment(email.scheduledAt)
      : dashboardAgo(email.createdAt),
  test: email.mode === DASHBOARD_MODES.TEST,
  scheduled: email.status === DASHBOARD_EMAIL_STATUSES.SCHEDULED,
})

const emailTopicOf = (
  email: DashboardApiEmail,
  topics: DashboardApiTopic[] | undefined,
): PropertyListItem[] => {
  if (!email.topicId || !topics) return []
  const topic = topics.find((each) => each.id === email.topicId)
  return [
    topic
      ? { id: 'topic', label: DASHBOARD_EMAIL_TOPIC_LABEL(), value: topic.name }
      : {
          id: 'topic',
          label: DASHBOARD_EMAIL_TOPIC_LABEL(),
          value: email.topicId,
          copy: email.topicId,
          field: true,
        },
  ]
}

export const emailDetailsOf = (
  email: DashboardApiEmail,
  topics?: DashboardApiTopic[],
): PropertyListItem[] => [
  { id: 'from', label: m['dashboard.rows.from'](), value: email.from },
  { id: 'to', label: m['dashboard.rows.to'](), value: email.to.join(', ') },
  ...(email.cc.length > 0
    ? [{ id: 'cc', label: m['dashboard.rows.cc'](), value: email.cc.join(', ') }]
    : []),
  ...(email.bcc.length > 0
    ? [{ id: 'bcc', label: m['dashboard.rows.bcc'](), value: email.bcc.join(', ') }]
    : []),
  ...(email.replyTo
    ? [{ id: 'replyTo', label: m['dashboard.rows.replyTo'](), value: email.replyTo }]
    : []),
  { id: 'subject', label: m['dashboard.rows.subject'](), value: email.subject },
  { id: 'id', label: m['dashboard.rows.emailId'](), value: email.id, copy: email.id, field: true },
  {
    id: 'sent',
    label: email.scheduledAt ? m['dashboard.rows.created']() : m['dashboard.rows.sent'](),
    value: dashboardMoment(email.createdAt),
  },
  ...(email.scheduledAt
    ? [
        {
          id: 'scheduled',
          label: m['dashboard.rows.scheduledFor'](),
          value: dashboardMoment(email.scheduledAt),
        },
      ]
    : []),
  { id: 'domain', label: m['dashboard.rows.domain'](), value: email.domain },
  ...emailTopicOf(email, topics),
  ...(email.mode === DASHBOARD_MODES.TEST ? [DASHBOARD_TEST_EMAIL_DETAIL()] : []),
  ...(Object.keys(email.tags).length > 0
    ? [
        {
          id: 'tags',
          label: m['dashboard.rows.tags'](),
          value: Object.entries(email.tags)
            .map(([name, value]) => `${name}: ${value}`)
            .join(', '),
        },
      ]
    : []),
  ...(email.attachments.length > 0
    ? [
        {
          id: 'attachments',
          label: m['dashboard.rows.attachments'](),
          value: email.attachments
            .map((file) =>
              file.size === null ? file.filename : `${file.filename} (${formatBytes(file.size)})`,
            )
            .join(', '),
        },
      ]
    : []),
  ...(email.templateId
    ? [
        {
          id: 'template',
          label: m['dashboard.rows.template'](),
          value: email.templateId,
          mono: true,
        },
      ]
    : []),
  ...(email.automation
    ? [
        {
          id: 'automation',
          label: DASHBOARD_EMAIL_AUTOMATION_LABEL(),
          value: email.automation.id,
          copy: email.automation.id,
          field: true,
        },
      ]
    : []),
]

export const deliveryRowOf = (delivery: DashboardApiDelivery): DashboardDeliveryRow => ({
  id: delivery.id,
  event: delivery.type,
  state: delivery.state,
  answer: delivery.status > 0 ? String(delivery.status) : delivery.error || DASHBOARD_NO_ANSWER(),
  attempts: delivery.attempts,
  when: dashboardAgo(delivery.createdAt),
})

export const suppressedRowOf = (row: DashboardApiSuppression): DashboardSuppressed => ({
  id: row.id,
  email: row.email,
  reason: row.reason,
  detail: row.detail ?? '',
  removable: row.removable,
  added: dashboardAgo(row.createdAt),
})

export const receivedRowOf = (email: DashboardApiInboundSummary): DashboardReceivedRow => ({
  id: email.id,
  from: email.fromName ? `${email.fromName} <${email.from}>` : email.from,
  to: email.to,
  subject: email.subject,
  received: dashboardAgo(email.createdAt),
})

export const receivedFileOf = (file: DashboardApiInboundFile): DashboardReceivedFile => ({
  id: file.id,
  name: file.filename || DASHBOARD_RECEIVED_FILE_UNNAMED(),
  type: file.mimeType,
  size: formatBytes(file.size),
  state: file.state,
  reason: file.reason,
})

export const emailEventsOf = (email: DashboardApiEmail): TimelineItem[] =>
  email.events.map((event) => ({
    id: `${event.type}-${event.at}`,
    title: DASHBOARD_EMAIL_LOOKS()[event.type].label,
    time: dashboardMoment(event.at),
    tone: DASHBOARD_EMAIL_TONES[event.type],
    description: event.detail || undefined,
  }))

export const audienceRowOf = (audience: DashboardApiAudience): DashboardAudience => ({
  id: audience.id,
  name: audience.name,
  contacts: audience.contacts,
  subscribed: audience.subscribed,
  unsubscribed: audience.unsubscribed,
  day: audience.createdAt.slice(0, DASHBOARD_DAY_KEY_LENGTH),
})

export const contactRowOf = (contact: DashboardApiContact): DashboardContact => ({
  id: contact.id,
  email: contact.email,
  name: [contact.firstName, contact.lastName].filter(Boolean).join(' '),
  status: contact.status,
  audiences: contact.audienceIds.length,
  added: dashboardDay(contact.createdAt),
})

const broadcastWhen = (broadcast: DashboardApiBroadcast): string => {
  if (broadcast.status === DASHBOARD_BROADCAST_STATUSES.SENT && broadcast.sentAt) {
    return dashboardDay(broadcast.sentAt)
  }
  return broadcast.scheduledAt
    ? dashboardMoment(broadcast.scheduledAt)
    : DASHBOARD_BROADCAST_UNSCHEDULED()
}

export const broadcastRowOf = (broadcast: DashboardApiBroadcast): DashboardBroadcast => ({
  id: broadcast.id,
  name: broadcast.name,
  status: broadcast.status,
  waiting: broadcast.pausedReason !== null,
  audience: broadcast.audienceName,
  recipients: broadcast.recipients,
  delivered:
    broadcast.status === DASHBOARD_BROADCAST_STATUSES.SENT && broadcast.recipients > 0
      ? Math.round((broadcast.delivered / broadcast.recipients) * DASHBOARD_PERCENT * 10) / 10
      : null,
  when: broadcastWhen(broadcast),
})

export const broadcastSendReason = (status: DashboardBroadcastStatus): string | undefined => {
  if (status === DASHBOARD_BROADCAST_STATUSES.SENT) {
    return m['dashboard.broadcasts.thisBroadcastWasAlready']()
  }
  return status === DASHBOARD_BROADCAST_STATUSES.SENDING
    ? m['dashboard.broadcasts.alreadyGoingOut']()
    : undefined
}

export const audienceOptionOf = (audience: DashboardApiAudience): DesignSystemOption => ({
  value: audience.id,
  label: audience.name,
  description: m['dashboard.rows.subscribed']({ subscribed: audience.subscribed.toLocaleString() }),
})

export const broadcastEditable = (broadcast: DashboardApiBroadcast): boolean =>
  broadcast.status === DASHBOARD_BROADCAST_STATUSES.DRAFT ||
  broadcast.status === DASHBOARD_BROADCAST_STATUSES.SCHEDULED

const broadcastTrackingOf = (broadcast: DashboardApiBroadcast, untracked: boolean): string => {
  if (untracked) return m['dashboard.rows.trackingNone']()
  if (broadcast.openTracking && broadcast.clickTracking) return m['dashboard.rows.trackingBoth']()
  if (broadcast.openTracking) return m['dashboard.rows.trackingOpens']()
  if (broadcast.clickTracking) return m['dashboard.rows.trackingClicks']()
  return m['dashboard.rows.trackingNone']()
}

export const broadcastDetailsOf = (
  broadcast: DashboardApiBroadcast,
  untracked: boolean,
): PropertyListItem[] => [
  { id: 'audience', label: m['dashboard.rows.audience'](), value: broadcast.audienceName },
  {
    id: 'tracking',
    label: m['dashboard.rows.tracking'](),
    value: broadcastTrackingOf(broadcast, untracked),
  },
  {
    id: 'recipients',
    label: m['dashboard.rows.recipients'](),
    value: broadcast.recipients.toLocaleString(),
    counted: true,
  },
  ...(broadcastEditable(broadcast)
    ? []
    : [
        {
          id: 'delivered',
          label: m['dashboard.rows.delivered'](),
          value: broadcast.delivered.toLocaleString(),
          counted: true,
        },
        {
          id: 'failed',
          label: m['dashboard.rows.notSent'](),
          value: broadcast.failed.toLocaleString(),
          counted: true,
        },
      ]),
  {
    id: 'when',
    label:
      broadcast.status === DASHBOARD_BROADCAST_STATUSES.SENT
        ? m['dashboard.rows.sent2']()
        : m['dashboard.rows.scheduledFor2'](),
    value: broadcastWhen(broadcast),
  },
  {
    id: 'from',
    label: m['dashboard.rows.from2'](),
    value: broadcast.from || m['dashboard.rows.notSet'](),
  },
  {
    id: 'id',
    label: m['dashboard.rows.broadcastId'](),
    value: broadcast.id,
    copy: broadcast.id,
    field: true,
  },
  {
    id: 'created',
    label: m['dashboard.rows.created2'](),
    value: dashboardMoment(broadcast.createdAt),
  },
]

export const templateRowOf = (template: DashboardApiTemplate): DashboardTemplate => ({
  id: template.id,
  name: template.name,
  alias: template.alias,
  status: template.status,
  layout: template.layout,
  html: messageFilled(template.html, template.defaults, true),
  updated: dashboardAgo(template.updatedAt),
})

export const automationWaits = ({
  pausedReason,
}: Pick<DashboardApiAutomationSummary, 'pausedReason'>): boolean =>
  pausedReason === DASHBOARD_AUTOMATION_PAUSE_REASONS.LIMIT

export const automationRowOf = (
  automation: DashboardApiAutomationSummary,
): DashboardAutomationItem => {
  const stopped =
    automation.pausedReason !== null &&
    automation.pausedReason !== DASHBOARD_AUTOMATION_PAUSE_REASONS.MANUAL
  return {
    id: automation.id,
    name: automation.name,
    description: automation.description,
    trigger: automationTriggerText(automation.trigger),
    status: automation.status,
    waiting: automationWaits(automation),
    stopped: stopped ? automation.pausedDetail || DASHBOARD_AUTOMATIONS_STOPPED_FALLBACK() : '',
    active: automation.stats.active,
    entered: automation.stats.entered,
    sent: automation.stats.sent,
    lastRun: dashboardAgo(automation.stats.lastRunAt),
  }
}

export const eventRowOf = (event: DashboardApiEvent): DashboardEventItem => ({
  id: event.id,
  name: event.name,
  fields: eventFieldsText(event.schema),
  received: event.received,
  lastReceived: dashboardAgo(event.lastReceivedAt),
})

export const eventReceiptRowOf = (
  receipt: DashboardApiEventReceipt,
): DashboardEventReceiptItem => ({
  id: receipt.id,
  email: receipt.email,
  started: receipt.started,
  resumed: receipt.resumed,
  exited: receipt.exited,
  when: dashboardAgo(receipt.createdAt),
})

export const logRowOf = (log: DashboardApiLog): DashboardLog => ({
  id: log.id,
  method: log.method,
  path: log.path.replace(DASHBOARD_LEADING_SLASH, ''),
  status: log.status,
  duration: m['dashboard.rows.ms']({ durationMs: Math.round(log.durationMs) }),
  time: dashboardAgo(log.createdAt),
  reason: log.error?.code,
  tool: log.tool ?? undefined,
  test: log.mode === DASHBOARD_MODES.TEST,
})

export const logDetailsOf = (log: DashboardApiLog, keyName: string | null): PropertyListItem[] => [
  { id: 'endpoint', label: m['dashboard.rows.endpoint'](), value: `${log.method} ${log.path}`, mono: true },
  { id: 'status', label: m['dashboard.rows.status'](), value: String(log.status) },
  { id: 'duration', label: m['dashboard.rows.duration'](), value: m['dashboard.rows.ms2']({ durationMs: Math.round(log.durationMs) }) },
  { id: 'time', label: m['dashboard.rows.time'](), value: dashboardMoment(log.createdAt) },
  log.keyId
    ? { id: 'key', label: m['dashboard.rows.apiKey'](), value: keyName ?? log.keyId, copy: log.keyId, mono: !keyName }
    : { id: 'key', label: m['dashboard.rows.apiKey2'](), value: m['dashboard.rows.none']() },
  { id: 'agent', label: m['dashboard.rows.client'](), value: log.userAgent || m['dashboard.rows.notSent2']() },
  { id: 'id', label: m['dashboard.rows.logId'](), value: log.id, copy: log.id, field: true },
  ...(log.tool ? [{ id: 'tool', label: m['dashboard.rows.tool'](), value: log.tool, copy: log.tool, mono: true }] : []),
  ...(log.requestId
    ? [{ id: 'request', label: m['dashboard.rows.requestId'](), value: log.requestId, copy: log.requestId, field: true }]
    : []),
  ...(log.resource
    ? [
        {
          id: 'resource',
          label: m['dashboard.rows.touched'](),
          value: `${log.resource.object} ${log.resource.id}`,
          copy: log.resource.id,
          mono: true,
        },
      ]
    : []),
]

export const logReasonOf = (error: NonNullable<DashboardApiLog['error']>): PropertyListItem[] => [
  {
    id: 'code',
    label: m['dashboard.rows.code'](),
    value: error.code,
    copy: error.code,
    mono: true,
  },
  { id: 'type', label: m['dashboard.rows.kind'](), value: error.type, mono: true },
]

export const memberRowOf = (member: DashboardApiMember, viewer: string): DashboardSettingsMember => ({
  id: member.id,
  name: member.name,
  email: member.email,
  role: member.role,
  joined: dashboardDay(member.createdAt),
  active: dashboardAgo(member.lastActiveAt),
  you: member.email === viewer,
})

export const invitationRowOf = (member: DashboardApiMember): DashboardSettingsInvitation => {
  const sent = member.invitedAt ?? member.createdAt
  return {
    id: member.id,
    email: member.email,
    role: member.role,
    invitedBy: member.invitedBy,
    sent: dashboardAgo(sent),
    expires: dashboardDay(
      new Date(
        new Date(sent).getTime() + DASHBOARD_SETTINGS_INVITATION_DAYS * DAY_MS,
      ).toISOString(),
    ),
    link: member.invitationUrl,
  }
}
