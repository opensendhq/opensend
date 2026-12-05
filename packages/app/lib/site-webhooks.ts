import {
  SITE_WEBHOOKS_ANSWERS,
  SITE_WEBHOOKS_TIMEOUT_SECONDS,
  SITE_WEBHOOKS_TRIES,
  siteWebhooksWait,
} from '@/constants/site-webhooks'
import { DASHBOARD_DELIVERY_STATES } from '@repo/api/constants/dashboard-sets'
import {
  DASHBOARD_WEBHOOK_BACKOFF_MS,
  DASHBOARD_WEBHOOK_OK_MAX,
  DASHBOARD_WEBHOOK_OK_MIN,
} from '@repo/api/constants/dashboard-webhooks'
import type { DashboardDeliveryState } from '@repo/api/types/types/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import type { TimelineItem } from '@repo/ui/types/interfaces/shell'

const taken = (status: number): boolean =>
  status >= DASHBOARD_WEBHOOK_OK_MIN && status <= DASHBOARD_WEBHOOK_OK_MAX

const answerOf = (status: number): string =>
  status > 0
    ? m['site.webhooks.tryAnswered']({ status })
    : m['site.webhooks.tryTimeout']({ count: SITE_WEBHOOKS_TIMEOUT_SECONDS })

const waitOf = (index: number): string => {
  const wait = DASHBOARD_WEBHOOK_BACKOFF_MS[index - 1]
  return wait === undefined
    ? m['site.webhooks.waitNone']()
    : m['site.webhooks.waitAfter']({ wait: siteWebhooksWait(wait) })
}

export const siteWebhooksSteps = (rest: number): number => SITE_WEBHOOKS_ANSWERS.length + rest

export const siteWebhooksState = (step: number): DashboardDeliveryState =>
  step >= SITE_WEBHOOKS_ANSWERS.length
    ? DASHBOARD_DELIVERY_STATES.DELIVERED
    : DASHBOARD_DELIVERY_STATES.PENDING

export const siteWebhooksTries = (step: number): TimelineItem[] =>
  Array.from({ length: SITE_WEBHOOKS_TRIES }, (_, index) => {
    const status = SITE_WEBHOOKS_ANSWERS[index]
    const base = {
      id: String(index),
      title: m['site.webhooks.tryName']({ count: index + 1 }),
      time: waitOf(index),
    }
    if (status !== undefined && index < step) {
      return {
        ...base,
        description: answerOf(status),
        tone: taken(status) ? TIMELINE_TONES.SUCCESS : TIMELINE_TONES.DANGER,
      }
    }
    if (status !== undefined && index === step) {
      return {
        ...base,
        description: m['site.webhooks.tryRunning'](),
        tone: TIMELINE_TONES.WARNING,
      }
    }
    return {
      ...base,
      description:
        step >= SITE_WEBHOOKS_ANSWERS.length ? m['site.webhooks.trySpare']() : undefined,
      tone: TIMELINE_TONES.NEUTRAL,
    }
  })
