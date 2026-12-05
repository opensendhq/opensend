import { HOMEPAGE_HEALTH_URL, HOMEPAGE_STATUS_TIMEOUT_MS } from '@/constants/homepage'
import { SITE_STATUS_STATES } from '@/constants/site-status'
import type { HomepageHealth } from '@/types/interfaces/homepage'
import type { SiteStatusCheck } from '@/types/interfaces/site-status'
import type { SiteStatusState } from '@/types/types/site-status'
import { DASHBOARD_HEALTH_OK } from '@repo/api/constants/dashboard'

const answered = async (signal: AbortSignal): Promise<boolean> => {
  try {
    const response = await fetch(HOMEPAGE_HEALTH_URL, { signal, cache: 'no-store' })
    if (!response.ok) return false
    const body = (await response.json()) as HomepageHealth
    return body.status === DASHBOARD_HEALTH_OK
  } catch {
    return false
  }
}

export const siteStatusCheck = async (signal?: AbortSignal): Promise<SiteStatusCheck> => {
  const gate = new AbortController()
  const stop = () => gate.abort()
  const timer = setTimeout(stop, HOMEPAGE_STATUS_TIMEOUT_MS)
  signal?.addEventListener('abort', stop, { once: true })
  const at = Date.now()
  const started = performance.now()
  const ok = await answered(gate.signal)
  const ms = Math.round(performance.now() - started)
  clearTimeout(timer)
  signal?.removeEventListener('abort', stop)
  return { id: at, at, ms, ok }
}

export const siteStatusStateOf = (last: SiteStatusCheck | null): SiteStatusState => {
  if (!last) return SITE_STATUS_STATES.CHECKING
  return last.ok ? SITE_STATUS_STATES.ANSWERING : SITE_STATUS_STATES.NOT_ANSWERING
}
