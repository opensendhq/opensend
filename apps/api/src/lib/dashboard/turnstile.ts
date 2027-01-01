import { DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { refused } from '#api/lib/dashboard/errors'
import type { DashboardTurns, DashboardTurnstile } from '#api/types/interfaces/dashboard-service-link'

export const turnstile = (lanes: number, most: number): DashboardTurnstile => {
  const waiting: (() => void)[] = []
  let busy = 0
  const entered = async (): Promise<boolean> => {
    if (busy < lanes) {
      busy += 1
      return true
    }
    if (waiting.length >= most) return false
    await new Promise<void>((resolve) => waiting.push(resolve))
    return true
  }
  const left = (): void => {
    const next = waiting.shift()
    if (next) next()
    else busy -= 1
  }
  return async (work) => {
    if (!(await entered())) return null
    try {
      return await work()
    } finally {
      left()
    }
  }
}

export const oneByOne = (most: number): DashboardTurns => {
  const held = new Map<string, DashboardTurnstile>()
  return async (key, work) => {
    const turn = held.get(key) ?? turnstile(1, most)
    held.set(key, turn)
    const done = await turn(async () => ({ answer: await work() }))
    if (!done) throw refused(DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE)
    return done.answer
  }
}
