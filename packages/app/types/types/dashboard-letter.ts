import type {
  DashboardLetterHoldKinds,
  DashboardLetterLosses,
} from '@/types/interfaces/dashboard-letter'
import type { DashboardApiDraftStart } from '@/types/types/dashboard-api'

export type DashboardLetterHoldKind = DashboardLetterHoldKinds[keyof DashboardLetterHoldKinds]

export type DashboardLetterLoss = DashboardLetterLosses[keyof DashboardLetterLosses]

export type DashboardLetterFile = NonNullable<DashboardApiDraftStart['attachments']>[number]
