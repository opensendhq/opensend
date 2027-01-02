export interface ListTimeNames {
  RANGE: string
  FROM: string
  TO: string
}

export interface DashboardListParams {
  SEARCH: string
  PAGE: string
  SIZE: string
  STATUS: string
  MODE: string
  AUDIENCE: string
  REGION: string
  REASON: string
  ACCESS: string
  METHOD: string
  DOMAIN: string
  EVENT: string
  GRAIN: string
  SENDER: string
  RECIPIENT: string
  TAG: string
  TAB: string
  FOLDER: string
  LABEL: string
  ASSIGNEE: string
  ROLE: string
}

export interface DashboardParamsState {
  params: URLSearchParams
  change: (changes: Record<string, string>) => void
}

export interface DashboardPendingParams {
  base: string
  next: URLSearchParams
}
