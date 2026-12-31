import type { DashboardLimitId } from '#api/types/types/dashboard'

export interface DashboardBillingOrderKeys {
  ORDER_USER_ID: 'orderUserId'
  ORDER_MEMBER_ID: 'orderMemberId'
  ORDER_NAME: 'orderName'
}

export interface DashboardBillingLine {
  label: string
  limitId: DashboardLimitId
  unit?: string
  each?: number
}
