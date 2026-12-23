import { APP_NAME } from '#api/constants/app-config'
import { OPEN_EMAIL_NAME } from '#api/constants/open-email'
import {
  DASHBOARD_HOST_OBJECTS,
  DASHBOARD_SERVER_SENDING_PROBLEMS,
  DASHBOARD_SERVER_SENDINGS,
} from '#api/constants/dashboard-host'
import { DASHBOARD_PLATFORM_LINK_ID } from '#api/constants/dashboard-platform'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { invalidBecause } from '#api/lib/dashboard/errors'
import { dashboardHostOf } from '#api/lib/dashboard/host'
import type {
  DashboardContext,
  DashboardPlatformLinkRow,
  DashboardServerRow,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardServerSendingInput,
  DashboardServerSendingKept,
} from '#api/types/interfaces/dashboard-host'
import { z } from 'zod'

const changed = new WeakSet<DashboardStore>()

export const serverSendingChanged = (store: DashboardStore): boolean => changed.has(store)

export const noteServerSendingChanged = (store: DashboardStore): void => {
  changed.add(store)
}

export const serverSendingView = z.object({
  object: z.literal(DASHBOARD_HOST_OBJECTS.SERVER_SENDING),
  way: z
    .nativeEnum({ ...DASHBOARD_SERVER_SENDINGS })
    .nullable()
    .describe(
      `What the owner chose in the dashboard: \`platform\` to send through ${APP_NAME} with a key, \`engine\` to send with the engine on this server, \`openemail\` to send through ${OPEN_EMAIL_NAME} with an account API key. \`null\` while nothing was chosen there, and the settings the server started with decide.`,
    ),
  running: z
    .nativeEnum({ ...DASHBOARD_SERVER_SENDINGS })
    .nullable()
    .describe(
      `How the server sends right now, or \`null\` while it cannot send. On our cloud it is \`platform\` while ${APP_NAME} is connected.`,
    ),
  key: z
    .boolean()
    .describe(
      `Whether an API key of ${APP_NAME} is saved on the server. The key itself is never returned.`,
    ),
  openEmailKey: z
    .boolean()
    .describe(
      `Whether an account API key of ${OPEN_EMAIL_NAME} is saved on the server. The key itself is never returned.`,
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
  const cloud = ports.deliver ? DASHBOARD_SERVER_SENDINGS.PLATFORM : null
  return {
    object: DASHBOARD_HOST_OBJECTS.SERVER_SENDING,
    way: ports.selfHosted ? row.sending : null,
    running: ports.selfHosted ? host.running : cloud,
    key: ports.selfHosted && Boolean(row.platformKey),
    openEmailKey: ports.selfHosted && Boolean(row.openEmailKey),
    engine: host.engine,
    domains: ports.selfHosted && owner ? await domainsOf(store, await linksOf(store)) : null,
    smtp: host.smtp ?? (ports.selfHosted ? null : ports.cloudSmtp) ?? null,
  }
}

const released = async (context: DashboardContext, link: DashboardPlatformLinkRow): Promise<void> => {
  await context.ports.release?.(link.workspaceId).catch(() => undefined)
  await context.store.remove(DASHBOARD_COLLECTIONS.PLATFORM_LINKS, link.workspaceId, link.id)
}

export const serverSendingAfter = async (
  context: DashboardContext,
  held: DashboardServerRow,
  input: DashboardServerSendingInput,
): Promise<DashboardServerSendingKept | null> => {
  const untouched =
    input.sending === undefined &&
    input.platformKey === undefined &&
    input.openEmailKey === undefined
  if (untouched) return null
  const { store, ports } = context
  const host = dashboardHostOf(store)
  const way = input.sending ?? held.sending ?? DASHBOARD_SERVER_SENDINGS.PLATFORM
  if (way === DASHBOARD_SERVER_SENDINGS.ENGINE && !host.engine) {
    throw invalidBecause(DASHBOARD_SERVER_SENDING_PROBLEMS.noEngine)
  }
  const keyed = input.platformKey !== undefined || input.openEmailKey !== undefined
  if (keyed && !ports.vault) {
    throw invalidBecause(DASHBOARD_SERVER_SENDING_PROBLEMS.noVault)
  }
  const tried = way === DASHBOARD_SERVER_SENDINGS.PLATFORM ? input.platformKey : undefined
  if (tried !== undefined && (await ports.platformKeyRefused?.(tried, host.platformUrl))) {
    throw invalidBecause(DASHBOARD_SERVER_SENDING_PROBLEMS.keyRefused)
  }
  const other = way === DASHBOARD_SERVER_SENDINGS.OPENEMAIL ? input.openEmailKey : undefined
  const unfit =
    other === undefined
      ? null
      : ((await ports.openEmailKeyProblem?.(other, host.openEmailUrl ?? null)) ?? null)
  if (unfit) throw invalidBecause(unfit)
  const kept: DashboardServerSendingKept = { sending: way }
  if (input.platformKey !== undefined && ports.vault) {
    kept.platformKey = await ports.vault.seal(input.platformKey)
  }
  if (way === DASHBOARD_SERVER_SENDINGS.PLATFORM && !(kept.platformKey ?? held.platformKey)) {
    throw invalidBecause(DASHBOARD_SERVER_SENDING_PROBLEMS.noKey)
  }
  if (input.openEmailKey !== undefined && ports.vault) {
    kept.openEmailKey = await ports.vault.seal(input.openEmailKey)
  }
  if (way === DASHBOARD_SERVER_SENDINGS.OPENEMAIL && !(kept.openEmailKey ?? held.openEmailKey)) {
    throw invalidBecause(DASHBOARD_SERVER_SENDING_PROBLEMS.noOpenEmailKey)
  }
  if (host.running !== null && host.running !== way) {
    const links = await linksOf(store)
    const domains = await domainsOf(store, links)
    if (domains > 0) throw invalidBecause(DASHBOARD_SERVER_SENDING_PROBLEMS.domains(domains))
    for (const link of links) await released(context, link)
  }
  return kept
}
