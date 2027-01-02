import { TRAILING_SLASHES } from '#api/constants/generals'
import { PRODUCT_SITE_URL } from '#api/constants/product-config'
import {
  DASHBOARD_AUTH_ON,
  DASHBOARD_HASH,
  DASHBOARD_HEX_PAD,
  DASHBOARD_HEX_RADIX,
  DASHBOARD_ID_LENGTH,
  DASHBOARD_SECRET_LENGTH,
  DASHBOARD_UUID_DASH,
} from '#api/constants/dashboard'
import { DASHBOARD_FREE_PLAN } from '#api/constants/dashboard-defaults'
import { DASHBOARD_SERVER_SENDINGS } from '#api/constants/dashboard-host'
import { dashboardSelfHostedPlan } from '#api/constants/dashboard-plans'
import { DASHBOARD_SEAL_MIN_SECRET } from '#api/constants/dashboard-platform'
import {
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_PLATFORM_TENANCIES,
  DASHBOARD_SIGN_UPS,
} from '#api/constants/dashboard-sets'
import {
  DASHBOARD_SOURCE_TIMEOUT_MS,
  DASHBOARD_SOURCE_UNREACHABLE_STATUS,
  DASHBOARD_SOURCE_WAIT_HEADERS,
} from '#api/constants/dashboard-sources'
import { DASHBOARD_WEBHOOK_TIMEOUT_MS } from '#api/constants/dashboard-webhooks'
import { dashboardAmazonSes } from '#api/lib/dashboard/amazon-ses'
import { amazonSesKeyChecked } from '#api/lib/dashboard/amazon-ses-key-check'
import { amazonSesPortsOf } from '#api/lib/dashboard/amazon-ses-ports'
import { askModel } from '#api/lib/dashboard/ask-model'
import { stripeBilling } from '#api/lib/dashboard/billing-stripe'
import { cloudflareTokenProblem, dashboardCloudflareEmail } from '#api/lib/dashboard/cloudflare-email'
import { cloudflareEmailPortsOf } from '#api/lib/dashboard/cloudflare-email-ports'
import { dashboardDnsLookup } from '#api/lib/dashboard/dns'
import { serverOwnersDns } from '#api/lib/dashboard/dns-sharing'
import { fileDownload } from '#api/lib/dashboard/file-download'
import { dashboardFilesFor } from '#api/lib/dashboard/files'
import { dashboardHostOf } from '#api/lib/dashboard/host'
import { imageDownload } from '#api/lib/dashboard/image-download'
import { dashboardOpenEmail, openEmailKeyProblem } from '#api/lib/dashboard/open-email'
import { openEmailPortsOf } from '#api/lib/dashboard/open-email-ports'
import { outboundFetch, plainFetch } from '#api/lib/dashboard/outbound'
import { siteDocs } from '#api/lib/dashboard/ask-docs'
import { ownStatistics } from '#api/lib/dashboard/own-statistics'
import { dashboardPlatform, platformKeyRefused } from '#api/lib/dashboard/platform'
import { platformDns } from '#api/lib/dashboard/platform-dns'
import { oneWorkspaceDomains } from '#api/lib/dashboard/domain-sharing'
import { platformDomains } from '#api/lib/dashboard/platform-domains'
import { platformMail } from '#api/lib/dashboard/platform-mail'
import {
  platformDeliver,
  platformDeliverMany,
  platformScheduling,
} from '#api/lib/dashboard/platform-send'
import { keptSystemMail } from '#api/lib/dashboard/system-mail-log'
import { platformStatistics } from '#api/lib/dashboard/platform-statistics'
import { platformSuppressions } from '#api/lib/dashboard/platform-suppressions'
import { publicAddressOf } from '#api/lib/dashboard/public-address'
import { sealed, signedWith, unsealed } from '#api/lib/dashboard/seal'
import { turnstileBotCheck } from '#api/lib/dashboard/bot-check'
import { ip2geoLocator } from '#api/lib/dashboard/visit-place'
import { keyRequestsPort } from '#api/lib/dashboard/key-requests'
import { cloudSmtpOf } from '#api/lib/dashboard/cloud-smtp'
import type {
  DashboardEnv,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardAmazonSes } from '#api/types/interfaces/amazon-ses'
import type { DashboardCloudflareEmail } from '#api/types/interfaces/cloudflare-email'
import type { DashboardDnsPort } from '#api/types/interfaces/dashboard-dns'
import type { DashboardVaultPort } from '#api/types/interfaces/dashboard-imports'
import type {
  DashboardPlatform,
  DashboardPlatformPorts,
} from '#api/types/interfaces/dashboard-platform'
import type { DashboardStatisticsPort } from '#api/types/interfaces/dashboard-statistics'
import type { DashboardOpenEmail } from '#api/types/interfaces/open-email'
import type { DashboardImageFetch } from '#api/types/types/dashboard-images'
import type { DashboardIdPrefix, DashboardSignUp } from '#api/types/types/dashboard-sets'

const randomHex = (length: number): string => {
  let hex = ''
  while (hex.length < length) hex += crypto.randomUUID().replace(DASHBOARD_UUID_DASH, '')
  return hex.slice(0, length)
}

const slept = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

export const dashboardKeyedId = async (prefix: DashboardIdPrefix, key: string): Promise<string> =>
  `${prefix}_${(await dashboardHash(key)).slice(0, DASHBOARD_ID_LENGTH)}`

export const dashboardHash = async (value: string): Promise<string> => {
  const digest = await crypto.subtle.digest(DASHBOARD_HASH, new TextEncoder().encode(value))
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(DASHBOARD_HEX_RADIX).padStart(DASHBOARD_HEX_PAD, '0'))
    .join('')
}

const waitSecondsOf = (headers: Headers): number | null => {
  for (const name of DASHBOARD_SOURCE_WAIT_HEADERS) {
    const seconds = Number(headers.get(name) ?? Number.NaN)
    if (Number.isFinite(seconds) && seconds >= 0) return seconds
  }
  return null
}

export const dashboardIsSelfHosted = (env: DashboardEnv): boolean =>
  env.SELF_HOSTED === DASHBOARD_AUTH_ON

export const dashboardSignUpsOf = (env: DashboardEnv): DashboardSignUp => {
  if (env.AUTH_SIGN_UPS === DASHBOARD_SIGN_UPS.OPEN) return DASHBOARD_SIGN_UPS.OPEN
  if (env.AUTH_SIGN_UPS === DASHBOARD_SIGN_UPS.CLOSED) return DASHBOARD_SIGN_UPS.CLOSED
  return dashboardIsSelfHosted(env) ? DASHBOARD_SIGN_UPS.CLOSED : DASHBOARD_SIGN_UPS.OPEN
}

export const dashboardPorts = (send: DashboardImageFetch = plainFetch): DashboardPorts => ({
  firstPlan: DASHBOARD_FREE_PLAN,
  selfHosted: false,
  passwords: false,
  signUps: DASHBOARD_SIGN_UPS.OPEN,
  now: () => Date.now(),
  id: (prefix: DashboardIdPrefix) => `${prefix}_${randomHex(DASHBOARD_ID_LENGTH)}`,
  idFor: dashboardKeyedId,
  secret: (prefix: string) => `${prefix}${randomHex(DASHBOARD_SECRET_LENGTH)}`,
  hash: dashboardHash,
  lookup: dashboardDnsLookup,
  link: null,
  deliver: null,
  scheduling: null,
  suppressions: null,
  statistics: null,
  deliverMany: null,
  mail: null,
  support: null,
  forwardingDomain: null,
  domains: null,
  dns: null,
  domainRegions: true,
  addresses: null,
  bulkRefusal: null,
  messageIdOf: null,
  headersTaken: null,
  untracked: null,
  tracksHere: false,
  writesText: true,
  sendsOnly: null,
  release: null,
  room: null,
  heldSchedule: false,
  apiUrl: null,
  appUrl: null,
  siteUrl: null,
  billing: null,
  model: null,
  docs: null,
  sign: () => Promise.resolve(''),
  queuesWebhooks: false,
  post: async (url, body, headers) => {
    const answer = await send(url, {
      method: DASHBOARD_HTTP_METHODS.POST,
      headers,
      body,
      redirect: 'manual',
      signal: AbortSignal.timeout(DASHBOARD_WEBHOOK_TIMEOUT_MS),
    })
    await answer.body?.cancel().catch(() => undefined)
    return { status: answer.status }
  },
  read: async (url, headers) => {
    try {
      const answer = await fetch(url, {
        headers,
        redirect: 'manual',
        signal: AbortSignal.timeout(DASHBOARD_SOURCE_TIMEOUT_MS),
      })
      return {
        status: answer.status,
        body: await answer.text(),
        waitSeconds: waitSecondsOf(answer.headers),
      }
    } catch {
      return { status: DASHBOARD_SOURCE_UNREACHABLE_STATUS, body: '', waitSeconds: null }
    }
  },
  download: imageDownload(send),
  downloadFile: fileDownload(send),
  files: null,
  sleep: slept,
  vault: null,
  botCheck: null,
  locator: null,
  keyRequests: null,
  cloudSmtp: null,
  platformKeyRefused: null,
  openEmailKeyProblem: null,
  cloudflareTokenProblem: null,
  amazonSesKeyChecked: null,
})

export const vaultOf = (secret: string): DashboardVaultPort | null =>
  secret.length < DASHBOARD_SEAL_MIN_SECRET
    ? null
    : {
        seal: (plain) => sealed(secret, plain),
        open: (value) => unsealed(secret, value),
      }

const platforms = new WeakMap<DashboardStore, DashboardPlatform | null>()

export const dashboardPlatformFor = (
  env: DashboardEnv,
  store: DashboardStore,
): DashboardPlatform | null => {
  if (!platforms.has(store)) platforms.set(store, dashboardPlatform(env, store, { now: Date.now }))
  return platforms.get(store) ?? null
}

const openEmails = new WeakMap<DashboardStore, DashboardOpenEmail | null>()

export const dashboardOpenEmailFor = (
  env: DashboardEnv,
  store: DashboardStore,
): DashboardOpenEmail | null => {
  if (!openEmails.has(store)) {
    openEmails.set(
      store,
      dashboardOpenEmail(env, store, {
        now: Date.now,
        secret: (prefix) => `${prefix}${randomHex(DASHBOARD_SECRET_LENGTH)}`,
        hash: dashboardHash,
        lookup: dashboardDnsLookup,
        wait: slept,
      }),
    )
  }
  return openEmails.get(store) ?? null
}

const cloudflares = new WeakMap<DashboardStore, DashboardCloudflareEmail | null>()

export const dashboardCloudflareEmailFor = (
  env: DashboardEnv,
  store: DashboardStore,
): DashboardCloudflareEmail | null => {
  if (!cloudflares.has(store)) {
    cloudflares.set(
      store,
      dashboardCloudflareEmail(env, store, {
        now: Date.now,
        hash: dashboardHash,
        lookup: dashboardDnsLookup,
        wait: slept,
      }),
    )
  }
  return cloudflares.get(store) ?? null
}

const amazonSeses = new WeakMap<DashboardStore, DashboardAmazonSes | null>()

export const dashboardAmazonSesFor = (
  env: DashboardEnv,
  store: DashboardStore,
): DashboardAmazonSes | null => {
  if (!amazonSeses.has(store)) {
    amazonSeses.set(
      store,
      dashboardAmazonSes(env, store, {
        now: Date.now,
        hash: dashboardHash,
        lookup: dashboardDnsLookup,
        wait: slept,
      }),
    )
  }
  return amazonSeses.get(store) ?? null
}

const otherPortsOf = (env: DashboardEnv, store?: DashboardStore): DashboardPlatformPorts => {
  const openEmail = store ? dashboardOpenEmailFor(env, store) : null
  if (openEmail) {
    return openEmailPortsOf(openEmail, env, store, store && fileDownload(outboundFetch(store)))
  }
  const cloudflare = store ? dashboardCloudflareEmailFor(env, store) : null
  if (cloudflare && store) {
    return cloudflareEmailPortsOf(cloudflare, env, store, fileDownload(outboundFetch(store)))
  }
  const amazonSes = store ? dashboardAmazonSesFor(env, store) : null
  if (amazonSes && store) {
    return amazonSesPortsOf(amazonSes, env, store, fileDownload(outboundFetch(store)))
  }
  return {
    link: null,
    deliver: null,
    scheduling: null,
    suppressions: null,
    statistics: null,
    deliverMany: null,
    mail: null,
    domains: null,
    dns: null,
    domainRegions: true,
    addresses: null,
    bulkRefusal: null,
    messageIdOf: null,
    headersTaken: null,
    untracked: null,
    tracksHere: false,
    writesText: true,
    sendsOnly: null,
    release: null,
    room: null,
    heldSchedule: false,
  }
}

const statisticsOf = (
  platform: DashboardPlatform,
  env: DashboardEnv,
  store?: DashboardStore,
): DashboardStatisticsPort | null => {
  const isShared = env.PLATFORM_TENANCY === DASHBOARD_PLATFORM_TENANCIES.SHARED
  if (!store) return isShared ? null : platformStatistics(platform)
  const isEngine = dashboardHostOf(store).running === DASHBOARD_SERVER_SENDINGS.ENGINE
  return isShared || isEngine
    ? ownStatistics(store, platformSuppressions(platform), { now: Date.now, wait: slept })
    : platformStatistics(platform)
}

const dnsOf = (
  platform: DashboardPlatform,
  env: DashboardEnv,
  store?: DashboardStore,
): DashboardDnsPort | null => {
  if (env.PLATFORM_TENANCY !== DASHBOARD_PLATFORM_TENANCIES.SHARED) return platformDns(platform)
  return store && dashboardIsSelfHosted(env) ? serverOwnersDns(store, platformDns(platform)) : null
}

export const platformPortsOf = (
  platform: DashboardPlatform | null,
  env: DashboardEnv,
  store?: DashboardStore,
): DashboardPlatformPorts =>
  platform
    ? {
        link: (workspaceId) => platform.linkOf(workspaceId),
        deliver: platformDeliver(platform),
        scheduling: platformScheduling(platform),
        suppressions: platformSuppressions(platform),
        statistics: statisticsOf(platform, env, store),
        deliverMany: platformDeliverMany(platform),
        mail: env.MAIL_FROM ? platformMail(platform, env, store) : null,
        domains:
          store && env.PLATFORM_TENANCY === DASHBOARD_PLATFORM_TENANCIES.SHARED
            ? oneWorkspaceDomains(store, platformDomains(platform))
            : platformDomains(platform),
        dns: dnsOf(platform, env, store),
        domainRegions: true,
        addresses: null,
        bulkRefusal: null,
        messageIdOf: null,
        headersTaken: null,
        untracked: null,
        tracksHere: false,
        writesText: true,
        sendsOnly: null,
        release: (workspaceId) => platform.release(workspaceId),
        room: null,
        heldSchedule: false,
      }
    : otherPortsOf(env, store)

const withKeptMail = (
  ports: DashboardPlatformPorts,
  env: DashboardEnv,
  store: DashboardStore,
): DashboardPlatformPorts =>
  ports.mail ? { ...ports, mail: keptSystemMail(ports.mail, store, env, dashboardPorts()) } : ports

const ownOriginOf = (env: DashboardEnv): string | null =>
  publicAddressOf(env.API_URL ?? '')?.origin ?? null

export const dashboardPortsFor = (env: DashboardEnv, store: DashboardStore): DashboardPorts => ({
  ...dashboardPorts(outboundFetch(store)),
  downloadFile: fileDownload(outboundFetch(store, ownOriginOf(env))),
  firstPlan: dashboardIsSelfHosted(env)
    ? dashboardSelfHostedPlan(env.PLAN_LIMITS)
    : DASHBOARD_FREE_PLAN,
  selfHosted: dashboardIsSelfHosted(env),
  passwords: env.AUTH_PASSWORDS === DASHBOARD_AUTH_ON,
  signUps: dashboardSignUpsOf(env),
  ...withKeptMail(platformPortsOf(dashboardPlatformFor(env, store), env, store), env, store),
  support: env.SUPPORT_EMAIL?.trim() || null,
  forwardingDomain: env.FORWARDING_DOMAIN?.trim().toLowerCase() || null,
  apiUrl: env.API_URL ? env.API_URL.replace(TRAILING_SLASHES, '') : null,
  appUrl: env.APP_URL ? env.APP_URL.replace(TRAILING_SLASHES, '') : null,
  siteUrl:
    (env.SITE_URL || (dashboardIsSelfHosted(env) ? PRODUCT_SITE_URL : env.APP_URL))?.replace(
      TRAILING_SLASHES,
      '',
    ) || null,
  billing: stripeBilling(env),
  model: askModel(env),
  docs: siteDocs(plainFetch),
  files: dashboardFilesFor(env),
  sign: (value) => signedWith(env.AUTH_SECRET ?? '', value),
  vault: vaultOf(env.AUTH_SECRET ?? ''),
  botCheck: turnstileBotCheck(env),
  locator: ip2geoLocator(env),
  keyRequests: keyRequestsPort(env),
  cloudSmtp: cloudSmtpOf(env),
  platformKeyRefused: (key, baseUrl) => platformKeyRefused(key, baseUrl),
  openEmailKeyProblem: (key, baseUrl) => openEmailKeyProblem(key, baseUrl),
  cloudflareTokenProblem: (token, baseUrl, accounts) =>
    cloudflareTokenProblem(token, baseUrl, { accounts }),
  amazonSesKeyChecked: (key, baseUrl) =>
    amazonSesKeyChecked(key, baseUrl, { now: Date.now, wait: slept }),
})
