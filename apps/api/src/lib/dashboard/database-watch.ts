import { DASHBOARD_DAY_MS, DASHBOARD_GLOBAL_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_DATABASE_LETTER } from '#api/constants/dashboard-system-mail'
import {
  DASHBOARD_DATABASE_MAX_BYTES,
  DASHBOARD_DATABASE_NOTICE_KIND,
  DASHBOARD_DATABASE_SHARE_SLOT,
} from '#api/constants/dashboard-text'
import { countedWithin, refundedWithin } from '#api/lib/dashboard/auth-throttle'
import { systemBrandOf, systemLetterBody } from '#api/lib/dashboard/system-mail'
import type { DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'

export const tellOfFullDatabase = async (
  store: DashboardStore,
  ports: DashboardPorts,
): Promise<boolean> => {
  const { mail, support } = ports
  if (!store.growth.crowded() || !mail || !support) return false
  const today = await countedWithin(
    store,
    ports,
    DASHBOARD_DATABASE_NOTICE_KIND,
    DASHBOARD_GLOBAL_SCOPE,
    DASHBOARD_DAY_MS,
  )
  if (today > 1) return false
  const share = Math.floor((store.growth.size() / DASHBOARD_DATABASE_MAX_BYTES) * 100)
  const letter = await systemLetterBody(DASHBOARD_DATABASE_LETTER, systemBrandOf(ports), {
    [DASHBOARD_DATABASE_SHARE_SLOT]: String(share),
  })
  const { accepted } = await mail({ to: support, ...letter })
  if (!accepted) {
    await refundedWithin(
      store,
      ports,
      DASHBOARD_DATABASE_NOTICE_KIND,
      DASHBOARD_GLOBAL_SCOPE,
      DASHBOARD_DAY_MS,
    )
  }
  return accepted
}
