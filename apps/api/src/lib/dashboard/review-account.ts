import { DASHBOARD_AUTH_ON } from '#api/constants/dashboard'
import { DASHBOARD_USER_SOURCE } from '#api/constants/dashboard-auth'
import {
  DASHBOARD_REVIEW_PASSWORD_MIN,
  DASHBOARD_REVIEW_PATH,
  DASHBOARD_REVIEW_PLUGIN,
  DASHBOARD_REVIEW_SIGNED_IN,
  dashboardReviewPair,
} from '#api/constants/dashboard-review'
import { DASHBOARD_HTTP_METHODS } from '#api/constants/dashboard-sets'
import { EMAIL_ADDRESS_SHAPE } from '#api/constants/email-address'
import { sameText, signedWith } from '#api/lib/dashboard/seal'
import type { DashboardEnv } from '#api/types/interfaces/dashboard'
import type { DashboardReviewAccount } from '#api/types/interfaces/dashboard-review'
import type { BetterAuthPlugin } from 'better-auth'
import { APIError, createAuthEndpoint } from 'better-auth/api'
import { setSessionCookie } from 'better-auth/cookies'

const textIn = (body: unknown, field: string): string => {
  const given: unknown = typeof body === 'object' && body !== null ? Reflect.get(body, field) : null
  return typeof given === 'string' ? given : ''
}

export const reviewAccountOf = (env: DashboardEnv): DashboardReviewAccount | null => {
  if (env.AUTH_PASSWORDS === DASHBOARD_AUTH_ON) return null
  const email = (env.REVIEW_EMAIL ?? '').trim().toLowerCase()
  const password = env.REVIEW_PASSWORD ?? ''
  if (!EMAIL_ADDRESS_SHAPE.test(email) || password.length < DASHBOARD_REVIEW_PASSWORD_MIN) return null
  return { email, password }
}

export const dashboardReview = (account: DashboardReviewAccount, secret: string) => {
  const proved = async (body: unknown): Promise<boolean> => {
    const given = dashboardReviewPair(textIn(body, 'email'), textIn(body, 'password'))
    const [sent, held] = await Promise.all([
      signedWith(secret, given),
      signedWith(secret, dashboardReviewPair(account.email, account.password)),
    ])
    return held !== '' && sameText(sent, held)
  }

  return {
    id: DASHBOARD_REVIEW_PLUGIN,
    endpoints: {
      signInReview: createAuthEndpoint(
        DASHBOARD_REVIEW_PATH,
        { method: DASHBOARD_HTTP_METHODS.POST },
        async (ctx) => {
          if (!(await proved(ctx.body))) throw new APIError('UNAUTHORIZED')
          const { internalAdapter } = ctx.context
          const found = await internalAdapter.findUserByEmail(account.email)
          const user =
            found?.user ??
            (await internalAdapter.createUser(
              { email: account.email, name: '', emailVerified: true },
              DASHBOARD_USER_SOURCE,
            ))
          const session = await internalAdapter.createSession(user.id)
          if (!session) throw new APIError('INTERNAL_SERVER_ERROR')
          await setSessionCookie(ctx, { session, user })
          return ctx.json(DASHBOARD_REVIEW_SIGNED_IN)
        },
      ),
    },
  } satisfies BetterAuthPlugin
}
