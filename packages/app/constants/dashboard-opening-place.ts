export const DASHBOARD_OPENING_ID: string = ':id'

export const DASHBOARD_OPENING_ID_SHAPE: RegExp = /^[\w-]+$/

export const DASHBOARD_OPENING_TAB_PARAM: string = 'tab'

export const DASHBOARD_OPENING_VIEW_PARAM: string = 'view'

export const DASHBOARD_OPENING_PARAMS: string[] = [
  DASHBOARD_OPENING_TAB_PARAM,
  DASHBOARD_OPENING_VIEW_PARAM,
]

export const dashboardOpeningView = (tab: string, view: string): string => `${tab}/${view}`

export const DASHBOARD_OPENING_LEAVING: string = 'hidden'

export const DASHBOARD_OPENING_LINK_REL: string = 'modulepreload'

export const DASHBOARD_OPENING_ASKED_MS: number = 20

export const DASHBOARD_OPENING_LOADS_STORE: string = 'app:dashboard-loads'

export const DASHBOARD_OPENING_LOADS_MS: number = 10_000

export const DASHBOARD_OPENING_LOADS_MAX: number = 5

export const DASHBOARD_ROOT_ROUTE_ID: string = 'root'

export const DASHBOARD_LAYOUT_ROUTE_ID: string = 'dashboard'

export const DASHBOARD_OPENING_FILE_JOIN: string = ' '
