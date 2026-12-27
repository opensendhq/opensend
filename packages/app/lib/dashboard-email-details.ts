import { DASHBOARD_EMAIL_LOOKS, DASHBOARD_EMAIL_TONES } from '@/constants/dashboard-live'
import { DASHBOARD_EMAIL_AUTOMATION_LABEL } from '@/constants/dashboard-automation-text'
import type { DashboardApiEmail, DashboardApiTopic } from '@/types/types/dashboard-api'
import type { PropertyListItem, TimelineItem } from '@repo/ui/types/interfaces/shell'
import { DASHBOARD_EMAIL_TOPIC_LABEL } from '@/constants/dashboard-mail-copy'
import { DASHBOARD_MODES } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_TEST_EMAIL_DETAIL } from '@/constants/dashboard'
import { dashboardMoment } from '@/lib/dashboard-format'
import { m } from '@repo/messages/paraglide/messages'
import { formatBytes } from '@repo/ui/lib/files'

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

export const emailEventsOf = (email: DashboardApiEmail): TimelineItem[] =>
  email.events.map((event) => ({
    id: `${event.type}-${event.at}`,
    title: DASHBOARD_EMAIL_LOOKS()[event.type].label,
    time: dashboardMoment(event.at),
    tone: DASHBOARD_EMAIL_TONES[event.type],
    description: event.detail || undefined,
  }))
