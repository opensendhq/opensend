import type {
  DashboardVisitBotReasons,
  DashboardVisitBots,
  DashboardVisitBrowsers,
  DashboardVisitDevices,
  DashboardVisitPlaceSources,
  DashboardVisitSurfaces,
  DashboardVisitSystems,
} from '#api/types/interfaces/dashboard-visits'

export type DashboardVisitBrowser = DashboardVisitBrowsers[keyof DashboardVisitBrowsers]

export type DashboardVisitSystem = DashboardVisitSystems[keyof DashboardVisitSystems]

export type DashboardVisitDevice = DashboardVisitDevices[keyof DashboardVisitDevices]

export type DashboardVisitSurface = DashboardVisitSurfaces[keyof DashboardVisitSurfaces]

export type DashboardVisitBotReason = DashboardVisitBotReasons[keyof DashboardVisitBotReasons]

export type DashboardVisitPlaceSource = DashboardVisitPlaceSources[keyof DashboardVisitPlaceSources]

export type DashboardVisitBot = DashboardVisitBots[keyof DashboardVisitBots]
