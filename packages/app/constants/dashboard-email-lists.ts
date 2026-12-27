import {
  DASHBOARD_FIELD_KINDS,
  DASHBOARD_FIELD_NONE,
  DASHBOARD_FILTER_ALL,
} from '@/constants/dashboard-lists'
import type { DashboardCreateField, DashboardMessageTabs } from '@/types/interfaces/dashboard-lists'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import { m } from '@repo/messages/paraglide/messages'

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

export const DASHBOARD_EMAIL_DEFAULT_SENDER: string = 'hello'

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
