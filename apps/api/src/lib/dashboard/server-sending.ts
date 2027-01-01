import { AMAZON_SES_NAME } from '#api/constants/amazon-ses-names'
import { APP_NAME } from '#api/constants/app-config'
import { CLOUDFLARE_EMAIL_NAME, CLOUDFLARE_NAME } from '#api/constants/cloudflare-names'
import { OPEN_EMAIL_NAME } from '#api/constants/open-email'
import {
  DASHBOARD_HOST_OBJECTS,
  DASHBOARD_SERVER_KEY_UNFIT,
  DASHBOARD_SERVER_SENDING_PROBLEMS,
  DASHBOARD_SERVER_SENDINGS,
} from '#api/constants/dashboard-host'
import { DASHBOARD_PLATFORM_LINK_ID } from '#api/constants/dashboard-platform'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { amazonSesKeyText } from '#api/lib/dashboard/amazon-ses-key'
import { amazonSesPlaceOf } from '#api/lib/dashboard/amazon-ses-place'
import { cloudflarePlaceOf } from '#api/lib/dashboard/cloudflare-email-place'
import { domainsHeld, domainWayOf } from '#api/lib/dashboard/domains-held'
import { invalidBecause, invalidFor } from '#api/lib/dashboard/errors'
import { dashboardHostOf } from '#api/lib/dashboard/host'
import type {
  DashboardContext,
  DashboardPlatformLinkRow,
  DashboardPorts,
  DashboardServerRow,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardServerKeysKept,
  DashboardServerSendingInput,
  DashboardServerSendingKept,
} from '#api/types/interfaces/dashboard-host'
import type { DashboardServerSending } from '#api/types/types/dashboard-host'
import { z } from 'zod'

const { CLOUDFLARE, ENGINE, OPENEMAIL, PLATFORM, SES } = DASHBOARD_SERVER_SENDINGS

const changed = new WeakSet<DashboardStore>()

export const serverSendingChangeTaken = (store: DashboardStore): boolean => changed.delete(store)

export const noteServerSendingChanged = (store: DashboardStore): void => {
  changed.add(store)
}

export const serverSendingView = z.object({
  object: z.literal(DASHBOARD_HOST_OBJECTS.SERVER_SENDING),
  way: z
    .nativeEnum({ ...DASHBOARD_SERVER_SENDINGS })
    .nullable()
    .describe(
      `What the owner chose in the dashboard: \`platform\` for ${APP_NAME}, \`engine\` for the engine on this server, \`openemail\` for ${OPEN_EMAIL_NAME}, \`cloudflare\` for ${CLOUDFLARE_EMAIL_NAME} or \`ses\` for ${AMAZON_SES_NAME}. \`null\` while nothing was chosen there, and the settings the server started with decide.`,
    ),
  running: z
    .nativeEnum({ ...DASHBOARD_SERVER_SENDINGS })
    .nullable()
    .describe(
      `How the server sends right now, or \`null\` while it cannot send. On our cloud it is \`platform\` while ${APP_NAME} is connected.`,
    ),
  key: z
    .boolean()
    .describe(`Whether an API key of ${APP_NAME} is saved. The key is never returned.`),
  openEmailKey: z
    .boolean()
    .describe(
      `Whether an account API key of ${OPEN_EMAIL_NAME} is saved. The key is never returned.`,
    ),
  cloudflareToken: z
    .boolean()
    .describe(`Whether an API token of ${CLOUDFLARE_NAME} is saved. The token is never returned.`),
  amazonSesKey: z
    .boolean()
    .describe(
      `Whether an access key for ${AMAZON_SES_NAME} is saved. The key is never returned.`,
    ),
  amazonSesRegion: z
    .string()
    .nullable()
    .describe(
      `The AWS Region the server sends from through ${AMAZON_SES_NAME}, or while it sends another way the Region of the access key that is saved. \`null\` when there is neither.`,
    ),
  tracking: z
    .boolean()
    .describe(
      `Whether opens and clicks are counted. ${OPEN_EMAIL_NAME} and ${CLOUDFLARE_EMAIL_NAME} count neither, so the server counts them itself, which takes an address anybody can open over https. It is \`false\` without one, and while the server cannot send.`,
    ),
  engine: z
    .boolean()
    .describe('Whether the engine is installed on this server, so that it can be chosen.'),
  domains: z
    .number()
    .int()
    .nonnegative()
    .nullable()
    .describe(
      'How many domains the workspaces of this server have. A domain is registered with one way of sending, so the way can change only while this is 0. It counts every workspace, so only the owner of the server is told: anybody else, and every caller on our cloud, gets `null`.',
    ),
  smtp: z
    .object({
      host: z
        .string()
        .describe('The name a program connects to for SMTP: the host of the server\'s address.'),
      port: z
        .number()
        .int()
        .nullable()
        .describe('The port that speaks TLS from the first byte, or `null` when it is off.'),
      plainHost: z
        .string()
        .nullable()
        .describe(
          'The address the port without TLS listens on, or `null` when it is off. It takes a sign-in only from this machine and from trusted proxies.',
        ),
      plainPort: z
        .number()
        .int()
        .nullable()
        .describe('The port without TLS, or `null` when it is off.'),
    })
    .nullable()
    .describe(
      'Where the server takes email over SMTP, with an API key as the password, or `null` while SMTP is off. Only a server a team hosts itself has it.',
    ),
})

const linksOf = (store: DashboardStore): Promise<DashboardPlatformLinkRow[]> =>
  store.findMany(DASHBOARD_COLLECTIONS.PLATFORM_LINKS, 'id', DASHBOARD_PLATFORM_LINK_ID)

const domainsOf = async (
  store: DashboardStore,
  links: DashboardPlatformLinkRow[],
): Promise<number> => {
  const pages = await Promise.all(
    links.map((link) =>
      store.list(DASHBOARD_COLLECTIONS.DOMAINS, { workspaceId: link.workspaceId, limit: 1, offset: 0 }),
    ),
  )
  return pages.reduce((count, page) => count + page.total, 0)
}

export const serverSendingViewOf = async (
  context: DashboardContext,
  row: DashboardServerRow,
  owner: boolean,
): Promise<z.input<typeof serverSendingView>> => {
  const { store, ports } = context
  const host = dashboardHostOf(store)
  const cloud = ports.deliver ? PLATFORM : null
  const amazonSesKey = ports.selfHosted && Boolean(row.amazonSesKey)
  const savedRegion = amazonSesKey ? (row.amazonSesRegion ?? null) : null
  return {
    object: DASHBOARD_HOST_OBJECTS.SERVER_SENDING,
    way: ports.selfHosted ? row.sending : null,
    running: ports.selfHosted ? host.running : cloud,
    key: ports.selfHosted && Boolean(row.platformKey),
    openEmailKey: ports.selfHosted && Boolean(row.openEmailKey),
    cloudflareToken: ports.selfHosted && Boolean(row.cloudflareToken),
    amazonSesKey,
    amazonSesRegion: (ports.selfHosted && host.amazonSesRegion) || savedRegion,
    tracking: Boolean(ports.deliver) && ports.untracked === null,
    engine: host.engine,
    domains: ports.selfHosted && owner ? await domainsOf(store, await linksOf(store)) : null,
    smtp: host.smtp ?? (ports.selfHosted ? null : ports.cloudSmtp) ?? null,
  }
}

const released = async (context: DashboardContext, link: DashboardPlatformLinkRow): Promise<void> => {
  await context.ports.release?.(link.workspaceId).catch(() => undefined)
  await context.store.remove(DASHBOARD_COLLECTIONS.PLATFORM_LINKS, link.workspaceId, link.id)
}

const cloudflareAccountsOf = async (store: DashboardStore): Promise<string[]> => {
  const places = (await domainsHeld(store)).flatMap(
    ({ platformDomainId }) => cloudflarePlaceOf(platformDomainId) ?? [],
  )
  return [...new Set(places.map(({ accountId }) => accountId))]
}

const keysChecked = async (
  { store, ports }: DashboardContext,
  way: DashboardServerSending,
  { platformKey, openEmailKey, cloudflareToken, amazonSesKey }: DashboardServerSendingInput,
): Promise<string | null> => {
  const { platformUrl, openEmailUrl, cloudflareUrl, amazonSesUrl } = dashboardHostOf(store)
  if (way === PLATFORM && platformKey !== undefined) {
    const isRefused = await ports.platformKeyRefused?.(platformKey, platformUrl)
    if (isRefused) throw invalidBecause(DASHBOARD_SERVER_SENDING_PROBLEMS.keyRefused)
  }
  if (way === OPENEMAIL && openEmailKey !== undefined) {
    const unfit = await ports.openEmailKeyProblem?.(openEmailKey, openEmailUrl ?? null)
    if (unfit) throw invalidBecause(unfit)
  }
  if (way === CLOUDFLARE && cloudflareToken !== undefined) {
    const lacking = await ports.cloudflareTokenProblem?.(
      cloudflareToken,
      cloudflareUrl ?? null,
      await cloudflareAccountsOf(store),
    )
    if (lacking) throw invalidFor(DASHBOARD_SERVER_KEY_UNFIT, lacking)
  }
  if (way !== SES || amazonSesKey === undefined) return null
  const checked = await ports.amazonSesKeyChecked?.(amazonSesKey, amazonSesUrl ?? null)
  if (checked?.problem) throw invalidFor(DASHBOARD_SERVER_KEY_UNFIT, checked.problem)
  return checked?.accountId ?? null
}

const keysSealed = async (
  { vault }: DashboardPorts,
  { platformKey, openEmailKey, cloudflareToken, amazonSesKey }: DashboardServerSendingInput,
): Promise<DashboardServerKeysKept> => {
  if (!vault) return {}
  const kept: DashboardServerKeysKept = {}
  if (platformKey !== undefined) kept.platformKey = await vault.seal(platformKey)
  if (openEmailKey !== undefined) kept.openEmailKey = await vault.seal(openEmailKey)
  if (cloudflareToken !== undefined) kept.cloudflareToken = await vault.seal(cloudflareToken)
  if (amazonSesKey !== undefined) {
    kept.amazonSesKey = await vault.seal(amazonSesKeyText(amazonSesKey))
    kept.amazonSesRegion = amazonSesKey.region
  }
  return kept
}

const lackedBy = (
  way: DashboardServerSending,
  { platformKey, openEmailKey, cloudflareToken, amazonSesKey }: DashboardServerRow,
): string | null => {
  const { noKey, noOpenEmailKey, noCloudflareToken, noAmazonSesKey } =
    DASHBOARD_SERVER_SENDING_PROBLEMS
  if (way === PLATFORM) return platformKey ? null : noKey
  if (way === OPENEMAIL) return openEmailKey ? null : noOpenEmailKey
  if (way === CLOUDFLARE) return cloudflareToken ? null : noCloudflareToken
  if (way === SES) return amazonSesKey ? null : noAmazonSesKey
  return null
}

const wayOfKey = ({
  openEmailKey,
  cloudflareToken,
  amazonSesKey,
}: DashboardServerSendingInput): DashboardServerSending => {
  if (openEmailKey !== undefined) return OPENEMAIL
  if (cloudflareToken !== undefined) return CLOUDFLARE
  return amazonSesKey === undefined ? PLATFORM : SES
}

const isElsewhere = (
  { platformWorkspaceId }: DashboardPlatformLinkRow,
  region: string,
  accountId: string | null,
): boolean => {
  const place = amazonSesPlaceOf(platformWorkspaceId)
  if (!place) return false
  return place.region !== region || (accountId !== null && place.accountId !== accountId)
}

const fromAnotherWay = async (
  store: DashboardStore,
  way: DashboardServerSending,
): Promise<number> => {
  const wanted = way === ENGINE ? PLATFORM : way
  const ways = (await domainsHeld(store)).map(domainWayOf)
  return ways.filter((held) => held !== null && held !== wanted).length
}

const partedFrom = async (
  context: DashboardContext,
  way: DashboardServerSending,
  region: string | undefined,
  accountId: string | null,
): Promise<void> => {
  const { store } = context
  const { running } = dashboardHostOf(store)
  const { domains: inUse, accountDomains, otherDomains } = DASHBOARD_SERVER_SENDING_PROBLEMS
  const others = running === null ? await fromAnotherWay(store, way) : 0
  if (others > 0) throw invalidFor(DASHBOARD_SERVER_KEY_UNFIT, otherDomains(others))
  const isMoving = running !== null && running !== way
  const links = await linksOf(store)
  const isLeaving =
    way === SES &&
    region !== undefined &&
    links.some((link) => isElsewhere(link, region, accountId))
  if (!isMoving && !isLeaving) return
  const domains = await domainsOf(store, links)
  if (domains > 0) {
    const reason = isMoving ? inUse(domains) : accountDomains(domains)
    throw invalidFor(DASHBOARD_SERVER_KEY_UNFIT, reason)
  }
  for (const link of links) await released(context, link)
}

export const serverSendingAfter = async (
  context: DashboardContext,
  held: DashboardServerRow,
  input: DashboardServerSendingInput,
): Promise<DashboardServerSendingKept | null> => {
  const { sending, platformKey, openEmailKey, cloudflareToken, amazonSesKey } = input
  const keyed = [platformKey, openEmailKey, cloudflareToken, amazonSesKey].some(
    (given) => given !== undefined,
  )
  if (sending === undefined && !keyed) return null
  const { store, ports } = context
  const way = sending ?? held.sending ?? wayOfKey(input)
  if (way === ENGINE && !dashboardHostOf(store).engine) {
    throw invalidBecause(DASHBOARD_SERVER_SENDING_PROBLEMS.noEngine)
  }
  if (keyed && !ports.vault) throw invalidBecause(DASHBOARD_SERVER_SENDING_PROBLEMS.noVault)
  const accountId = await keysChecked(context, way, input)
  const kept = await keysSealed(ports, input)
  const lacked = lackedBy(way, { ...held, ...kept })
  if (lacked) throw invalidBecause(lacked)
  await partedFrom(context, way, amazonSesKey?.region, accountId)
  return { ...kept, sending: way }
}
