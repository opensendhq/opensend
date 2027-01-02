import type {
  HomepageBroadcastStages,
  HomepageConsoleViews,
  HomepageDeliveryStates,
  HomepageDoors,
  HomepageLinkNotes,
  HomepageMarkProps,
  HomepageSectionIds,
  HomepageSiteGroupKinds,
} from '@/types/interfaces/homepage'
import type { DashboardPlanOffer } from '@repo/api/types/interfaces/dashboard'
import type { ComponentType, LazyExoticComponent } from 'react'

export type HomepageSectionId = HomepageSectionIds[keyof HomepageSectionIds]

export type HomepageConsoleView = HomepageConsoleViews[keyof HomepageConsoleViews]

export type HomepageDoor = HomepageDoors[keyof HomepageDoors]

export type HomepageDeliveryState = HomepageDeliveryStates[keyof HomepageDeliveryStates]

export type HomepageSiteGroupKind = HomepageSiteGroupKinds[keyof HomepageSiteGroupKinds]

export type HomepageLinkNote = HomepageLinkNotes[keyof HomepageLinkNotes]

export type HomepageIcon = ComponentType<HomepageMarkProps>

export type HomepageBroadcastStage = HomepageBroadcastStages[keyof HomepageBroadcastStages]

export type HomepageFigure = LazyExoticComponent<ComponentType>

export type HomepagePlanTerms = Omit<DashboardPlanOffer, 'aiPerDay' | 'aiStepsPerDay'>
