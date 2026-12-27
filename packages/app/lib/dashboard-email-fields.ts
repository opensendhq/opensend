import {
  DASHBOARD_EMAIL_DEFAULT_SENDER,
  DASHBOARD_EMAIL_FIELDS,
  DASHBOARD_EMAIL_FROM_FIELD,
  DASHBOARD_EMAIL_TEMPLATE_FIELD,
  DASHBOARD_EMAIL_TEMPLATE_NONE,
  DASHBOARD_EMAIL_TOPIC_AFTER,
  DASHBOARD_EMAIL_TOPIC_FIELD,
  DASHBOARD_EMAIL_TOPIC_NONE,
} from '@/constants/dashboard-email-lists'
import type { DashboardApiTemplate, DashboardApiTopic } from '@/types/types/dashboard-api'
import type { DashboardCreateField } from '@/types/interfaces/dashboard-lists'

export const emailSendFields = (
  domain: string | undefined,
  templates: DashboardApiTemplate[],
  topics: DashboardApiTopic[],
): DashboardCreateField[] => {
  const topic: DashboardCreateField = {
    ...DASHBOARD_EMAIL_TOPIC_FIELD(),
    options: [
      DASHBOARD_EMAIL_TOPIC_NONE(),
      ...topics.map((each) => ({
        value: each.id,
        label: each.name,
        description: each.description,
      })),
    ],
  }
  return [
    {
      ...DASHBOARD_EMAIL_FROM_FIELD(),
      initial: domain ? `${DASHBOARD_EMAIL_DEFAULT_SENDER}@${domain}` : '',
    },
    ...DASHBOARD_EMAIL_FIELDS().flatMap((field) => {
      if (field.id === DASHBOARD_EMAIL_TEMPLATE_FIELD) {
        return [
          {
            ...field,
            options: [
              DASHBOARD_EMAIL_TEMPLATE_NONE(),
              ...templates.map((template) => ({
                value: template.id,
                label: template.name,
                description: template.subject,
              })),
            ],
          },
        ]
      }
      const offered = field.id === DASHBOARD_EMAIL_TOPIC_AFTER && topics.length > 0
      return offered ? [field, topic] : [field]
    }),
  ]
}
