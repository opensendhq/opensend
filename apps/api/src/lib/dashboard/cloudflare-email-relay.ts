import {
  CLOUDFLARE_EMAIL_CODE_JOIN,
  CLOUDFLARE_EMAIL_CODES,
  CLOUDFLARE_EMAIL_EVENT_STEM,
  CLOUDFLARE_EMAIL_EVENTS,
  CLOUDFLARE_EMAIL_KEY_JOIN,
  CLOUDFLARE_EMAIL_METHODS,
  CLOUDFLARE_EMAIL_MISSING_STATUS,
  CLOUDFLARE_EMAIL_ROUTING_PAGE,
  CLOUDFLARE_EMAIL_ROUTING_PAGES_MAX,
  CLOUDFLARE_EMAIL_TAKEN_STATUS,
  CLOUDFLARE_RELAY_CONSUMER,
  CLOUDFLARE_RELAY_NAME_LENGTH,
  CLOUDFLARE_RELAY_QUEUE_SOURCE,
  CLOUDFLARE_RELAY_QUEUE_TARGET,
} from '#api/constants/cloudflare-email'
import { CLOUDFLARE_EMAIL_PERMISSIONS, CLOUDFLARE_RELAY_NAME } from '#api/constants/cloudflare-names'
import {
  CLOUDFLARE_RELAY_DATE,
  CLOUDFLARE_RELAY_METADATA,
  CLOUDFLARE_RELAY_MODULE,
  CLOUDFLARE_RELAY_MODULE_TYPE,
  CLOUDFLARE_RELAY_SCRIPT,
  CLOUDFLARE_RELAY_SECRET_BINDING,
  CLOUDFLARE_RELAY_SECRET_KIND,
  CLOUDFLARE_RELAY_TEXT_KIND,
  CLOUDFLARE_RELAY_URL_BINDING,
  CLOUDFLARE_RELAY_VERSION_BINDING,
  CLOUDFLARE_RELAY_VERSION_LENGTH,
} from '#api/constants/cloudflare-relay'
import { fillPath } from '#api/constants/paths'
import { valuesOf } from '#api/constants/sets'
import { CLOUDFLARE_API_PATHS } from '#api/constants/vendor-paths'
import {
  cloudflareEmailFailureOf,
  cloudflareEmailRefusal,
} from '#api/lib/dashboard/cloudflare-email-client'
import {
  cloudflareQueue,
  cloudflareSubscription,
  cloudflareWorkerSettings,
} from '#api/lib/dashboard/cloudflare-email-shapes'
import type {
  CloudflareEmailPlace,
  CloudflareRelay,
  DashboardCloudflareEmail,
} from '#api/types/interfaces/cloudflare-email'
import type { z } from 'zod'

const { WORKERS } = CLOUDFLARE_EMAIL_PERMISSIONS

export const cloudflareGone = async (work: () => Promise<unknown>): Promise<void> => {
  try {
    await work()
  } catch (error) {
    if (cloudflareEmailFailureOf(error).status !== CLOUDFLARE_EMAIL_MISSING_STATUS) throw error
  }
}

const listOf = (given: unknown): unknown[] => (Array.isArray(given) ? given : [])

const addressOf = (link: DashboardCloudflareEmail): string => {
  if (!link.address) throw cloudflareEmailRefusal(CLOUDFLARE_EMAIL_CODES.NOT_PUBLIC)
  return link.address
}

export const cloudflareRelayNameOf = async (link: DashboardCloudflareEmail): Promise<string> => {
  const named = await link.tools.hash(await link.relaySecret())
  return `${CLOUDFLARE_RELAY_NAME}${named.slice(0, CLOUDFLARE_RELAY_NAME_LENGTH)}`
}

const queueNamed = async (
  link: DashboardCloudflareEmail,
  accountId: string,
  name: string,
): Promise<z.output<typeof cloudflareQueue> | null> => {
  const answer = await link.ask({
    method: CLOUDFLARE_EMAIL_METHODS.GET,
    path: fillPath(CLOUDFLARE_API_PATHS.QUEUES, { accountId }),
    query: { name, page: '1' },
    needs: WORKERS,
  })
  for (const given of listOf(answer.result)) {
    const queue = cloudflareQueue.safeParse(given)
    if (queue.success && queue.data.queue_name === name) return queue.data
  }
  return null
}

const queueKept = async (
  link: DashboardCloudflareEmail,
  accountId: string,
  name: string,
): Promise<z.output<typeof cloudflareQueue>> => {
  const found = await queueNamed(link, accountId, name)
  if (found) return found
  try {
    const answer = await link.ask({
      method: CLOUDFLARE_EMAIL_METHODS.POST,
      path: fillPath(CLOUDFLARE_API_PATHS.QUEUES, { accountId }),
      body: { queue_name: name },
      needs: WORKERS,
    })
    return cloudflareQueue.parse(answer.result)
  } catch (error) {
    const made = await queueNamed(link, accountId, name)
    if (!made) throw error
    return made
  }
}

const versionHeld = async (
  link: DashboardCloudflareEmail,
  accountId: string,
  scriptName: string,
): Promise<string | null> => {
  try {
    const answer = await link.ask({
      method: CLOUDFLARE_EMAIL_METHODS.GET,
      path: fillPath(CLOUDFLARE_API_PATHS.WORKER_SETTINGS, { accountId, scriptName }),
      needs: WORKERS,
    })
    const { bindings } = cloudflareWorkerSettings.parse(answer.result)
    return bindings.find(({ name }) => name === CLOUDFLARE_RELAY_VERSION_BINDING)?.text ?? null
  } catch (error) {
    if (cloudflareEmailFailureOf(error).status === CLOUDFLARE_EMAIL_MISSING_STATUS) return null
    throw error
  }
}

const scriptKept = async (
  link: DashboardCloudflareEmail,
  accountId: string,
  scriptName: string,
): Promise<void> => {
  const url = addressOf(link)
  const secret = await link.relaySecret()
  const whole = await link.tools.hash(
    [CLOUDFLARE_RELAY_SCRIPT, CLOUDFLARE_RELAY_DATE, url, secret].join(CLOUDFLARE_EMAIL_KEY_JOIN),
  )
  const version = whole.slice(0, CLOUDFLARE_RELAY_VERSION_LENGTH)
  if ((await versionHeld(link, accountId, scriptName)) === version) return
  const form = new FormData()
  form.set(
    CLOUDFLARE_RELAY_METADATA,
    JSON.stringify({
      main_module: CLOUDFLARE_RELAY_MODULE,
      compatibility_date: CLOUDFLARE_RELAY_DATE,
      bindings: [
        { type: CLOUDFLARE_RELAY_TEXT_KIND, name: CLOUDFLARE_RELAY_URL_BINDING, text: url },
        { type: CLOUDFLARE_RELAY_TEXT_KIND, name: CLOUDFLARE_RELAY_VERSION_BINDING, text: version },
        { type: CLOUDFLARE_RELAY_SECRET_KIND, name: CLOUDFLARE_RELAY_SECRET_BINDING, text: secret },
      ],
    }),
  )
  form.set(
    CLOUDFLARE_RELAY_MODULE,
    new File([CLOUDFLARE_RELAY_SCRIPT], CLOUDFLARE_RELAY_MODULE, {
      type: CLOUDFLARE_RELAY_MODULE_TYPE,
    }),
  )
  await link.ask({
    method: CLOUDFLARE_EMAIL_METHODS.PUT,
    path: fillPath(CLOUDFLARE_API_PATHS.WORKER, { accountId, scriptName }),
    form,
    needs: WORKERS,
  })
}

const isReadBy = (
  { consumers }: z.output<typeof cloudflareQueue>,
  scriptName: string,
): boolean =>
  consumers.some(
    (consumer) => consumer.script === scriptName || consumer.script_name === scriptName,
  )

const consumerKept = async (
  link: DashboardCloudflareEmail,
  accountId: string,
  queue: z.output<typeof cloudflareQueue>,
  scriptName: string,
): Promise<void> => {
  if (isReadBy(queue, scriptName)) return
  try {
    await link.ask({
      method: CLOUDFLARE_EMAIL_METHODS.POST,
      path: fillPath(CLOUDFLARE_API_PATHS.QUEUE_CONSUMERS, { accountId, queueId: queue.queue_id }),
      body: { type: 'worker', script_name: scriptName, settings: CLOUDFLARE_RELAY_CONSUMER },
      needs: WORKERS,
    })
  } catch (error) {
    const now = await queueNamed(link, accountId, queue.queue_name)
    if (!now || !isReadBy(now, scriptName)) throw error
  }
}

export const cloudflareRelayFresh = (
  link: DashboardCloudflareEmail,
  accountId: string,
): Promise<void> =>
  link.relayTurn(accountId, async () =>
    scriptKept(link, accountId, await cloudflareRelayNameOf(link)),
  )

const relayKept = async (
  link: DashboardCloudflareEmail,
  accountId: string,
): Promise<CloudflareRelay> => {
  addressOf(link)
  const known = link.relayOf(accountId)
  if (known) return known
  const script = await cloudflareRelayNameOf(link)
  const [queue] = await Promise.all([
    queueKept(link, accountId, script),
    scriptKept(link, accountId, script),
  ])
  await consumerKept(link, accountId, queue, script)
  const relay = { script, queueId: queue.queue_id }
  link.relayNoted(accountId, relay)
  link.relayDue(accountId)
  return relay
}

export const cloudflareRelayKept = (
  link: DashboardCloudflareEmail,
  accountId: string,
): Promise<CloudflareRelay> => link.relayTurn(accountId, () => relayKept(link, accountId))

const subscriptionsOf = async (
  link: DashboardCloudflareEmail,
  accountId: string,
  queueId: string | null,
): Promise<z.output<typeof cloudflareSubscription>[]> => {
  const found: z.output<typeof cloudflareSubscription>[] = []
  for (let page = 1; page <= CLOUDFLARE_EMAIL_ROUTING_PAGES_MAX; page += 1) {
    const answer = await link.ask({
      method: CLOUDFLARE_EMAIL_METHODS.GET,
      path: fillPath(CLOUDFLARE_API_PATHS.SUBSCRIPTIONS, { accountId }),
      query: {
        ...(queueId ? { queue_id: queueId } : {}),
        page: String(page),
        per_page: CLOUDFLARE_EMAIL_ROUTING_PAGE,
      },
      needs: WORKERS,
    })
    const given = listOf(answer.result)
    found.push(
      ...given.flatMap((entry) => {
        const read = cloudflareSubscription.safeParse(entry)
        return read.success ? [read.data] : []
      }),
    )
    if (given.length < Number(CLOUDFLARE_EMAIL_ROUTING_PAGE)) break
  }
  return found
}

const isAbout = (
  subscription: z.output<typeof cloudflareSubscription>,
  { zoneId }: CloudflareEmailPlace,
  domain: string,
): boolean =>
  subscription.source.zone_id === zoneId && subscription.source.domain.toLowerCase() === domain

const subscriptionNameOf = (script: string, domain: string): string => `${script}-${domain}`

const isNamedFor = (
  { name }: z.output<typeof cloudflareSubscription>,
  script: string,
): boolean => name.startsWith(subscriptionNameOf(script, ''))

const subscriptionGone = (
  link: DashboardCloudflareEmail,
  accountId: string,
  { id: subscriptionId }: z.output<typeof cloudflareSubscription>,
): Promise<void> =>
  cloudflareGone(() =>
    link.ask({
      method: CLOUDFLARE_EMAIL_METHODS.DELETE,
      path: fillPath(CLOUDFLARE_API_PATHS.SUBSCRIPTION, { accountId, subscriptionId }),
      needs: WORKERS,
    }),
  )

const subscribed = (
  link: DashboardCloudflareEmail,
  { accountId, zoneId }: CloudflareEmailPlace,
  domain: string,
  { queueId, script }: CloudflareRelay,
): Promise<unknown> =>
  link.ask({
    method: CLOUDFLARE_EMAIL_METHODS.POST,
    path: fillPath(CLOUDFLARE_API_PATHS.SUBSCRIPTIONS, { accountId }),
    body: {
      name: subscriptionNameOf(script, domain),
      enabled: true,
      source: { type: CLOUDFLARE_RELAY_QUEUE_SOURCE, zone_id: zoneId, domain },
      destination: { type: CLOUDFLARE_RELAY_QUEUE_TARGET, queue_id: queueId },
      events: valuesOf(CLOUDFLARE_EMAIL_EVENTS).map((event) =>
        event.slice(CLOUDFLARE_EMAIL_EVENT_STEM.length),
      ),
    },
    needs: WORKERS,
  })

const eventsKept = async (
  link: DashboardCloudflareEmail,
  place: CloudflareEmailPlace,
  domain: string,
): Promise<void> => {
  const { accountId } = place
  const relay = await relayKept(link, accountId)
  const about = async (queueId: string | null) =>
    (await subscriptionsOf(link, accountId, queueId)).find((subscription) =>
      isAbout(subscription, place, domain),
    )
  const held = await about(relay.queueId)
  if (held?.enabled) return
  if (held) {
    await link.ask({
      method: CLOUDFLARE_EMAIL_METHODS.PATCH,
      path: fillPath(CLOUDFLARE_API_PATHS.SUBSCRIPTION, { accountId, subscriptionId: held.id }),
      body: { enabled: true },
      needs: WORKERS,
    })
    return
  }
  try {
    await subscribed(link, place, domain, relay)
  } catch (error) {
    if (cloudflareEmailFailureOf(error).status !== CLOUDFLARE_EMAIL_TAKEN_STATUS) throw error
    const other = await about(null)
    if (!other) throw error
    if (!isNamedFor(other, relay.script)) {
      throw cloudflareEmailRefusal(
        [CLOUDFLARE_EMAIL_CODES.EVENTS_TAKEN, other.name || other.id].join(
          CLOUDFLARE_EMAIL_CODE_JOIN,
        ),
      )
    }
    await subscriptionGone(link, accountId, other)
    await subscribed(link, place, domain, relay)
  }
}

export const cloudflareEventsKept = (
  link: DashboardCloudflareEmail,
  place: CloudflareEmailPlace,
  domain: string,
): Promise<void> => link.relayTurn(place.accountId, () => eventsKept(link, place, domain))

const eventsGone = async (
  link: DashboardCloudflareEmail,
  place: CloudflareEmailPlace,
  domain: string,
): Promise<void> => {
  const { accountId } = place
  const script = await cloudflareRelayNameOf(link)
  const queue = await queueNamed(link, accountId, script)
  const held = await subscriptionsOf(link, accountId, queue?.queue_id ?? null)
  const ours = held.filter(
    (subscription) =>
      isAbout(subscription, place, domain) && (queue !== null || isNamedFor(subscription, script)),
  )
  for (const subscription of ours) await subscriptionGone(link, accountId, subscription)
}

const relayGone = async (
  link: DashboardCloudflareEmail,
  accountId: string,
): Promise<void> => {
  const scriptName = await cloudflareRelayNameOf(link)
  const queue = await queueNamed(link, accountId, scriptName)
  link.relayNoted(accountId, null)
  for (const { consumer_id: consumerId } of queue?.consumers ?? []) {
    await cloudflareGone(() =>
      link.ask({
        method: CLOUDFLARE_EMAIL_METHODS.DELETE,
        path: fillPath(CLOUDFLARE_API_PATHS.QUEUE_CONSUMER, {
          accountId,
          queueId: queue?.queue_id ?? '',
          consumerId,
        }),
        needs: WORKERS,
      }),
    )
  }
  await cloudflareGone(() =>
    link.ask({
      method: CLOUDFLARE_EMAIL_METHODS.DELETE,
      path: fillPath(CLOUDFLARE_API_PATHS.WORKER, { accountId, scriptName }),
      needs: WORKERS,
    }),
  )
  if (!queue) return
  await cloudflareGone(() =>
    link.ask({
      method: CLOUDFLARE_EMAIL_METHODS.DELETE,
      path: fillPath(CLOUDFLARE_API_PATHS.QUEUE, { accountId, queueId: queue.queue_id }),
      needs: WORKERS,
    }),
  )
}

export const cloudflarePlumbingGone = (
  link: DashboardCloudflareEmail,
  place: CloudflareEmailPlace,
  domain: string,
  isStillUsed: () => Promise<boolean>,
): Promise<void> =>
  link.relayTurn(place.accountId, async () => {
    await eventsGone(link, place, domain)
    if (!(await isStillUsed())) await relayGone(link, place.accountId)
  })
