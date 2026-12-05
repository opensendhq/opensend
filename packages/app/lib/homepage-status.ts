import { HOMEPAGE_HEALTH_URL, HOMEPAGE_STATUS_TIMEOUT_MS } from '@/constants/homepage'
import type { HomepageHealth } from '@/types/interfaces/homepage'
import { DASHBOARD_HEALTH_OK } from '@repo/api/constants/dashboard'

export const homepageHealth = async (): Promise<boolean> => {
  try {
    const response = await fetch(HOMEPAGE_HEALTH_URL, {
      signal: AbortSignal.timeout(HOMEPAGE_STATUS_TIMEOUT_MS),
    })
    if (!response.ok) return false
    const body = (await response.json()) as HomepageHealth
    return body.status === DASHBOARD_HEALTH_OK
  } catch {
    return false
  }
}
