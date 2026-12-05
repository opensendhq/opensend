import type {
  DashboardSupportInput,
  DashboardSupportOptions,
  DashboardSupportTopics,
} from '#api/types/interfaces/dashboard-support'
import type { DashboardSupportTopic } from '#api/types/types/dashboard-support'
import { DASHBOARD_NAME_MAX } from '#api/constants/dashboard'
import { PRODUCT_NAME } from '#api/constants/product-config'

export const DASHBOARD_SUPPORT_TOPICS: DashboardSupportTopics = {
  QUESTION: 'question',
  BUG: 'bug',
  BILLING: 'billing',
  SALES: 'sales',
  SECURITY: 'security',
  OTHER: 'other',
}

export const DASHBOARD_SUPPORT_TOPIC_NAMES: Record<DashboardSupportTopic, string> = {
  [DASHBOARD_SUPPORT_TOPICS.QUESTION]: 'Question',
  [DASHBOARD_SUPPORT_TOPICS.BUG]: 'Bug',
  [DASHBOARD_SUPPORT_TOPICS.BILLING]: 'Billing',
  [DASHBOARD_SUPPORT_TOPICS.SALES]: 'Sales',
  [DASHBOARD_SUPPORT_TOPICS.SECURITY]: 'Security',
  [DASHBOARD_SUPPORT_TOPICS.OTHER]: 'Other',
}

export const DASHBOARD_SUPPORT_NAME_MAX: number = DASHBOARD_NAME_MAX

export const DASHBOARD_SUPPORT_EMAIL_MAX: number = 254

export const DASHBOARD_SUPPORT_MESSAGE_MIN: number = 10

export const DASHBOARD_SUPPORT_MESSAGE_MAX: number = 5_000

export const DASHBOARD_SUPPORT_WINDOW_MS: number = 3_600_000

export const DASHBOARD_SUPPORT_PER_NETWORK: number = 5

export const DASHBOARD_SUPPORT_PER_ADDRESS: number = 3

export const DASHBOARD_SUPPORT_PER_WINDOW: number = 200

export const DASHBOARD_SUPPORT_NETWORK_KIND: string = 'support-network'

export const DASHBOARD_SUPPORT_ADDRESS_KIND: string = 'support-email'

export const DASHBOARD_SUPPORT_EVERYONE_KIND: string = 'support-all'

export const DASHBOARD_SUPPORT_OFF: DashboardSupportOptions = {
  open: false,
  email: null,
  botCheck: null,
}

export const dashboardSupportSubject = (input: DashboardSupportInput): string =>
  `[${PRODUCT_NAME}] ${DASHBOARD_SUPPORT_TOPIC_NAMES[input.topic]} from ${input.name}`

export const dashboardSupportText = (input: DashboardSupportInput): string =>
  [
    input.message,
    '',
    '--',
    `From: ${input.name} <${input.email}>`,
    `Topic: ${DASHBOARD_SUPPORT_TOPIC_NAMES[input.topic]}`,
    `Sent with the contact form of ${PRODUCT_NAME}. Reply to this email and your answer goes to ${input.email}.`,
  ].join('\n')
