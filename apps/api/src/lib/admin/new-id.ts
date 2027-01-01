import { DASHBOARD_ID_LENGTH, DASHBOARD_UUID_DASH } from '#api/constants/dashboard'

export const adminNewId = (prefix: string): string =>
  `${prefix}_${crypto.randomUUID().replace(DASHBOARD_UUID_DASH, '').slice(0, DASHBOARD_ID_LENGTH)}`
