import {
  DASHBOARD_COOKIE_DOMAIN_ATTRIBUTE,
  DASHBOARD_COOKIE_DOMAIN_NAME,
  DASHBOARD_COOKIE_EXPIRED,
  DASHBOARD_COOKIE_GONE,
  DASHBOARD_COOKIE_HTTP_ONLY,
  DASHBOARD_COOKIE_LIFETIME,
  DASHBOARD_SESSION_TOKEN_SUFFIX,
  DASHBOARD_SIGNED_IN_COOKIE,
  DASHBOARD_SIGNED_IN_VALUE,
} from '#api/constants/dashboard-auth'
import {
  DASHBOARD_TWO_FACTOR_COOKIE,
  DASHBOARD_TWO_FACTOR_PENDING_SECONDS,
} from '#api/constants/dashboard-two-factor'
import type { DashboardSessionCookie } from '#api/types/interfaces/dashboard-two-factor'

const partsOf = (cookie: string): string[] => cookie.split(';').map((part) => part.trim())

const nameOf = (cookie: string): string => {
  const [pair = ''] = partsOf(cookie)
  return pair.slice(0, Math.max(pair.indexOf('='), 0))
}

const valueOf = (cookie: string): string => {
  const [pair = ''] = partsOf(cookie)
  return pair.slice(pair.indexOf('=') + 1)
}

export const sessionCookieIn = (setCookies: readonly string[]): DashboardSessionCookie | null => {
  const session = setCookies.findLast((cookie) =>
    nameOf(cookie).endsWith(DASHBOARD_SESSION_TOKEN_SUFFIX),
  )
  if (!session) return null
  const [pair = '', ...attributes] = partsOf(session)
  return {
    pair,
    ended:
      valueOf(session) === '' ||
      attributes.some((attribute) => DASHBOARD_COOKIE_EXPIRED.test(attribute)),
    attributes,
  }
}

const hintOf = (name: string, value: string, attributes: string[]): string =>
  [`${name}=${value}`, ...attributes].join('; ')

export const sessionHintsFor = (
  session: DashboardSessionCookie,
  domain: string | undefined,
  pending: boolean,
): string[] => {
  const shared = domain && DASHBOARD_COOKIE_DOMAIN_NAME.test(domain) ? [`Domain=${domain}`] : []
  const open = session.attributes.filter(
    (attribute) =>
      !DASHBOARD_COOKIE_HTTP_ONLY.test(attribute) &&
      !DASHBOARD_COOKIE_DOMAIN_ATTRIBUTE.test(attribute),
  )
  const timeless = open.filter((attribute) => !DASHBOARD_COOKIE_LIFETIME.test(attribute))
  const gone = [...timeless, DASHBOARD_COOKIE_GONE, ...shared]
  const full = !session.ended && !pending
  const waiting = !session.ended && pending
  return [
    hintOf(
      DASHBOARD_SIGNED_IN_COOKIE,
      full ? DASHBOARD_SIGNED_IN_VALUE : '',
      full ? [...open, ...shared] : gone,
    ),
    hintOf(
      DASHBOARD_TWO_FACTOR_COOKIE,
      waiting ? DASHBOARD_SIGNED_IN_VALUE : '',
      waiting
        ? [...timeless, `Max-Age=${DASHBOARD_TWO_FACTOR_PENDING_SECONDS}`, ...shared]
        : gone,
    ),
  ]
}
