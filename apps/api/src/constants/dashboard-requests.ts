import { MIB } from '#api/constants/images'

export const DASHBOARD_REQUEST_MAX_MEGABYTES: number = 32

export const DASHBOARD_REQUEST_MAX_BYTES: number = DASHBOARD_REQUEST_MAX_MEGABYTES * MIB

export const DASHBOARD_PUBLIC_REQUEST_MAX_MEGABYTES: number = 1

export const dashboardRequestTooLarge = (megabytes: number): string =>
  `The body of this request is larger than ${megabytes} MB.`
