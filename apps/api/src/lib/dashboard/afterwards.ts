import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import { createLog } from '#api/lib/log'
import type { DashboardDefer } from '#api/types/types/dashboard'

const log = createLog(DASHBOARD_LOG_SCOPE)

export const afterwards = async (
  defer: DashboardDefer | undefined,
  name: string,
  work: () => Promise<unknown>,
): Promise<void> => {
  const done = work().catch((cause: unknown) => {
    log.error('afterwards_failed', { work: name, cause })
  })
  if (defer) defer(done)
  else await done
}
