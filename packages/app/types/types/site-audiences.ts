import type {
  SiteAudiencesLeaveSteps,
  SiteUnsubscribeParts,
} from '@/types/interfaces/site-audiences'

export type SiteAudiencesLeaveStep = SiteAudiencesLeaveSteps[keyof SiteAudiencesLeaveSteps]

export type SiteUnsubscribePart = SiteUnsubscribeParts[keyof SiteUnsubscribeParts]
