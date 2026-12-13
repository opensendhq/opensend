import type {
  DashboardApiProps,
  DashboardApiTabs,
  DesignSystemApiLanguages,
} from '@/types/interfaces/design-system-api'
import type { ComponentType, LazyExoticComponent } from 'react'

export type DesignSystemApiLanguage = DesignSystemApiLanguages[keyof DesignSystemApiLanguages]

export type DashboardApiTab = DashboardApiTabs[keyof DashboardApiTabs]

export type DesignSystemApiValue = string | number | boolean | string[] | DesignSystemApiParams

export type DesignSystemApiParams = { [name: string]: DesignSystemApiValue }

export type DesignSystemApiPrinted = Partial<Record<DesignSystemApiLanguage, string>>

export type DesignSystemApiExamples = Record<string, DesignSystemApiPrinted>

export type DashboardApiPanel = LazyExoticComponent<ComponentType<DashboardApiProps>>
