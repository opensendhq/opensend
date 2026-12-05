import {
  DASHBOARD_COOKIE_DOMAIN_ATTRIBUTE,
  DASHBOARD_COOKIE_DOMAIN_NAME,
  DASHBOARD_COOKIE_EXPIRED,
  DASHBOARD_COOKIE_HTTP_ONLY,
  DASHBOARD_SESSION_TOKEN_SUFFIX,
  DASHBOARD_SIGNED_IN_COOKIE,
  DASHBOARD_SIGNED_IN_VALUE,
} from '#api/constants/dashboard-auth'

const partsOf = (cookie: string): string[] => cookie.split(';').map((part) => part.trim())

const nameOf = (cookie: string): string => {
  const [pair = ''] = partsOf(cookie)
  return pair.slice(0, Math.max(pair.indexOf('='), 0))
}

const valueOf = (cookie: string): string => {
  const [pair = ''] = partsOf(cookie)
  return pair.slice(pair.indexOf('=') + 1)
}

export const sessionHintFor = (
  setCookies: readonly string[],
  domain: string | undefined,
): string | null => {
  const session = setCookies.findLast((cookie) =>
    nameOf(cookie).endsWith(DASHBOARD_SESSION_TOKEN_SUFFIX),
  )
  if (!session) return null

  const attributes = partsOf(session).slice(1)
  const ended =
    valueOf(session) === '' ||
    attributes.some((attribute) => DASHBOARD_COOKIE_EXPIRED.test(attribute))
  const shared = domain && DASHBOARD_COOKIE_DOMAIN_NAME.test(domain) ? [`Domain=${domain}`] : []

  return [
    `${DASHBOARD_SIGNED_IN_COOKIE}=${ended ? '' : DASHBOARD_SIGNED_IN_VALUE}`,
    ...attributes.filter(
      (attribute) =>
        !DASHBOARD_COOKIE_HTTP_ONLY.test(attribute) &&
        !DASHBOARD_COOKIE_DOMAIN_ATTRIBUTE.test(attribute),
    ),
    ...shared,
  ].join('; ')
}
