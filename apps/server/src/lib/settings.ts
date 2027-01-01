import { amazonSesRegionOf } from '@repo/api/constants/amazon-ses-names'
import {
  DASHBOARD_AUTH_ON,
  DASHBOARD_AUTH_SECRET_MIN,
  DASHBOARD_LIMIT_IDS,
} from '@repo/api/constants/dashboard'
import {
  DASHBOARD_SETUP_CODE_MIN,
  dashboardSetupCodeFits,
} from '@repo/api/constants/dashboard-host'
import { dashboardPlanLimitsOf } from '@repo/api/constants/dashboard-plans'
import { DASHBOARD_SIGN_UPS } from '@repo/api/constants/dashboard-sets'
import type { DashboardEnv } from '@repo/api/types/interfaces/dashboard'
import {
  SERVER_AMAZON_SES_ENV,
  SERVER_AMAZON_SES_REGION_ENV,
  SERVER_DEFAULT_DATA_DIR,
  SERVER_DEFAULT_ENGINE,
  SERVER_DEFAULT_HOST,
  SERVER_DEFAULT_PORT,
  SERVER_DEFAULT_PRIVATE_HOSTS,
  SERVER_DEFAULT_SIGN_UPS,
  SERVER_DIGITS,
  SERVER_ENGINE_ENV_PREFIX,
  SERVER_ENV,
  SERVER_HTTP_PROTOCOLS,
  SERVER_LOOPBACK_HOSTS,
  SERVER_MAX_PORT,
  SERVER_MIN_PORT,
  SERVER_PASSED_ENV,
  SERVER_PROBLEMS,
  SERVER_SHOWN_CODES_ENV,
  SERVER_SWITCHES,
} from '#server/constants/server'
import { proxyEntries, unreadProxies } from '#server/lib/proxies'
import { readSmtpSettings } from '#server/lib/smtp-settings'
import type { ServerSettingsResult } from '#server/types/interfaces/server'
import type { ServerEnv } from '#server/types/types/server'

const originOf = (value: string): string | null => {
  if (!URL.canParse(value)) return null
  const parsed = new URL(value)
  const plain = parsed.pathname === '/' && !parsed.search && !parsed.hash && !parsed.username
  return plain && SERVER_HTTP_PROTOCOLS.includes(parsed.protocol) ? parsed.origin : null
}

export const readServerSettings = (env: ServerEnv): ServerSettingsResult => {
  const problems: string[] = []
  const text = (variable: string): string => env[variable]?.trim() ?? ''

  const given = text(SERVER_ENV.URL)
  const url = given ? originOf(given) : null
  if (!given) problems.push(SERVER_PROBLEMS.missing(SERVER_ENV.URL))
  else if (!url) problems.push(SERVER_PROBLEMS.notUrl(SERVER_ENV.URL, given))

  const secret = text(SERVER_ENV.AUTH_SECRET)
  if (!secret) problems.push(SERVER_PROBLEMS.missing(SERVER_ENV.AUTH_SECRET))
  else if (secret.length < DASHBOARD_AUTH_SECRET_MIN) {
    problems.push(SERVER_PROBLEMS.shortSecret(SERVER_ENV.AUTH_SECRET, DASHBOARD_AUTH_SECRET_MIN))
  }

  const asked = text(SERVER_ENV.PORT)
  const port = asked ? Number(asked) : SERVER_DEFAULT_PORT
  if (asked && (!SERVER_DIGITS.test(asked) || port < SERVER_MIN_PORT || port > SERVER_MAX_PORT)) {
    problems.push(
      SERVER_PROBLEMS.notNumber(SERVER_ENV.PORT, asked, SERVER_MIN_PORT, SERVER_MAX_PORT),
    )
  }

  const host = text(SERVER_ENV.HOST) || SERVER_DEFAULT_HOST
  const showsCodes = text(SERVER_SHOWN_CODES_ENV) === DASHBOARD_AUTH_ON
  if (showsCodes && !SERVER_LOOPBACK_HOSTS.includes(host)) {
    problems.push(SERVER_PROBLEMS.shownCodes(SERVER_SHOWN_CODES_ENV, SERVER_ENV.HOST))
  }

  const choices = Object.values(SERVER_SWITCHES) as string[]
  const engine = text(SERVER_ENV.ENGINE) || SERVER_DEFAULT_ENGINE
  if (!choices.includes(engine)) {
    problems.push(SERVER_PROBLEMS.notChoice(SERVER_ENV.ENGINE, engine, choices))
  }

  const privateHosts = text(SERVER_ENV.PRIVATE_HOSTS) || SERVER_DEFAULT_PRIVATE_HOSTS
  if (!choices.includes(privateHosts)) {
    problems.push(SERVER_PROBLEMS.notChoice(SERVER_ENV.PRIVATE_HOSTS, privateHosts, choices))
  }

  const policies = Object.values(DASHBOARD_SIGN_UPS) as string[]
  const signUps = text(SERVER_ENV.SIGN_UPS) || SERVER_DEFAULT_SIGN_UPS
  if (!policies.includes(signUps)) {
    problems.push(SERVER_PROBLEMS.notChoice(SERVER_ENV.SIGN_UPS, signUps, policies))
  }

  const planLimits = text(SERVER_ENV.PLAN_LIMITS)
  const { unread } = dashboardPlanLimitsOf(planLimits)
  if (unread.length > 0) {
    const known = Object.values(DASHBOARD_LIMIT_IDS) as string[]
    problems.push(SERVER_PROBLEMS.notLimits(SERVER_ENV.PLAN_LIMITS, unread, known))
  }

  const setupCode = text(SERVER_ENV.SETUP_CODE)
  if (setupCode && !dashboardSetupCodeFits(setupCode)) {
    problems.push(SERVER_PROBLEMS.notCode(SERVER_ENV.SETUP_CODE, DASHBOARD_SETUP_CODE_MIN))
  }

  const trustedProxies = proxyEntries(text(SERVER_ENV.TRUSTED_PROXIES))
  const unreadRanges = unreadProxies(trustedProxies)
  if (unreadRanges.length > 0) {
    problems.push(SERVER_PROBLEMS.notProxies(SERVER_ENV.TRUSTED_PROXIES, unreadRanges))
  }

  const smtp = readSmtpSettings(env)
  problems.push(...smtp.problems)

  const passed: DashboardEnv = {}
  for (const name of SERVER_PASSED_ENV) {
    const value = text(name)
    if (value) Object.assign(passed, { [name]: value })
  }

  const lacking = SERVER_AMAZON_SES_ENV.filter((name) => !passed[name])
  if (lacking.length > 0 && lacking.length < SERVER_AMAZON_SES_ENV.length) {
    problems.push(SERVER_PROBLEMS.notWhole(lacking, SERVER_AMAZON_SES_ENV))
  }
  const region = text(SERVER_AMAZON_SES_REGION_ENV)
  if (region && !amazonSesRegionOf(region)) {
    problems.push(SERVER_PROBLEMS.notRegion(SERVER_AMAZON_SES_REGION_ENV, region))
  }

  const engineEnv: Record<string, string> = {}
  for (const name of Object.keys(env)) {
    const value = text(name)
    if (name.startsWith(SERVER_ENGINE_ENV_PREFIX) && value) engineEnv[name] = value
  }

  if (problems.length > 0 || !url) return { settings: null, problems }
  return {
    settings: {
      url,
      host,
      port,
      dataDir: text(SERVER_ENV.DATA_DIR) || SERVER_DEFAULT_DATA_DIR,
      siteDir: text(SERVER_ENV.SITE_DIR) || null,
      engine: engine === SERVER_SWITCHES.ON,
      signUps,
      signUpsGiven: text(SERVER_ENV.SIGN_UPS) !== '',
      planLimits,
      setupCode: setupCode || null,
      trustedProxies,
      privateHosts: privateHosts === SERVER_SWITCHES.ON,
      passed,
      engineEnv,
      smtp: smtp.settings,
    },
    problems,
  }
}
