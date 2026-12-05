import {
  HOMEPAGE_BROADCAST_BATCH,
  HOMEPAGE_BROADCAST_RECIPIENTS,
  HOMEPAGE_BROADCAST_REST_STEPS,
  HOMEPAGE_BROADCAST_STAGES,
  HOMEPAGE_BROADCAST_WAIT_STEPS,
  HOMEPAGE_SHARE_FORMAT,
} from '@/constants/homepage'
import type { HomepageBroadcastRun } from '@/types/interfaces/homepage'
import { getLocale } from '@repo/messages/paraglide/runtime'

export const homepageBroadcastBatches = (): number =>
  Math.ceil(HOMEPAGE_BROADCAST_RECIPIENTS / HOMEPAGE_BROADCAST_BATCH)

export const homepageBroadcastSteps = (): number =>
  HOMEPAGE_BROADCAST_WAIT_STEPS + homepageBroadcastBatches() + HOMEPAGE_BROADCAST_REST_STEPS

export const homepageBroadcastRun = (step: number): HomepageBroadcastRun => {
  const sent = step - HOMEPAGE_BROADCAST_WAIT_STEPS
  const batches = homepageBroadcastBatches()
  if (sent < 0) return { stage: HOMEPAGE_BROADCAST_STAGES.SCHEDULED, delivered: 0, batches: 0 }
  if (sent >= batches) {
    return {
      stage: HOMEPAGE_BROADCAST_STAGES.SENT,
      delivered: HOMEPAGE_BROADCAST_RECIPIENTS,
      batches,
    }
  }
  return {
    stage: HOMEPAGE_BROADCAST_STAGES.SENDING,
    delivered: Math.min(HOMEPAGE_BROADCAST_RECIPIENTS, (sent + 1) * HOMEPAGE_BROADCAST_BATCH),
    batches: sent + 1,
  }
}

export const homepageBroadcastShare = (run: HomepageBroadcastRun): string =>
  new Intl.NumberFormat(getLocale(), HOMEPAGE_SHARE_FORMAT).format(
    run.delivered / HOMEPAGE_BROADCAST_RECIPIENTS,
  )
