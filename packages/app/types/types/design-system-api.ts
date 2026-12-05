import type {
  DashboardApiTabs,
  DesignSystemApiLanguages,
} from '@/types/interfaces/design-system-api'

export type DesignSystemApiLanguage = DesignSystemApiLanguages[keyof DesignSystemApiLanguages]

export type DashboardApiTab = DashboardApiTabs[keyof DashboardApiTabs]

export type DesignSystemApiValue = string | number | boolean | string[] | DesignSystemApiParams

export type DesignSystemApiParams = { [name: string]: DesignSystemApiValue }
