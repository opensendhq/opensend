import {
  DASHBOARD_BOT_CHECK_LOG_SCOPE,
  DASHBOARD_BOT_CHECK_ORIGIN,
  DASHBOARD_BOT_CHECK_TIMEOUT_MS,
  DASHBOARD_BOT_CHECK_TOKEN_MAX,
} from '#api/constants/dashboard-auth'
import { DASHBOARD_BOT_CHECK_OUTCOMES, DASHBOARD_HTTP_METHODS } from '#api/constants/dashboard-sets'
import { TURNSTILE_PATHS } from '#api/constants/vendor-paths'
import { createLog } from '#api/lib/log'
import type { DashboardBotCheckPort, DashboardEnv } from '#api/types/interfaces/dashboard'
import type { DashboardBotCheckOutcome } from '#api/types/types/dashboard-sets'

const log = createLog(DASHBOARD_BOT_CHECK_LOG_SCOPE)

const passedIn = (body: unknown): boolean =>
  typeof body === 'object' && body !== null && 'success' in body && body.success === true

export const turnstileBotCheck = (env: DashboardEnv): DashboardBotCheckPort | null => {
  const siteKey = (env.TURNSTILE_SITE_KEY ?? '').trim()
  const secret = (env.TURNSTILE_SECRET_KEY ?? '').trim()
  if (!siteKey || !secret) return null

  return {
    siteKey,
    passes: async (token, address): Promise<DashboardBotCheckOutcome> => {
      if (!token || token.length > DASHBOARD_BOT_CHECK_TOKEN_MAX) {
        return DASHBOARD_BOT_CHECK_OUTCOMES.REFUSED
      }
      try {
        const answer = await fetch(`${DASHBOARD_BOT_CHECK_ORIGIN}${TURNSTILE_PATHS.SITEVERIFY}`, {
          method: DASHBOARD_HTTP_METHODS.POST,
          body: new URLSearchParams({
            secret,
            response: token,
            ...(address ? { remoteip: address } : {}),
          }),
          signal: AbortSignal.timeout(DASHBOARD_BOT_CHECK_TIMEOUT_MS),
        })
        if (!answer.ok) {
          log.warn('siteverify_unavailable', { status: answer.status })
          return DASHBOARD_BOT_CHECK_OUTCOMES.UNAVAILABLE
        }
        return passedIn(await answer.json())
          ? DASHBOARD_BOT_CHECK_OUTCOMES.PASSED
          : DASHBOARD_BOT_CHECK_OUTCOMES.REFUSED
      } catch (error) {
        log.warn('siteverify_unavailable', { error })
        return DASHBOARD_BOT_CHECK_OUTCOMES.UNAVAILABLE
      }
    },
  }
}
