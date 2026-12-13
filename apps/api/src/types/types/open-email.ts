import type { DashboardPlatformDelivery } from '#api/types/interfaces/dashboard-platform'
import type {
  DashboardOpenEmailDeps,
  OpenEmailAnswer,
  OpenEmailCodes,
  OpenEmailEvents,
  OpenEmailFailReasons,
  OpenEmailMethods,
  OpenEmailRecipientStatuses,
  OpenEmailRequest,
  OpenEmailSuppressionKinds,
} from '#api/types/interfaces/open-email'
import type { DashboardPlatformOutcome } from '#api/types/types/dashboard-sets'

export type OpenEmailMethod = OpenEmailMethods[keyof OpenEmailMethods]

export type OpenEmailEvent = OpenEmailEvents[keyof OpenEmailEvents]

export type OpenEmailRecipientStatus = OpenEmailRecipientStatuses[keyof OpenEmailRecipientStatuses]

export type OpenEmailFailReason = OpenEmailFailReasons[keyof OpenEmailFailReasons]

export type OpenEmailCode = OpenEmailCodes[keyof OpenEmailCodes]

export type OpenEmailSuppressionKind = OpenEmailSuppressionKinds[keyof OpenEmailSuppressionKinds]

export type OpenEmailAsk = (request: OpenEmailRequest) => Promise<OpenEmailAnswer>

export type OpenEmailReceiver = (
  delivery: DashboardPlatformDelivery,
  deps: DashboardOpenEmailDeps,
) => Promise<DashboardPlatformOutcome>
