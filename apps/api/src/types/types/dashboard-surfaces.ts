import type {
  DashboardSdkTypeModes,
  DashboardSurfaceBounds,
  DashboardSurfaceParts,
  DashboardSurfaceTextRules,
} from '#api/types/interfaces/dashboard-surfaces'

export type DashboardSdkTypeMode = DashboardSdkTypeModes[keyof DashboardSdkTypeModes]

export type DashboardSurfacePart = DashboardSurfaceParts[keyof DashboardSurfaceParts]

export type DashboardSurfaceBound = DashboardSurfaceBounds[keyof DashboardSurfaceBounds]

export type DashboardSurfaceTextRule = DashboardSurfaceTextRules[keyof DashboardSurfaceTextRules]

export type DashboardSurfaceValue = string | number | boolean
