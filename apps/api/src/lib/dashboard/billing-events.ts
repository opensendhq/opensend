import { DASHBOARD_PLAN_MOVE_PAUSES_MS } from '#api/constants/dashboard-plans'
import { billingTurnOf } from '#api/lib/dashboard/billing-turn'
import { isHalfMoved } from '#api/lib/dashboard/plan-move-claim'
import type {
  DashboardBillingPort,
  DashboardBillingReading,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'

export const billingReadingOf = async (
  store: DashboardStore,
  ports: Pick<DashboardPorts, 'id' | 'now' | 'sleep'>,
  billing: DashboardBillingPort,
  raw: string,
  headers: Headers,
): Promise<DashboardBillingReading | null> => {
  const turn = billingTurnOf(store, ports)
  const isHalf = async ({ change }: DashboardBillingReading): Promise<boolean> =>
    change !== null && (await isHalfMoved(store, ports.now(), change))
  let reading = await billing.read(raw, headers, turn)
  for (const pause of DASHBOARD_PLAN_MOVE_PAUSES_MS) {
    if (!(await isHalf(reading))) return reading
    await ports.sleep(pause)
    reading = await billing.read(raw, headers, turn)
  }
  return (await isHalf(reading)) ? null : reading
}
