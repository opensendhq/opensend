import type {
  SiteWayFeatures,
  SiteWayPartIds,
  SiteWayStepIds,
} from '@/types/interfaces/site-way'

export type SiteWayStepId = SiteWayStepIds[keyof SiteWayStepIds]

export type SiteWayPartId = SiteWayPartIds[keyof SiteWayPartIds]

export type SiteWayFeature = SiteWayFeatures[keyof SiteWayFeatures]
