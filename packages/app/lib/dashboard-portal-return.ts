import {
  DASHBOARD_PORTAL_FROM_PAYMENTS_MS,
  DASHBOARD_PORTAL_FROM_PAYMENTS_STORE,
} from '@/constants/dashboard-live'

export const portalLeftFromPayments = (now: number): void => {
  try {
    sessionStorage.setItem(DASHBOARD_PORTAL_FROM_PAYMENTS_STORE, String(now))
  } catch {
    return
  }
}

export const portalBackToPayments = (now: number): boolean => {
  try {
    const left = Number(sessionStorage.getItem(DASHBOARD_PORTAL_FROM_PAYMENTS_STORE))
    sessionStorage.removeItem(DASHBOARD_PORTAL_FROM_PAYMENTS_STORE)
    return left > 0 && now - left < DASHBOARD_PORTAL_FROM_PAYMENTS_MS
  } catch {
    return false
  }
}
