import { AMAZON_SES_NAME } from '#api/constants/amazon-ses-names'
import { API_PATHS } from '#api/constants/api-paths'
import { APP_PATHS } from '#api/constants/app-paths'
import { CLOUDFLARE_EMAIL_NAME, CLOUDFLARE_NAME } from '#api/constants/cloudflare-names'
import { DASHBOARD_EVENT_ID_PREFIX } from '#api/constants/dashboard'
import {
  DASHBOARD_DNS_CLAIM_MAX,
  DASHBOARD_DNS_CONNECTION_STATUSES,
  DASHBOARD_DNS_EVENT_SUFFIX,
  DASHBOARD_DNS_LOG_SCOPE,
  DASHBOARD_DNS_PUBLISH_OUTCOMES,
  DASHBOARD_DNS_PUBLISHED_TITLE,
  DASHBOARD_DNS_STATES,
  DASHBOARD_DNS_ZONE_KINDS,
  dashboardDnsPublishedDetail,
} from '#api/constants/dashboard-dns'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { OPEN_EMAIL_NAME } from '#api/constants/open-email'
import {
  domainChecked,
  domainLinkedTo,
  domainRevised,
  domainViewOf,
} from '#api/lib/dashboard/domains'
import { dnsWrittenBy, forbidden, notFound, refused } from '#api/lib/dashboard/errors'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { isoOf, isoOrNull } from '#api/lib/dashboard/page'
import { dashboardId, dashboardTime, domainView } from '#api/lib/dashboard/schemas'
import { createLog } from '#api/lib/log'
import type { DashboardContext, DashboardDomainRow } from '#api/types/interfaces/dashboard'
import type {
  DashboardDnsConnection,
  DashboardDnsPublishedEvent,
  DashboardDnsPublishing,
} from '#api/types/interfaces/dashboard-dns'
import { z } from 'zod'

const log = createLog(DASHBOARD_DNS_LOG_SCOPE)

const dnsConnectionInput = z.object({
  id: dashboardId.describe('The id of the DNS connection, from `domains.connections`.'),
})

const domainDnsInput = z.object({ id: dashboardId.describe('The id of the domain.') })

const leftView = z.object({
  name: z.string().describe('The name the record is at.'),
  type: z.string().describe('The type of the record, such as `TXT` or `MX`.'),
  value: z.string().describe('What the record holds.'),
  detail: z.string().describe('Why it was left there, and what to do about it.'),
})

export const dnsConnectionView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.DNS_CONNECTION),
  id: z.string().describe('The id of the connection.'),
  provider: z.string().describe('The DNS provider it reaches, such as `cloudflare`.'),
  account: z
    .string()
    .describe('Who allowed it at the DNS provider: the address they signed in with there.'),
  accounts: z
    .array(z.string())
    .describe('The accounts at the DNS provider whose zones it can write, by name.'),
  status: z
    .nativeEnum({ ...DASHBOARD_DNS_CONNECTION_STATUSES })
    .describe(
      '`active` while it works, `needs_reauth` when the provider wants it allowed again, `revoked` once it was taken back, `error` when the provider refused it.',
    ),
  domains: z.array(z.string()).describe('The domains whose records it writes.'),
  records: z.number().int().describe('How many records it has written and still keeps.'),
  error: z.string().nullable().describe('What the provider last refused, or `null`.'),
  createdAt: dashboardTime.describe('When it was made.'),
})

export const dnsConnectionListView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.LIST),
  data: z.array(dnsConnectionView).describe('The connections of the workspace, newest first.'),
  connected: z
    .boolean()
    .describe(
      'Whether DNS connections are available here. Without them the list is empty and records are published by hand.',
    ),
  connectable: z
    .boolean()
    .describe(
      'Whether `domains.connect` can start a connection from here. `false` where the sending platform cannot finish a connection started here, which is when `domains.connect` answers `dns_connect_unavailable`.',
    ),
})

export const dnsConnectionStartView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.DNS_CONNECTION_START),
  url: z
    .string()
    .describe(
      'The page where a person signs in to the DNS provider and allows the sending platform to write records. Open it in a browser, as a member of the workspace who is signed in to the dashboard: the provider sends them back to the dashboard, which finishes the connection for that workspace. It works once and runs out after 30 minutes.',
    ),
})

export const dnsClaimInput = z.object({
  code: z
    .string()
    .min(1)
    .max(DASHBOARD_DNS_CLAIM_MAX)
    .describe('The one-time code the DNS provider sent the person back with, in `dnsClaim`.'),
})

export const dnsDisconnectedView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.DNS_CONNECTION),
  id: z.string().describe('The id of the connection that was removed.'),
  deleted: z.literal(true).describe('Always `true`: it is gone for good.'),
  removed: z
    .number()
    .int()
    .describe('How many records it had written that were taken out of the zones.'),
  restored: z
    .number()
    .int()
    .describe('How many records it had replaced that were put back as they were.'),
  left: z
    .array(leftView)
    .describe('Records that could not be taken out, each with why. Remove them at the provider.'),
})

const candidateView = z.object({
  connectionId: z.string().describe('The id of the connection.'),
  account: z.string().nullable().describe('The account at the DNS provider that holds the zone.'),
  zoneName: z.string().describe('The zone it would write, such as `example.com`.'),
})

export const domainDnsView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.DOMAIN_DNS),
  domainId: z.string().describe('The id of the domain.'),
  connected: z
    .boolean()
    .describe(
      `Whether \`domains.publish\` has something to do here: it writes the records through a DNS connection, and on a server of your own that sends through ${CLOUDFLARE_EMAIL_NAME} or ${OPEN_EMAIL_NAME} it turns receiving on. Without it nothing below is known.`,
    ),
  zone: z
    .nativeEnum({ ...DASHBOARD_DNS_ZONE_KINDS })
    .nullable()
    .describe(
      `\`resolved\` when one connection can write the zone of the domain, \`ambiguous\` when several can and one has to be chosen, \`none\` when none can, \`unusable\` when the one that could must be allowed again. \`null\` while it is not known, and with ${OPEN_EMAIL_NAME}, which writes no records.`,
    ),
  zoneName: z.string().nullable().describe('The zone that holds the domain, or `null`.'),
  connectionId: z
    .string()
    .nullable()
    .describe('The connection that writes it, or `null` while none is chosen or where none is needed.'),
  account: z.string().nullable().describe('The account at the DNS provider that holds the zone.'),
  candidates: z
    .array(candidateView)
    .describe('The connections that could write the zone. Pass one as `connectionId` to `domains.publish` when there are several.'),
  state: z
    .nativeEnum({ ...DASHBOARD_DNS_STATES })
    .nullable()
    .describe(
      `What the last publish left: \`ready\` when every record is in place, \`awaiting_sync\` when it should run again, \`awaiting_signing\` while the signing keys are made, \`conflict\` when a record stood in the way, \`blocked\` when the zone cannot be written, \`unmanaged\` before the first one. With ${OPEN_EMAIL_NAME} it is \`ready\` once receiving is turned on and \`unmanaged\` until then. \`null\` while it is not known.`,
    ),
  publishedAt: dashboardTime.nullable().describe('When the records were last published, or `null`.'),
  error: z.string().nullable().describe('What went wrong the last time, or `null`.'),
  setupUrl: z
    .string()
    .nullable()
    .describe(
      `The page at the DNS provider where you approve the records for sending, with ${AMAZON_SES_NAME}, or \`null\`.`,
    ),
})

export const domainPublishInput = z.object({
  id: dashboardId.describe('The id of the domain.'),
  replace: z
    .boolean()
    .default(false)
    .describe(
      'Whether to replace the records that stand where these go. Without it nothing is replaced: the answer lists them as `conflicts` and nothing is written, so you can choose.',
    ),
  connectionId: dashboardId
    .optional()
    .describe(
      'The connection to publish through, when more than one can write the zone. `domains.dns` lists them as `candidates`.',
    ),
})

const writtenView = z.object({
  name: z.string().describe('The name the record was written at.'),
  type: z.string().describe('The type of the record, such as `TXT` or `MX`.'),
  purpose: z
    .string()
    .describe('What it is for, such as `dkim`, `spf`, `mx`, `mail_from` or `dmarc`.'),
  merged: z
    .boolean()
    .describe('Whether it was added to a record that was there, as an SPF include is, rather than written on its own.'),
})

const conflictView = z.object({
  name: z.string().describe('The name where something is in the way.'),
  type: z.string().nullable().describe('The type of our record there, or `null` when it is not known.'),
  purpose: z.string().nullable().describe('What our record there is for, or `null`.'),
  kind: z
    .string()
    .describe(
      'What is in the way: `different_value` for a record the platform would replace, or what kept it from writing one: `name_taken`, `foreign_mx`, `email_routing_locked`, `spf_duplicate`, `spf_redirect`, `spf_lookup_limit`, `zone_not_active`, `delegated` or `cname_flattening`.',
    ),
  value: z.string().nullable().describe('The value our record has to hold, or `null`.'),
  found: z.array(z.string()).describe('What is published there now.'),
  detail: z.string().describe('What it means and what to do about it.'),
  replaceable: z
    .boolean()
    .describe(
      'Whether publishing again with `replace: true` replaces it. `false` means it has to be changed at the DNS provider.',
    ),
})

export const domainPublishView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.DOMAIN_PUBLISH),
  domainId: z.string().describe('The id of the domain.'),
  outcome: z
    .nativeEnum({ ...DASHBOARD_DNS_PUBLISH_OUTCOMES })
    .describe(
      '`published` when the records were written, `needs_choice` when records stand in the way and nothing was written: call again with `replace: true` to replace them.',
    ),
  zoneName: z.string().nullable().describe('The zone the records went into, or `null`.'),
  connectionId: z
    .string()
    .nullable()
    .describe('The connection they went through, or `null` where none is needed.'),
  written: z.array(writtenView).describe('The records that were written.'),
  kept: z
    .number()
    .int()
    .describe('How many records were already right and were left as they were.'),
  conflicts: z
    .array(conflictView)
    .describe('What stood in the way. With `needs_choice` these are what `replace: true` replaces.'),
  failures: z
    .array(
      z.object({
        name: z.string().describe('The name of the record.'),
        purpose: z.string().describe('What it is for.'),
        error: z.string().describe('What the DNS provider answered.'),
      }),
    )
    .describe('Records the DNS provider refused. Publish again, or add them yourself.'),
  left: z
    .array(leftView)
    .describe('Records from an earlier publish that were left in the zone, each with why.'),
  domain: domainView.describe('The domain, checked again only when the records were written.'),
})

const portOf = (context: DashboardContext) => {
  const port = context.ports.dns
  if (!port) throw refused(DASHBOARD_REFUSALS.DNS_OFF)
  return port
}

const connectionsOf = (context: DashboardContext) => {
  const port = portOf(context)
  if (port.writer) throw dnsWrittenBy(port.writer)
  return port
}

const domainOf = async (context: DashboardContext, id: string): Promise<DashboardDomainRow> => {
  const row = await context.store.get(DASHBOARD_COLLECTIONS.DOMAINS, context.actor.workspaceId, id)
  if (!row) throw notFound(DASHBOARD_OBJECTS.DOMAIN, id)
  return row
}

const connectionViewOf = (
  connection: DashboardDnsConnection,
): z.input<typeof dnsConnectionView> => ({
  object: DASHBOARD_OBJECTS.DNS_CONNECTION,
  id: connection.id,
  provider: connection.provider,
  account: connection.account,
  accounts: connection.accounts,
  status: connection.status,
  domains: connection.domains,
  records: connection.records,
  error: connection.error,
  createdAt: isoOf(connection.createdAt),
})

export const listConnections = async (context: DashboardContext) => {
  const port = context.ports.dns
  const found = port ? await port.connections(context.actor.workspaceId) : null
  return {
    object: DASHBOARD_OBJECTS.LIST,
    data: (found ?? []).map(connectionViewOf),
    connected: found !== null,
    connectable: found !== null && Boolean(port?.returnsHere && context.ports.appUrl),
  }
}

export const startConnection = async (context: DashboardContext) => {
  const port = connectionsOf(context)
  const appUrl = context.ports.appUrl
  if (!port.returnsHere || !appUrl) throw refused(DASHBOARD_REFUSALS.DNS_CONNECT_UNAVAILABLE)
  return {
    object: DASHBOARD_OBJECTS.DNS_CONNECTION_START,
    url: await port.connect(context.actor.workspaceId, `${appUrl}${APP_PATHS.DASHBOARD_DNS_RETURN}`),
  }
}

export const claimConnection = async (
  context: DashboardContext,
  input: z.output<typeof dnsClaimInput>,
) => {
  if (context.actor.kind === DASHBOARD_ACTOR_KINDS.KEY) throw forbidden()
  return connectionViewOf(await connectionsOf(context).claim(context.actor.workspaceId, input.code))
}

export const removeConnection = async (
  context: DashboardContext,
  input: z.output<typeof dnsConnectionInput>,
): Promise<z.input<typeof dnsDisconnectedView>> => {
  const removed = await connectionsOf(context).disconnect(context.actor.workspaceId, input.id)
  return {
    object: DASHBOARD_OBJECTS.DNS_CONNECTION,
    id: input.id,
    deleted: true,
    removed: removed.removed,
    restored: removed.restored,
    left: removed.left,
  }
}

export const inspectDomainDns = async (
  context: DashboardContext,
  input: z.output<typeof domainDnsInput>,
): Promise<z.input<typeof domainDnsView>> => {
  const row = await domainOf(context, input.id)
  const unknown = {
    object: DASHBOARD_OBJECTS.DOMAIN_DNS,
    domainId: row.id,
    connected: false,
    zone: null,
    zoneName: null,
    connectionId: null,
    account: null,
    candidates: [],
    state: null,
    publishedAt: null,
    error: null,
    setupUrl: (await context.ports.domains?.setupUrl?.(row)) ?? null,
  }
  const port = context.ports.dns
  if (!port) return unknown
  if (!row.platformDomainId) return { ...unknown, connected: true }
  const reading = await port.zone(row)
  if (!reading) return unknown
  return {
    ...unknown,
    connected: true,
    zone: reading.zone,
    zoneName: reading.zoneName,
    connectionId: reading.connectionId,
    account: reading.account,
    candidates: reading.candidates.map((candidate) => ({
      connectionId: candidate.connectionId,
      account: candidate.account,
      zoneName: candidate.zoneName,
    })),
    state: reading.state,
    publishedAt: isoOrNull(reading.publishedAt),
    error: reading.error,
  }
}

const linkedRow = async (
  context: DashboardContext,
  row: DashboardDomainRow,
): Promise<DashboardDomainRow> => {
  if (row.platformDomainId) return row
  const { domains } = context.ports
  if (!domains) throw refused(DASHBOARD_REFUSALS.DNS_OFF)
  return domainChecked(context, row, domains)
}

const publishedEventOf = ({
  event,
  zoneName,
  written,
  conflicts,
  failures,
  connectionId,
}: DashboardDnsPublishing): DashboardDnsPublishedEvent | null =>
  event === undefined
    ? {
        title: DASHBOARD_DNS_PUBLISHED_TITLE,
        detail: dashboardDnsPublishedDetail(
          zoneName,
          written.length,
          conflicts.length + failures.length,
          connectionId !== null,
        ),
      }
    : event

const publishedRow = (
  context: DashboardContext,
  known: DashboardDomainRow,
  published: DashboardDnsPublishing,
): Promise<DashboardDomainRow> =>
  domainRevised(context, known, async (row) => {
    const now = context.ports.now()
    const event = publishedEventOf(published)
    const noted: DashboardDomainRow = {
      ...row,
      updatedAt: now,
      events: [
        ...row.events,
        ...(event
          ? [
              {
                ...event,
                id: `${DASHBOARD_EVENT_ID_PREFIX}_${now}${DASHBOARD_DNS_EVENT_SUFFIX}`,
                at: now,
                status: row.status,
              },
            ]
          : []),
      ],
    }
    try {
      const linked = await context.ports.domains?.check(noted)
      return linked ? domainLinkedTo(noted, linked, now) : noted
    } catch (cause) {
      log.warn('dns_publish_check_failed', {
        workspaceId: row.workspaceId,
        domainId: row.id,
        error: cause instanceof Error ? cause.message : String(cause),
      })
      return noted
    }
  })

export const publishDomain = async (
  context: DashboardContext,
  input: z.output<typeof domainPublishInput>,
): Promise<z.input<typeof domainPublishView>> => {
  const port = portOf(context)
  const row = await linkedRow(context, await domainOf(context, input.id))
  const published = await port.publish(row, {
    replace: input.replace,
    connectionId: input.connectionId ?? null,
  })
  const settled =
    published.outcome === DASHBOARD_DNS_PUBLISH_OUTCOMES.PUBLISHED
      ? await publishedRow(context, row, published)
      : row
  const { event: _event, ...answer } = published
  return {
    object: DASHBOARD_OBJECTS.DOMAIN_PUBLISH,
    domainId: row.id,
    ...answer,
    domain: domainViewOf(settled),
  }
}

export const domainsConnections = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.DOMAINS,
  call: DASHBOARD_CALLS.CONNECTIONS,
  title: 'List DNS connections',
  description:
    'The DNS providers the workspace has connected through the sending platform, each with the domains whose records it writes. A connection lets `domains.publish` put the records of a domain into its zone, so nobody copies them by hand.',
  ask: 'Which DNS providers are connected?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.DOMAINS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS },
  input: z.object({}),
  output: dnsConnectionListView,
  sample: {},
  run: listConnections,
})

export const domainsConnect = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.DOMAINS,
  call: DASHBOARD_CALLS.CONNECT,
  title: 'Connect a DNS provider',
  description:
    'Starts a connection to a DNS provider and answers the page where a person signs in to it and allows the sending platform to write records. The provider then sends the person back to the dashboard, which finishes the connection for the workspace they are signed in to, so a link forwarded to somebody else connects nothing. Where the sending platform cannot do that, it answers `dns_connect_unavailable`, and `connectable` in `domains.connections` says so.',
  ask: 'Connect our DNS provider so the records can be published for us.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.DOMAINS_WRITE,
  hints: { openWorld: true },
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS },
  input: z.object({}),
  output: dnsConnectionStartView,
  sample: {},
  run: startConnection,
})

export const domainsClaim = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.DOMAINS,
  call: DASHBOARD_CALLS.CLAIM,
  title: 'Finish a DNS connection',
  description:
    'Finishes a DNS connection that a person allowed at the DNS provider: the dashboard sends the code the provider returned, and the connection joins the workspace the person is signed in to. Only a signed-in person can, so the code is useless to anyone else, and a code is taken once, within 15 minutes.',
  ask: 'Finish connecting our DNS provider.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.DOMAINS_WRITE,
  hints: { openWorld: true },
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS_CLAIM },
  input: dnsClaimInput,
  output: dnsConnectionView,
  sample: { code: 'dnsc_example' },
  run: claimConnection,
})

export const domainsDisconnect = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.DOMAINS,
  call: DASHBOARD_CALLS.DISCONNECT,
  title: 'Remove a DNS connection',
  description:
    'Removes a DNS connection. The records it wrote are taken out of the zones and the records they replaced are put back, so a domain that relied on them stops verifying until its records are published again.',
  ask: 'Remove the DNS connection dnsl_01.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.DOMAINS_WRITE,
  hints: { openWorld: true },
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_DOMAIN_CONNECTION },
  input: dnsConnectionInput,
  output: dnsDisconnectedView,
  sample: { id: 'dnsl_01' },
  run: removeConnection,
})

export const domainsDns = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.DOMAINS,
  call: DASHBOARD_CALLS.DNS,
  title: 'Retrieve the DNS of a domain',
  description: `Whether a DNS connection can write the zone of a domain, which one, and what the last publish left. When \`zone\` is \`resolved\`, \`domains.publish\` can put its records in place. On a server of your own that sends through ${CLOUDFLARE_EMAIL_NAME} or ${OPEN_EMAIL_NAME} no connection is needed, and \`state\` is \`ready\` once receiving is set up.`,
  ask: 'Can the records of dom_02 be published through our DNS connection?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.DOMAINS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_DOMAIN_DNS },
  input: domainDnsInput,
  output: domainDnsView,
  sample: { id: 'dom_02' },
  run: inspectDomainDns,
})

export const domainsPublish = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.DOMAINS,
  call: DASHBOARD_CALLS.PUBLISH,
  title: 'Publish the records of a domain',
  description: `Writes the DNS records of a domain into its zone through a DNS connection, then checks the domain again. A record that stands where one of ours goes is never replaced unless \`replace\` is \`true\`: without it the answer lists it and nothing is written. On a server of your own that sends through ${CLOUDFLARE_EMAIL_NAME} or ${OPEN_EMAIL_NAME} this turns receiving on and never replaces anything. ${CLOUDFLARE_NAME} writes its records itself, and the MX record ${OPEN_EMAIL_NAME} adds is yours to publish.`,
  ask: 'Publish the DNS records of dom_02 through our DNS connection.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.DOMAINS_WRITE,
  hints: { openWorld: true },
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_DOMAIN_PUBLISH },
  input: domainPublishInput,
  output: domainPublishView,
  sample: { id: 'dom_02' },
  run: publishDomain,
})
