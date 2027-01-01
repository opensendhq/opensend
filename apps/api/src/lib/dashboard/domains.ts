import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_REGIONS,
  DASHBOARD_SCOPES,
  DASHBOARD_WEBHOOK_EVENTS,
} from '#api/constants/dashboard-sets'
import {
  DASHBOARD_DNS_PRIORITY,
  DASHBOARD_DNS_TRAILING_DOT,
  DASHBOARD_DOMAIN_ADDED_TITLE,
  DASHBOARD_DOMAIN_NAME,
  DASHBOARD_DOMAIN_NAME_FIELD,
  DASHBOARD_DOMAIN_FAILED_TITLE,
  DASHBOARD_DOMAIN_PENDING_TITLE,
  DASHBOARD_DOMAIN_SENDING_TITLE,
  DASHBOARD_DOMAIN_VERIFIED_TITLE,
  DASHBOARD_EVENT_ID_PREFIX,
  DASHBOARD_LIMIT_IDS,
  DASHBOARD_LOG_SCOPE,
  DASHBOARD_NAME_MAX,
} from '#api/constants/dashboard'
import { DASHBOARD_DNS_EVENT_SUFFIX } from '#api/constants/dashboard-dns'
import {
  DASHBOARD_DOMAIN_REFUSALS_MAX,
  DASHBOARD_DOMAIN_REFUSED_SUFFIX,
  DASHBOARD_DOMAIN_REFUSED_TITLE,
} from '#api/constants/dashboard-domain-looks'
import type {
  DashboardDomainCreateInput,
  DashboardDomainListInput,
  DashboardDomainView,
  DashboardIdInput,
} from '#api/types/types/dashboard-views'
import type {
  DashboardContext,
  DashboardDomainAdded,
  DashboardDomainEventRow,
  DashboardDomainLinked,
  DashboardDomainPort,
  DashboardDomainRecordRow,
  DashboardDomainRow,
  DashboardQuery,
  DashboardRowRevision,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import { changedRow } from '#api/lib/dashboard/changed-row'
import { createLog } from '#api/lib/log'
import { byId, domainView, listOf, pageInput, removedView } from '#api/lib/dashboard/schemas'
import { isoOf, pageOf, removedOf } from '#api/lib/dashboard/page'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { refuseWhenFull } from '#api/lib/dashboard/workspace'
import { limitCrossed } from '#api/lib/dashboard/limit-notices'
import { tellerFrom, tellerOf, told } from '#api/lib/dashboard/teller'
import type { DashboardTeller } from '#api/types/interfaces/dashboard-teller'
import { notFound, refused } from '#api/lib/dashboard/errors'
import { API_PATHS } from '#api/constants/api-paths'
import { z } from 'zod'

const log = createLog(DASHBOARD_LOG_SCOPE)

export const domainViewOf = (row: DashboardDomainRow): DashboardDomainView => ({
  object: DASHBOARD_OBJECTS.DOMAIN,
  id: row.id,
  name: row.name,
  status: row.status,
  region: row.region,
  openTracking: row.openTracking,
  clickTracking: row.clickTracking,
  records: row.records,
  events: row.events.map((event) => ({ ...event, at: isoOf(event.at) })),
  createdAt: isoOf(row.createdAt),
})

const notesOf = ({ events }: DashboardDomainRow): DashboardDomainEventRow[] =>
  events.filter(({ id }) => !id.endsWith(DASHBOARD_DNS_EVENT_SUFFIX))

const isRefusal = ({ id }: DashboardDomainEventRow): boolean =>
  id.endsWith(DASHBOARD_DOMAIN_REFUSED_SUFFIX)

export const domainNoteOf = (row: DashboardDomainRow): string => notesOf(row).at(-1)?.detail ?? ''

export const domainReadOf = (row: DashboardDomainRow): string =>
  notesOf(row).findLast((event) => !isRefusal(event))?.detail ?? ''

export const domainRefusalsOf = (row: DashboardDomainRow): DashboardDomainEventRow[] => {
  const notes = notesOf(row)
  return notes.slice(notes.findLastIndex((event) => !isRefusal(event)) + 1)
}

const domainEventId = (row: DashboardDomainRow, now: number): string => {
  const id = `${DASHBOARD_EVENT_ID_PREFIX}_${now}`
  const sameMoment = notesOf(row).filter(({ at }) => at === now).length
  return sameMoment > 0 ? `${id}_${sameMoment}` : id
}

const domainTitleOf = ({ status, records }: DashboardDomainLinked): string => {
  if (status === DASHBOARD_DOMAIN_STATUSES.FAILED) return DASHBOARD_DOMAIN_FAILED_TITLE
  if (status !== DASHBOARD_DOMAIN_STATUSES.VERIFIED) return DASHBOARD_DOMAIN_PENDING_TITLE
  return records.every((record) => record.status === DASHBOARD_DOMAIN_STATUSES.VERIFIED)
    ? DASHBOARD_DOMAIN_VERIFIED_TITLE
    : DASHBOARD_DOMAIN_SENDING_TITLE
}

export const domainLinkedTo = (
  row: DashboardDomainRow,
  linked: DashboardDomainLinked,
  now: number,
): DashboardDomainRow => {
  const changed =
    linked.status !== row.status || (linked.noted === true && linked.detail !== domainNoteOf(row))
  return {
    ...row,
    updatedAt: now,
    status: linked.status,
    records: linked.records,
    platformDomainId: linked.platformDomainId,
    platformRouteId:
      linked.platformRouteId ??
      (linked.platformDomainId === row.platformDomainId ? row.platformRouteId : null),
    events: changed
      ? [
          ...row.events,
          {
            id: domainEventId(row, now),
            title: domainTitleOf(linked),
            at: now,
            status: linked.status,
            detail: linked.detail,
          },
        ]
      : row.events,
  }
}

const domainMoved = (
  store: DashboardStore,
  next: DashboardDomainRow,
): Promise<DashboardDomainRow | null> =>
  store.amend(DASHBOARD_COLLECTIONS.DOMAINS, next.workspaceId, next.id, {
    at: next.updatedAt,
    set: {
      status: next.status,
      records: next.records,
      platformDomainId: next.platformDomainId,
      platformRouteId: next.platformRouteId,
      events: next.events,
    },
  })

const domainKept = async (
  context: DashboardContext,
  next: DashboardDomainRow,
): Promise<DashboardDomainRow> => {
  const saved = await domainMoved(context.store, next)
  if (!saved) throw notFound(DASHBOARD_OBJECTS.DOMAIN, next.id)
  return saved
}

const toldOf = (row: DashboardDomainRow): string =>
  JSON.stringify({ ...domainViewOf(row), events: null })

const domainTold = async (
  teller: DashboardTeller | null,
  before: DashboardDomainRow | null,
  after: DashboardDomainRow | null,
): Promise<void> => {
  if (!teller) return
  if (!before && after) {
    await told(teller, after.workspaceId, [
      { type: DASHBOARD_WEBHOOK_EVENTS.DOMAIN_CREATED, data: { ...domainViewOf(after) } },
    ])
    return
  }
  if (before && !after) {
    await told(teller, before.workspaceId, [
      { type: DASHBOARD_WEBHOOK_EVENTS.DOMAIN_DELETED, data: { ...domainViewOf(before) } },
    ])
    return
  }
  if (before && after && toldOf(before) !== toldOf(after)) {
    await told(teller, after.workspaceId, [
      { type: DASHBOARD_WEBHOOK_EVENTS.DOMAIN_UPDATED, data: { ...domainViewOf(after) } },
    ])
  }
}

const domainTakenBack = async (
  { store, ports }: Pick<DashboardContext, 'store' | 'ports'>,
  made: DashboardDomainRow,
): Promise<void> => {
  const { id: domainId, name, platformDomainId, workspaceId } = made
  if (!platformDomainId || !ports.domains) return
  try {
    const named = await store.findMany(
      DASHBOARD_COLLECTIONS.DOMAINS,
      DASHBOARD_DOMAIN_NAME_FIELD,
      name,
    )
    if (named.length === 0) await ports.domains.remove(made)
  } catch (error) {
    log.warn('domain_left', {
      workspaceId,
      domainId,
      error: error instanceof Error ? error.message : String(error),
    })
  }
}

const domainChanged = async (
  context: Pick<DashboardContext, 'store' | 'ports'>,
  known: DashboardDomainRow,
  change: (row: DashboardDomainRow) => Promise<DashboardDomainRow>,
): Promise<DashboardRowRevision<DashboardDomainRow> | null> => {
  const { store } = context
  const made: DashboardDomainRow[] = []
  const revision = await changedRow(store, DASHBOARD_COLLECTIONS.DOMAINS, {
    known,
    read: () => store.get(DASHBOARD_COLLECTIONS.DOMAINS, known.workspaceId, known.id),
    change: async (row) => {
      try {
        const next = await change(row)
        made.push(next)
        return next
      } catch (error) {
        await domainTakenBack(context, row)
        throw error
      }
    },
  })
  const last = made.at(-1)
  if (!revision && last) await domainTakenBack(context, last)
  return revision
}

export const domainRevised = async (
  context: DashboardContext,
  known: DashboardDomainRow,
  change: (row: DashboardDomainRow) => Promise<DashboardDomainRow>,
): Promise<DashboardDomainRow> => {
  const revision = await domainChanged(context, known, change)
  if (!revision) throw notFound(DASHBOARD_OBJECTS.DOMAIN, known.id)
  await domainTold(tellerOf(context), revision.before, revision.after)
  return revision.after
}

export const domainChecked = (
  context: DashboardContext,
  known: DashboardDomainRow,
  domains: DashboardDomainPort,
): Promise<DashboardDomainRow> =>
  domainRevised(context, known, async (row) =>
    domainLinkedTo(row, await domains.check(row, askedByPerson(context)), context.ports.now()),
  )

export const domainLooked = async (
  { store, ports }: Pick<DashboardContext, 'store' | 'ports'>,
  known: DashboardDomainRow,
): Promise<DashboardDomainRow | null> => {
  if (!ports.domains) return null
  const ask = ports.domains.look ?? ports.domains.check
  const revision = await domainChanged({ store, ports }, known, async (row) =>
    domainLinkedTo(row, await ask(row), ports.now()),
  )
  if (!revision) return null
  await domainTold(tellerFrom(store, ports), revision.before, revision.after)
  return revision.after
}

const refusalAdded = (
  row: DashboardDomainRow,
  detail: string,
  now: number,
): DashboardDomainRow => {
  const refusals = domainRefusalsOf(row)
  const dropped = refusals.length < DASHBOARD_DOMAIN_REFUSALS_MAX ? null : refusals.at(-1)
  return {
    ...row,
    updatedAt: now,
    events: [
      ...row.events.filter((event) => event !== dropped),
      {
        id: `${domainEventId(row, now)}${DASHBOARD_DOMAIN_REFUSED_SUFFIX}`,
        title: DASHBOARD_DOMAIN_REFUSED_TITLE,
        at: now,
        status: row.status,
        detail,
      },
    ],
  }
}

export const domainRefused = async (
  { store, ports }: Pick<DashboardContext, 'store' | 'ports'>,
  known: DashboardDomainRow,
  detail: string,
): Promise<void> => {
  if (detail === domainNoteOf(known)) return
  await changedRow(store, DASHBOARD_COLLECTIONS.DOMAINS, {
    known,
    read: () => store.get(DASHBOARD_COLLECTIONS.DOMAINS, known.workspaceId, known.id),
    change: async (row) => refusalAdded(row, detail, ports.now()),
  })
}

const domainOf = async (context: DashboardContext, id: string): Promise<DashboardDomainRow> => {
  const row = await context.store.get(DASHBOARD_COLLECTIONS.DOMAINS, context.actor.workspaceId, id)
  if (!row) throw notFound(DASHBOARD_OBJECTS.DOMAIN, id)
  return row
}

export const listDomains = (context: DashboardContext, input: DashboardDomainListInput) =>
  pageOf(
    context,
    DASHBOARD_COLLECTIONS.DOMAINS,
    input,
    { status: input.status, region: input.region },
    domainViewOf,
  )

export const getDomain = async (context: DashboardContext, input: DashboardIdInput) =>
  domainViewOf(await domainOf(context, input.id))

const askedByPerson = ({ actor }: DashboardContext): string | null =>
  actor.kind === DASHBOARD_ACTOR_KINDS.SESSION ? actor.userId : null

const othersBeside = async (
  context: DashboardContext,
  name: string,
  mine: number,
): Promise<number> => {
  const { workspaceId } = context.actor
  const only: DashboardQuery = { workspaceId, limit: 1, offset: 0 }
  const [named, owned] = await Promise.all([
    context.store.list(DASHBOARD_COLLECTIONS.DOMAINS, { ...only, filters: { name } }),
    context.store.list(DASHBOARD_COLLECTIONS.DOMAINS, only),
  ])
  if (named.total > mine) throw refused(DASHBOARD_REFUSALS.DOMAIN_TAKEN)
  const others = owned.total - mine
  await refuseWhenFull(
    context,
    DASHBOARD_LIMIT_IDS.DOMAINS,
    others,
    DASHBOARD_REFUSALS.DOMAIN_LIMIT,
  )
  return others
}

const domainLinked = async (
  context: DashboardContext,
  row: DashboardDomainRow,
): Promise<DashboardDomainRow> => {
  const { domains } = context.ports
  if (!domains) return row
  const linked = domainLinkedTo(row, await domains.add(row, askedByPerson(context)), row.createdAt)
  const saved = await domainMoved(context.store, linked)
  if (saved) return saved
  await domainTakenBack(context, linked)
  throw notFound(DASHBOARD_OBJECTS.DOMAIN, row.id)
}

const domainAdded = async (
  context: DashboardContext,
  row: DashboardDomainRow,
): Promise<DashboardDomainAdded> => {
  try {
    const others = await othersBeside(context, row.name, 1)
    return { others, saved: await domainLinked(context, row) }
  } catch (error) {
    await context.store.remove(DASHBOARD_COLLECTIONS.DOMAINS, row.workspaceId, row.id)
    throw error
  }
}

export const createDomain = async (
  context: DashboardContext,
  input: DashboardDomainCreateInput,
) => {
  const name = input.name.trim().toLowerCase().replace(DASHBOARD_DNS_TRAILING_DOT, '')
  if (!DASHBOARD_DOMAIN_NAME.test(name)) throw refused(DASHBOARD_REFUSALS.DOMAIN_INVALID)
  await othersBeside(context, name, 0)
  const now = context.ports.now()
  const row: DashboardDomainRow = {
    id: context.ports.id(DASHBOARD_ID_PREFIXES.DOMAIN),
    workspaceId: context.actor.workspaceId,
    createdAt: now,
    updatedAt: now,
    name,
    status: DASHBOARD_DOMAIN_STATUSES.PENDING,
    region: input.region,
    openTracking: input.openTracking,
    clickTracking: input.clickTracking,
    platformDomainId: null,
    platformRouteId: null,
    records: [],
    events: [
      {
        id: `${DASHBOARD_EVENT_ID_PREFIX}_${now}`,
        title: DASHBOARD_DOMAIN_ADDED_TITLE,
        at: now,
        status: DASHBOARD_DOMAIN_STATUSES.PENDING,
        detail: '',
      },
    ],
  }
  await context.store.put(DASHBOARD_COLLECTIONS.DOMAINS, row)
  const { saved, others } = await domainAdded(context, row)
  await domainTold(tellerOf(context), null, saved)
  await limitCrossed(context.store, context.ports, {
    workspaceId: row.workspaceId,
    limitId: DASHBOARD_LIMIT_IDS.DOMAINS,
    before: others,
    after: others + 1,
  })
  return domainViewOf(saved)
}

const published = (expected: string, answers: string[]): boolean => {
  const wanted = expected.trim().toLowerCase().replace(DASHBOARD_DNS_TRAILING_DOT, '')
  return answers.some((answer) => {
    const found = answer
      .trim()
      .toLowerCase()
      .replace(DASHBOARD_DNS_PRIORITY, '')
      .replace(DASHBOARD_DNS_TRAILING_DOT, '')
    return found === wanted || found.includes(wanted)
  })
}

const checkedRecord = async (
  context: DashboardContext,
  domain: string,
  record: DashboardDomainRecordRow,
): Promise<DashboardDomainRecordRow> => {
  const answers = await context.ports
    .lookup(`${record.host}.${domain}`, record.type)
    .catch(() => null)
  if (!answers) return record
  return {
    ...record,
    status: published(record.value, answers)
      ? DASHBOARD_DOMAIN_STATUSES.VERIFIED
      : DASHBOARD_DOMAIN_STATUSES.PENDING,
  }
}

export const verifyDomain = async (context: DashboardContext, input: DashboardIdInput) => {
  const row = await domainOf(context, input.id)
  const { domains } = context.ports
  if (domains) return domainViewOf(await domainChecked(context, row, domains))
  if (row.records.length === 0) throw refused(DASHBOARD_REFUSALS.DOMAIN_NO_PROVIDER)
  const records = await Promise.all(
    row.records.map((record) => checkedRecord(context, row.name, record)),
  )
  const verified = records.every((record) => record.status === DASHBOARD_DOMAIN_STATUSES.VERIFIED)
  const status = verified ? DASHBOARD_DOMAIN_STATUSES.VERIFIED : DASHBOARD_DOMAIN_STATUSES.PENDING
  const now = context.ports.now()
  const checked = await domainKept(context, {
    ...row,
    updatedAt: now,
    status,
    records,
    events: [
      ...row.events,
      {
        id: domainEventId(row, now),
        title: verified ? DASHBOARD_DOMAIN_VERIFIED_TITLE : DASHBOARD_DOMAIN_PENDING_TITLE,
        at: now,
        status,
        detail: '',
      },
    ],
  })
  await domainTold(tellerOf(context), row, checked)
  return domainViewOf(checked)
}

export const domainUpdateInput = byId.extend({
  openTracking: z
    .boolean()
    .optional()
    .describe('Whether to count opens for mail from this domain.'),
  clickTracking: z
    .boolean()
    .optional()
    .describe('Whether to count clicks for mail from this domain.'),
})

export const updateDomain = async (
  context: DashboardContext,
  input: z.output<typeof domainUpdateInput>,
) => {
  const row = await domainOf(context, input.id)
  const { openTracking, clickTracking } = input
  const saved = await context.store.amend(DASHBOARD_COLLECTIONS.DOMAINS, row.workspaceId, row.id, {
    at: context.ports.now(),
    set: {
      ...(openTracking === undefined ? {} : { openTracking }),
      ...(clickTracking === undefined ? {} : { clickTracking }),
    },
  })
  if (!saved) throw notFound(DASHBOARD_OBJECTS.DOMAIN, input.id)
  await domainTold(tellerOf(context), row, saved)
  return domainViewOf(saved)
}

export const removeDomain = async (context: DashboardContext, input: DashboardIdInput) => {
  const row = await domainOf(context, input.id)
  await context.ports.domains?.remove(row)
  await context.store.remove(DASHBOARD_COLLECTIONS.DOMAINS, row.workspaceId, row.id)
  await domainTold(tellerOf(context), row, null)
  return removedOf(DASHBOARD_OBJECTS.DOMAIN, row.id)
}

export const domainListInput = pageInput.extend({
  status: z
    .nativeEnum({ ...DASHBOARD_DOMAIN_STATUSES })
    .optional()
    .describe('Only domains in this state: `pending`, `verified` or `failed`.'),
  region: z
    .nativeEnum({ ...DASHBOARD_REGIONS })
    .optional()
    .describe('Only domains in this region.'),
})

export const domainCreateInput = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_NAME_MAX)
    .describe(
      'The domain to send from, such as `mail.example.com`. A subdomain keeps your main domain apart from your sending.',
    ),
  region: z
    .nativeEnum({ ...DASHBOARD_REGIONS })
    .default(DASHBOARD_REGIONS.US_EAST_1)
    .describe(
      'The region kept on the domain: `us-east-1`, `eu-west-1` or `ap-northeast-1`. It does not change how mail is sent. Without it, `us-east-1`.',
    ),
  openTracking: z
    .boolean()
    .default(true)
    .describe('Whether to count opens for mail from this domain. Without it, yes.'),
  clickTracking: z
    .boolean()
    .default(false)
    .describe('Whether to count clicks for mail from this domain. Without it, no.'),
})

export const domainsCreate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.DOMAINS,
  call: DASHBOARD_CALLS.CREATE,
  title: 'Add domain',
  description:
    'Adds a domain to the workspace and returns the DNS records it needs to send.',
  ask: 'Add updates.example.com in us-east-1.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.DOMAINS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_DOMAINS },
  input: domainCreateInput,
  output: domainView,
  sample: { name: 'updates.example.com', region: DASHBOARD_REGIONS.US_EAST_1 },
  run: createDomain,
})

export const domainsVerify = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.DOMAINS,
  call: DASHBOARD_CALLS.VERIFY,
  title: 'Verify domain',
  description:
    'Looks up every DNS record of the domain and marks each one verified or still pending.',
  ask: 'Check the DNS records of dom_02 again.',
  effect: DASHBOARD_EFFECTS.WRITE,
  hints: { openWorld: true, idempotent: true },
  scope: DASHBOARD_SCOPES.DOMAINS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_DOMAIN_VERIFY },
  input: byId,
  output: domainView,
  sample: { id: 'dom_02' },
  run: verifyDomain,
})

export const domainsGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.DOMAINS,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve domain',
  description: 'One domain with its DNS records and the history of its checks.',
  ask: 'Show the records of dom_02.',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.DOMAINS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_DOMAIN },
  input: byId,
  output: domainView,
  sample: { id: 'dom_02' },
  run: getDomain,
})

export const domainsList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.DOMAINS,
  call: DASHBOARD_CALLS.LIST,
  title: 'List domains',
  description: 'The domains of the workspace, newest first, with their status and region.',
  ask: 'Which domains are still pending?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.DOMAINS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_DOMAINS },
  input: domainListInput,
  output: listOf(domainView),
  sample: { status: DASHBOARD_DOMAIN_STATUSES.PENDING },
  run: listDomains,
})

export const domainsUpdate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.DOMAINS,
  call: DASHBOARD_CALLS.UPDATE,
  title: 'Update domain',
  description: 'Switches open tracking and click tracking on or off for a domain.',
  ask: 'Turn click tracking on for dom_02.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.DOMAINS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_DOMAIN },
  input: domainUpdateInput,
  output: domainView,
  sample: { id: 'dom_02', clickTracking: true },
  run: updateDomain,
})

export const domainsRemove = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.DOMAINS,
  call: DASHBOARD_CALLS.REMOVE,
  title: 'Delete domain',
  description:
    'Removes a domain from the workspace. Mail can no longer be sent from it, and an API key limited to it can send nothing, even after the same name is added again.',
  ask: 'Delete dom_02.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.DOMAINS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_DOMAIN },
  input: byId,
  output: removedView,
  sample: { id: 'dom_02' },
  run: removeDomain,
})
