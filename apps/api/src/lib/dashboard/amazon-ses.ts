import {
  AMAZON_SES_LINK_MARK,
  AMAZON_SES_LINK_STEM,
  AMAZON_SES_LOG_SCOPE,
  AMAZON_SES_MAIL_LANES,
  AMAZON_SES_MAIL_WAITING,
  AMAZON_SES_NAME_LENGTH,
  AMAZON_SES_NAME_PURPOSE,
  AMAZON_SES_PLACE_JOIN,
  AMAZON_SES_REPAIR_MS,
  AMAZON_SES_SENDER_JOIN,
} from '#api/constants/amazon-ses'
import { AMAZON_SES_STEM, amazonSesRegionOf } from '#api/constants/amazon-ses-names'
import { DASHBOARD_AUTH_ON, DASHBOARD_DOMAIN_NAME_FIELD } from '#api/constants/dashboard'
import {
  DASHBOARD_PLATFORM_LINK_ID,
  DASHBOARD_PLATFORM_NO_SECRET,
  DASHBOARD_SEAL_MIN_SECRET,
} from '#api/constants/dashboard-platform'
import { DASHBOARD_COLLECTIONS, DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import {
  amazonSesLinkFailureOf,
  amazonSesReasonOf,
  amazonSesRefused,
} from '#api/lib/dashboard/amazon-ses-failures'
import { amazonSesKeyIn } from '#api/lib/dashboard/amazon-ses-key'
import { amazonSesPace } from '#api/lib/dashboard/amazon-ses-pace'
import { amazonSesPlaceOf } from '#api/lib/dashboard/amazon-ses-place'
import { amazonSesReceivingKept } from '#api/lib/dashboard/amazon-ses-receiving'
import {
  amazonSesPrepared,
  amazonSesReleased,
  amazonSesSharedKept,
} from '#api/lib/dashboard/amazon-ses-setup'
import { askedOnce } from '#api/lib/dashboard/ask-once'
import { awsClient } from '#api/lib/dashboard/aws-client'
import { isLately } from '#api/lib/dashboard/lately'
import { signedWith } from '#api/lib/dashboard/seal'
import { serviceLinks } from '#api/lib/dashboard/service-link'
import { serviceSends } from '#api/lib/dashboard/service-sends'
import { turnstile } from '#api/lib/dashboard/turnstile'
import { createLog } from '#api/lib/log'
import type {
  AmazonSesPlace,
  AmazonSesReceiving,
  AmazonSesShared,
  DashboardAmazonSes,
  DashboardAmazonSesOptions,
  DashboardAmazonSesTools,
} from '#api/types/interfaces/amazon-ses'
import type { DashboardEnv, DashboardStore } from '#api/types/interfaces/dashboard'

const log = createLog(AMAZON_SES_LOG_SCOPE)

const heldOnce = async <Answer>(
  held: Map<string, Promise<Answer>>,
  key: string,
  ask: () => Promise<Answer>,
): Promise<Answer> => {
  const asking = askedOnce(held, key, ask)
  try {
    return await asking
  } catch (error) {
    if (held.get(key) === asking) held.delete(key)
    throw error
  }
}

export const dashboardAmazonSes = (
  env: DashboardEnv,
  store: DashboardStore,
  tools: DashboardAmazonSesTools,
  options?: DashboardAmazonSesOptions,
): DashboardAmazonSes | null => {
  const key = amazonSesKeyIn(env)
  if (!key || env.SELF_HOSTED !== DASHBOARD_AUTH_ON) return null

  const { region, accessKeyId } = key
  const secret = env.AUTH_SECRET ?? ''
  const ask = awsClient({
    key,
    now: tools.now,
    wait: tools.wait,
    baseUrl: env.AWS_SES_API_URL ?? null,
    ...(options?.fetcher ? { fetcher: options.fetcher } : {}),
  })
  const pace = amazonSesPace(ask, tools)
  const shared = new Map<string, Promise<AmazonSesShared>>()
  const receiving = new Map<string, Promise<AmazonSesReceiving>>()
  const repairs = new Map<string, Promise<boolean>>()
  const repairedAt = new Map<string, number>()
  const senders = new Map<string, AmazonSesPlace>()

  const { linkOf, linked, noted, release, renewed } = serviceLinks({
    store,
    now: tools.now,
    mark: [AMAZON_SES_LINK_MARK, region, accessKeyId].join(AMAZON_SES_PLACE_JOIN),
    prepared: async ({ workspaceId }) => {
      if (secret.length < DASHBOARD_SEAL_MIN_SECRET) throw new Error(DASHBOARD_PLATFORM_NO_SECRET)
      return {
        platformWorkspaceId: await amazonSesPrepared(link, workspaceId),
        webhookSecret: null,
      }
    },
    complete: ({ platformWorkspaceId }) => Boolean(platformWorkspaceId),
    failureOf: amazonSesLinkFailureOf,
    reasonOf: amazonSesReasonOf,
    refusedNoted: ({ workspaceId }, refusal) => {
      log.warn('amazon_ses_link_refused', { workspaceId, refusal })
    },
  })

  const setupLost = (): void => {
    shared.clear()
    receiving.clear()
  }

  let setupAt = tools.now()

  const setupAged = (): void => {
    if (!isLately(setupAt, tools.now(), AMAZON_SES_REPAIR_MS)) setupLost()
  }

  const repaired = async (workspaceId: string): Promise<boolean> => {
    const now = tools.now()
    const last = repairedAt.get(workspaceId)
    if (last !== undefined && isLately(last, now, AMAZON_SES_REPAIR_MS)) return false
    repairedAt.set(workspaceId, now)
    log.warn('amazon_ses_repaired', { workspaceId })
    setupLost()
    await renewed(workspaceId)
    return true
  }

  const senderKey = (workspaceId: string, domain: string): string =>
    [workspaceId, domain.toLowerCase()].join(AMAZON_SES_SENDER_JOIN)

  const link: DashboardAmazonSes = {
    ask,
    region,
    receives: amazonSesRegionOf(region)?.receives ?? false,
    tools,
    store,
    stem: async () =>
      `${AMAZON_SES_STEM}${(await signedWith(secret, AMAZON_SES_NAME_PURPOSE)).slice(0, AMAZON_SES_NAME_LENGTH)}`,
    shared: () =>
      heldOnce(shared, region, () => {
        setupAt = tools.now()
        return amazonSesSharedKept(link)
      }),
    receiving: () =>
      heldOnce(receiving, region, async () => amazonSesReceivingKept(link, await link.shared())),
    setupLost,
    setupAged,
    ready: async (workspaceId) => {
      await linked(workspaceId)
    },
    repaired: async (workspaceId) => {
      try {
        return await askedOnce(repairs, workspaceId, () => repaired(workspaceId))
      } finally {
        repairs.delete(workspaceId)
      }
    },
    linkOf,
    noted,
    isLinked: async () => {
      const links = await store.findMany(
        DASHBOARD_COLLECTIONS.PLATFORM_LINKS,
        'id',
        DASHBOARD_PLATFORM_LINK_ID,
      )
      return links.some(({ keyId }) => keyId?.startsWith(AMAZON_SES_LINK_STEM))
    },
    senderOf: async (workspaceId, domain) => {
      const known = senders.get(senderKey(workspaceId, domain))
      if (known) return known
      const [found] = await store.rows(DASHBOARD_COLLECTIONS.DOMAINS, {
        workspaceId,
        filters: { [DASHBOARD_DOMAIN_NAME_FIELD]: domain.toLowerCase() },
        limit: 1,
        offset: 0,
      })
      const place = amazonSesPlaceOf(found?.platformDomainId)
      if (place?.region !== region) return null
      senders.set(senderKey(workspaceId, domain), place)
      return place
    },
    senderNoted: ({ workspaceId, name }, place) => {
      if (place) senders.set(senderKey(workspaceId, name), place)
      else senders.delete(senderKey(workspaceId, name))
    },
    pace,
    sends: serviceSends({ now: tools.now, wait: tools.wait, probe: pace.reaches }),
    listed: new Map(),
    pauses: new Map(),
    looked: new Map(),
    doubted: new Set(),
    flow: {
      lanes: 1,
      queueUrl: '',
      setupFrom: Number.NEGATIVE_INFINITY,
      setupRefused: '',
      deleteRefused: '',
      deleteRefusedAt: Number.NEGATIVE_INFINITY,
      trouble: '',
      looking: null,
      looksAt: 0,
      looksFrom: tools.now(),
    },
    dns: { answeredAt: Number.NEGATIVE_INFINITY },
    mailTurn: turnstile(AMAZON_SES_MAIL_LANES, AMAZON_SES_MAIL_WAITING),
    release: async (workspaceId) => {
      await release(workspaceId)
      try {
        await amazonSesReleased(link, workspaceId)
      } catch (error) {
        throw amazonSesRefused(error, DASHBOARD_REFUSALS.PLATFORM_LINK_REFUSED)
      }
    },
  }
  return link
}
