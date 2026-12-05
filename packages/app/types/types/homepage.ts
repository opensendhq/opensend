import type {
  HomepageBroadcastStages,
  HomepageConsoleViews,
  HomepageDeliveryStates,
  HomepageDoors,
  HomepageMarkProps,
  HomepageProviders,
  HomepageSectionIds,
  HomepageSiteGroupKinds,
} from '@/types/interfaces/homepage'
import type { ComponentType, LazyExoticComponent } from 'react'

export type HomepageSectionId = HomepageSectionIds[keyof HomepageSectionIds]

export type HomepageConsoleView = HomepageConsoleViews[keyof HomepageConsoleViews]

export type HomepageDoor = HomepageDoors[keyof HomepageDoors]

export type HomepageDeliveryState = HomepageDeliveryStates[keyof HomepageDeliveryStates]

export type HomepageProvider = HomepageProviders[keyof HomepageProviders]

export type HomepageSiteGroupKind = HomepageSiteGroupKinds[keyof HomepageSiteGroupKinds]

export type HomepageIcon = ComponentType<HomepageMarkProps>

export type HomepageBroadcastStage = HomepageBroadcastStages[keyof HomepageBroadcastStages]

export type HomepageFigure = LazyExoticComponent<ComponentType>
