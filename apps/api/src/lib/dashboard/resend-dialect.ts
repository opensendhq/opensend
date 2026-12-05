import { resendBroadcastRoutes, resendTemplateRoutes } from '#api/lib/dashboard/resend-content'
import { resendApiKeyRoutes, resendDomainRoutes } from '#api/lib/dashboard/resend-domains'
import { resendEmailRoutes } from '#api/lib/dashboard/resend-emails'
import {
  resendPeopleRoutes,
  resendPropertyRoutes,
  resendReceivedRoutes,
  resendSuppressionRoutes,
  resendTopicRoutes,
  resendWebhookRoutes,
} from '#api/lib/dashboard/resend-people'
import type { DashboardResendRoute } from '#api/types/interfaces/dashboard-resend'

export const dashboardResendDialect = (): readonly DashboardResendRoute[] => [
  ...resendReceivedRoutes(),
  ...resendEmailRoutes(),
  ...resendDomainRoutes(),
  ...resendApiKeyRoutes(),
  ...resendTemplateRoutes(),
  ...resendBroadcastRoutes(),
  ...resendTopicRoutes(),
  ...resendPropertyRoutes(),
  ...resendPeopleRoutes(),
  ...resendWebhookRoutes(),
  ...resendSuppressionRoutes(),
]
