import { DASHBOARD_PLAN_MOVE_PAUSES_MS } from '#api/constants/dashboard-plans'
import { isHalfMoved } from '#api/lib/dashboard/plan-move-claim'
import type {
  DashboardBillingPort,
  DashboardBillingReading,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'

export const billingReadingOf = async (
  store: DashboardStore,
  { now, sleep }: Pick<DashboardPorts, 'now' | 'sleep'>,
  billing: DashboardBillingPort,
  raw: string,
  headers: Headers,
): Promise<DashboardBillingReading | null> => {
  const isHalf = async ({ change }: DashboardBillingReading): Promise<boolean> =>
    change !== null && (await isHalfMoved(store, now(), change))
  let reading = await billing.read(raw, headers)
  for (const pause of DASHBOARD_PLAN_MOVE_PAUSES_MS) {
    if (!(await isHalf(reading))) return reading
    await sleep(pause)
    reading = await billing.read(raw, headers)
  }
  return (await isHalf(reading)) ? null : reading
}
