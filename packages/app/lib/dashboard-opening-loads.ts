import {
  DASHBOARD_OPENING_FILE_JOIN,
  DASHBOARD_OPENING_LOADS_MAX,
  DASHBOARD_OPENING_LOADS_MS,
  DASHBOARD_OPENING_LOADS_STORE,
} from '@/constants/dashboard-opening-place'

export const loadedOverAndOver = (): boolean => {
  try {
    const now = Date.now()
    const lately = (sessionStorage.getItem(DASHBOARD_OPENING_LOADS_STORE) ?? '')
      .split(DASHBOARD_OPENING_FILE_JOIN)
      .filter((at) => now - Number(at) < DASHBOARD_OPENING_LOADS_MS)
      .slice(-DASHBOARD_OPENING_LOADS_MAX)
    sessionStorage.setItem(
      DASHBOARD_OPENING_LOADS_STORE,
      [...lately, now].join(DASHBOARD_OPENING_FILE_JOIN),
    )
    return lately.length >= DASHBOARD_OPENING_LOADS_MAX
  } catch {
    return false
  }
}
