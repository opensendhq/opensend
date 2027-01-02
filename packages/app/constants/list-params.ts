import type { DashboardListParams, ListTimeNames } from '@/types/interfaces/list-params'

export const LIST_PAGE_NUMBER: RegExp = /^\d{1,7}$/

export const DASHBOARD_LIST_OFFSET_MAX: number = 1_000_000

export const DASHBOARD_LIST_PARAMS: DashboardListParams = {
  SEARCH: 'q',
  PAGE: 'page',
  SIZE: 'size',
  STATUS: 'status',
  MODE: 'mode',
  AUDIENCE: 'audience',
  REGION: 'region',
  REASON: 'reason',
  ACCESS: 'access',
  METHOD: 'method',
  DOMAIN: 'domain',
  EVENT: 'event',
  GRAIN: 'grain',
  SENDER: 'sender',
  RECIPIENT: 'recipient',
  TAG: 'tag',
  TAB: 'tab',
  FOLDER: 'folder',
  LABEL: 'label',
  ASSIGNEE: 'assignee',
  ROLE: 'role',
}

export const DASHBOARD_TIME_NAMES: ListTimeNames = {
  RANGE: 'range',
  FROM: 'from',
  TO: 'to',
}
