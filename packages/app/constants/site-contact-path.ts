import { APP_PATHS } from '@repo/api/constants/app-paths'
import type { DashboardSupportTopic } from '@repo/api/types/types/dashboard-support'

export const SITE_CONTACT_TOPIC_PARAM: string = 'topic'

export const SITE_CONTACT_FORM_ID: string = 'write'

export const siteContactPath = (topic: DashboardSupportTopic): string =>
  `${APP_PATHS.CONTACT}?${SITE_CONTACT_TOPIC_PARAM}=${topic}#${SITE_CONTACT_FORM_ID}`
