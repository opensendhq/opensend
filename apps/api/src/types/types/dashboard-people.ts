import type {
  DashboardPropertyTypes,
  DashboardTopicChoices,
  DashboardTopicVisibilities,
} from '#api/types/interfaces/dashboard-people'

export type DashboardTopicChoice = DashboardTopicChoices[keyof DashboardTopicChoices]

export type DashboardTopicVisibility = DashboardTopicVisibilities[keyof DashboardTopicVisibilities]

export type DashboardPropertyType = DashboardPropertyTypes[keyof DashboardPropertyTypes]
