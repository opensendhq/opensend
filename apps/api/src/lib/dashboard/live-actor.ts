import { DASHBOARD_ACTOR_FRESH_MS } from '#api/constants/dashboard'
import { forbidden, unauthorized } from '#api/lib/dashboard/errors'
import type { DashboardActor, DashboardContext } from '#api/types/interfaces/dashboard'
import type { DashboardLiveActor } from '#api/types/types/dashboard'

export const liveActorOf = (
  now: () => number,
  at: number,
  actor: DashboardActor,
  identify: DashboardLiveActor,
): DashboardLiveActor => {
  let known = { at, actor: Promise.resolve<DashboardActor | null>(actor) }
  return () => {
    const asked = now()
    if (asked - known.at >= DASHBOARD_ACTOR_FRESH_MS) known = { at: asked, actor: identify() }
    return known.actor
  }
}

export const contextNow = async (context: DashboardContext): Promise<DashboardContext> => {
  if (!context.live) return context
  const actor = await context.live()
  if (!actor) throw unauthorized()
  if (actor.workspaceId !== context.actor.workspaceId) throw forbidden()
  return actor === context.actor ? context : { ...context, actor }
}
