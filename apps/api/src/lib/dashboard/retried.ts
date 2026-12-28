import { DASHBOARD_WRITE_PAUSES_MS } from '#api/constants/dashboard'
import type { DashboardPorts } from '#api/types/interfaces/dashboard'

export const retried = async <Answer>(
  { sleep }: Pick<DashboardPorts, 'sleep'>,
  work: () => Promise<Answer>,
): Promise<Answer> => {
  for (const pause of DASHBOARD_WRITE_PAUSES_MS) {
    try {
      return await work()
    } catch {
      await sleep(pause)
    }
  }
  return work()
}
