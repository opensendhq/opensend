import { DASHBOARD_SMTP_HOST, DASHBOARD_SMTP_PLAIN_HOST } from '@repo/api/constants/dashboard-smtp'
import {
  SERVER_DIGITS,
  SERVER_ENV,
  SERVER_HTTP_PROTOCOLS,
  SERVER_MAX_PORT,
  SERVER_MIN_PORT,
  SERVER_PROBLEMS,
} from '#server/constants/server'
import { SMTP_ENV, SMTP_PROBLEMS } from '#server/constants/smtp'
import { proxyEntries, unreadProxies } from '#server/lib/proxies'
import type {
  SmtpRelaySettingsResult,
  SmtpSettingsResult,
} from '#server/types/interfaces/smtp'
import type { ServerEnv } from '#server/types/types/server'

const textOf =
  (env: ServerEnv) =>
  (variable: string): string =>
    env[variable]?.trim() ?? ''

export const readSmtpSettings = (env: ServerEnv): SmtpSettingsResult => {
  const problems: string[] = []
  const text = textOf(env)

  const portOf = (variable: string): number | null => {
    const asked = text(variable)
    if (!asked) return null
    const port = Number(asked)
    if (!SERVER_DIGITS.test(asked) || port < SERVER_MIN_PORT || port > SERVER_MAX_PORT) {
      problems.push(SERVER_PROBLEMS.notNumber(variable, asked, SERVER_MIN_PORT, SERVER_MAX_PORT))
      return null
    }
    return port
  }

  const port = portOf(SMTP_ENV.PORT)
  const plainPort = portOf(SMTP_ENV.PLAIN_PORT)
  const certFile = text(SMTP_ENV.CERT)
  const keyFile = text(SMTP_ENV.KEY)
  if (port !== null && (!certFile || !keyFile)) {
    problems.push(SMTP_PROBLEMS.needsCertificate(SMTP_ENV.PORT, SMTP_ENV.CERT, SMTP_ENV.KEY))
  }
  if (port !== null && port !== 0 && port === plainPort) {
    problems.push(SMTP_PROBLEMS.samePorts(SMTP_ENV.PORT, SMTP_ENV.PLAIN_PORT))
  }
  if (problems.length > 0 || (port === null && plainPort === null)) {
    return { settings: null, problems }
  }
  return {
    settings: {
      tls: port === null ? null : { host: text(SMTP_ENV.HOST) || DASHBOARD_SMTP_HOST, port },
      plain:
        plainPort === null
          ? null
          : { host: text(SMTP_ENV.PLAIN_HOST) || DASHBOARD_SMTP_PLAIN_HOST, port: plainPort },
      certFile,
      keyFile,
      trustedProxies: proxyEntries(text(SERVER_ENV.TRUSTED_PROXIES)),
    },
    problems,
  }
}

export const readRelaySettings = (env: ServerEnv): SmtpRelaySettingsResult => {
  const text = textOf(env)
  const { settings, problems } = readSmtpSettings(env)
  const found = [...problems]
  if (!settings && problems.length === 0) {
    found.push(SMTP_PROBLEMS.noPort(SMTP_ENV.PORT, SMTP_ENV.PLAIN_PORT))
  }
  const given = text(SMTP_ENV.API_URL)
  const parsed = URL.canParse(given) ? new URL(given) : null
  if (!given) found.push(SERVER_PROBLEMS.missing(SMTP_ENV.API_URL))
  else if (!parsed || !SERVER_HTTP_PROTOCOLS.includes(parsed.protocol)) {
    found.push(SMTP_PROBLEMS.notApiUrl(SMTP_ENV.API_URL, given))
  }
  const unread = unreadProxies(proxyEntries(text(SERVER_ENV.TRUSTED_PROXIES)))
  if (unread.length > 0) found.push(SERVER_PROBLEMS.notProxies(SERVER_ENV.TRUSTED_PROXIES, unread))
  if (found.length > 0 || !settings || !parsed) return { settings: null, problems: found }
  return { settings: { smtp: settings, apiUrl: parsed.origin }, problems: found }
}
