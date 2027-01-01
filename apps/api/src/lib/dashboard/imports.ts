import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_FOREIGN_KEY } from '#api/constants/dashboard'
import { dashboardMarketingProblem } from '#api/constants/dashboard-automations'
import {
  DASHBOARD_IMPORT_DOMAINS_OWNER,
  DASHBOARD_IMPORT_HOW,
  DASHBOARD_IMPORT_INSPECT_CALLS,
  DASHBOARD_IMPORT_NO_PROVIDER_YET,
  DASHBOARD_IMPORT_NOTE_JOIN,
  DASHBOARD_IMPORT_RECEIVING_OFF,
  DASHBOARD_IMPORT_LEASE_MS,
  DASHBOARD_IMPORT_ORDER,
  DASHBOARD_IMPORT_START,
  dashboardImportInboxesNever,
  dashboardImportListLater,
  dashboardImportWrittenDomains,
} from '#api/constants/dashboard-imports'
import {
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_IMPORT_RESOURCES,
  DASHBOARD_IMPORT_SOURCE_IDS,
  DASHBOARD_IMPORT_STATUSES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { notFound, refused } from '#api/lib/dashboard/errors'
import {
  advanceImport,
  advanceImports,
  blankImportReport,
  importBudget,
  importIsActive,
} from '#api/lib/dashboard/import-run'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { serverOwnerAsks } from '#api/lib/dashboard/domain-sharing'
import { isoOf, isoOrNull, pageOf } from '#api/lib/dashboard/page'
import { byId, dashboardTime, listOf, pageInput } from '#api/lib/dashboard/schemas'
import { resendSource } from '#api/lib/dashboard/source-resend'
import type { DashboardContext } from '#api/types/interfaces/dashboard'
import type {
  DashboardImportRow,
  DashboardSourceFound,
} from '#api/types/interfaces/dashboard-imports'
import { z } from 'zod'

const importResource = z.nativeEnum({ ...DASHBOARD_IMPORT_RESOURCES })

const importNoteView = z.object({
  name: z.string().describe('What the note is about: a domain, a template, an address.'),
  reason: z.string().describe('What happened to it, and what to do about it when there is something.'),
  domainId: z
    .string()
    .nullable()
    .describe(
      'The id of a domain here whose records a DNS connection can publish: pass it to `domains.publish`. `null` for every other note.',
    ),
})

const importCountView = z.object({
  resource: importResource.describe(
    'What was read: `domains`, `inboxes`, `suppressions`, `audiences`, `contacts`, `contact_properties`, `topics`, `templates`, `broadcasts`, `webhooks`, `events`, `automations` or `api_keys`.',
  ),
  found: z.number().int().describe('How many the other account has, as far as the import has read.'),
  created: z.number().int().describe('How many were made here.'),
  reused: z
    .number()
    .int()
    .describe('How many were here already, from an earlier import or under the same name.'),
  skipped: z.number().int().describe('How many were left out. The notes say why.'),
  notes: z
    .array(importNoteView)
    .describe('What was left out or changed on the way, each with its reason. The first 50 are kept.'),
})

export const importView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.IMPORT),
  id: z.string().describe('The id of the import.'),
  source: z
    .nativeEnum({ ...DASHBOARD_IMPORT_SOURCE_IDS })
    .describe('The service it reads the account from: `resend`.'),
  status: z
    .nativeEnum({ ...DASHBOARD_IMPORT_STATUSES })
    .describe(
      'Where it stands: `queued` before it starts, `running` while it reads, then `completed`, `failed` or `canceled`.',
    ),
  resources: z.array(importResource).describe('What was asked for, in the order it is done.'),
  step: importResource.nullable().describe('What is being read right now, or `null`.'),
  report: z
    .array(importCountView)
    .describe('One entry for each thing that was asked for, with what came over and what did not.'),
  error: z
    .string()
    .nullable()
    .describe('Why it failed, or what it is waiting on before it tries again. `null` otherwise.'),
  createdAt: dashboardTime.describe('When the import was started.'),
  finishedAt: dashboardTime.nullable().describe('When it ended, or `null` while it runs.'),
})

export const importInventoryView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.IMPORT_INVENTORY),
  source: z
    .nativeEnum({ ...DASHBOARD_IMPORT_SOURCE_IDS })
    .describe('The service whose account was looked into: `resend`.'),
  resources: z
    .array(
      z.object({
        resource: importResource.describe('What was counted.'),
        count: z.number().int().describe('How many the first page holds, up to 100.'),
        more: z.boolean().describe('Whether there are more than that.'),
        importable: z.boolean().describe('Whether an import brings it over.'),
        note: z
          .string()
          .describe(
            'What to know before bringing it over: why it stays behind when it does, or how it arrives. Empty when there is nothing to add.',
          ),
      }),
    )
    .describe('Everything the key can read there, with how much of it there is.'),
})

const sourceKey = z.string().trim().regex(DASHBOARD_FOREIGN_KEY)

const importNote = async (
  { actor, ports: { bulkRefusal, dns, sendsOnly, suppressions }, store }: DashboardContext,
  { count, resource }: DashboardSourceFound,
): Promise<string> => {
  const how = DASHBOARD_IMPORT_HOW[resource] ?? ''
  const { AUTOMATIONS, BROADCASTS, DOMAINS, INBOXES, SUPPRESSIONS } = DASHBOARD_IMPORT_RESOURCES
  if (resource === SUPPRESSIONS) {
    if (!suppressions) return DASHBOARD_IMPORT_NO_PROVIDER_YET
    const closed = count > 0 ? await suppressions.closed?.() : null
    return closed ? dashboardImportListLater(closed) : how
  }
  if (resource === DOMAINS && dns?.writer) {
    return (await serverOwnerAsks(store, actor, null))
      ? dashboardImportWrittenDomains(dns.writer)
      : DASHBOARD_IMPORT_DOMAINS_OWNER
  }
  if (resource === DOMAINS && dns?.turnsReceivingOn) {
    return [how, DASHBOARD_IMPORT_RECEIVING_OFF].join(DASHBOARD_IMPORT_NOTE_JOIN)
  }
  if (resource === INBOXES && sendsOnly) return dashboardImportInboxesNever(how, sendsOnly)
  if (!bulkRefusal || (resource !== BROADCASTS && resource !== AUTOMATIONS)) return how
  const off = resource === AUTOMATIONS ? dashboardMarketingProblem(bulkRefusal) : bulkRefusal
  return [how, off].join(DASHBOARD_IMPORT_NOTE_JOIN)
}

export const importInspectInput = z.object({
  source: z
    .nativeEnum({ ...DASHBOARD_IMPORT_SOURCE_IDS })
    .default(DASHBOARD_IMPORT_SOURCE_IDS.RESEND)
    .describe('The service to read the account from. Without it, `resend`.'),
  apiKey: sourceKey.describe(
    'A key of the other account with full access. At Resend it starts with `re_`. It is used to read, never to send or to change anything there.',
  ),
})

export const importCreateInput = importInspectInput.extend({
  resources: z
    .array(importResource)
    .min(1)
    .optional()
    .describe(
      'What to bring over: any of `domains`, `inboxes`, `suppressions`, `audiences`, `contacts`, `contact_properties`, `topics`, `templates`, `broadcasts`, `webhooks`, `events`, `automations` and `api_keys`. Without it, all of them.',
    ),
})

export const importListInput = pageInput.extend({
  status: z
    .nativeEnum({ ...DASHBOARD_IMPORT_STATUSES })
    .optional()
    .describe('Only imports in this state.'),
})

export const importViewOf = (row: DashboardImportRow): z.input<typeof importView> => ({
  object: DASHBOARD_OBJECTS.IMPORT,
  id: row.id,
  source: row.source,
  status: row.status,
  resources: row.resources,
  step: row.step,
  report: row.resources.map((resource) => ({
    resource,
    ...row.report[resource],
    notes: row.report[resource].notes.map((note) => ({ ...note, domainId: note.domainId ?? null })),
  })),
  error: row.lastError,
  createdAt: isoOf(row.createdAt),
  finishedAt: isoOrNull(row.finishedAt),
})

const importOf = async (context: DashboardContext, id: string): Promise<DashboardImportRow> => {
  const row = await context.store.get(
    DASHBOARD_COLLECTIONS.IMPORTS,
    context.actor.workspaceId,
    id,
  )
  if (!row) throw notFound(DASHBOARD_OBJECTS.IMPORT, id)
  return row
}

const importRunning = async (context: DashboardContext): Promise<boolean> => {
  const open = await Promise.all(
    [DASHBOARD_IMPORT_STATUSES.QUEUED, DASHBOARD_IMPORT_STATUSES.RUNNING].map((status) =>
      context.store.rows(DASHBOARD_COLLECTIONS.IMPORTS, {
        workspaceId: context.actor.workspaceId,
        filters: { status },
        limit: 1,
        offset: 0,
      }),
    ),
  )
  return open.some((rows) => rows.length > 0)
}

export const inspectImport = async (
  context: DashboardContext,
  input: z.output<typeof importInspectInput>,
) => {
  const budget = importBudget(context.ports, DASHBOARD_IMPORT_INSPECT_CALLS)
  const found = await resendSource(context.ports, input.apiKey, budget).found()
  return {
    object: DASHBOARD_OBJECTS.IMPORT_INVENTORY,
    source: input.source,
    resources: await Promise.all(
      found.map(async (entry) => ({
        ...entry,
        importable: DASHBOARD_IMPORT_ORDER.includes(entry.resource),
        note: await importNote(context, entry),
      })),
    ),
  }
}

export const createImport = async (
  context: DashboardContext,
  input: z.output<typeof importCreateInput>,
) => {
  const { ports, store } = context
  if (!ports.vault) throw refused(DASHBOARD_REFUSALS.IMPORT_OFF)
  const asked = input.resources ?? [...DASHBOARD_IMPORT_ORDER]
  if (await importRunning(context)) throw refused(DASHBOARD_REFUSALS.IMPORT_RUNNING)
  await resendSource(ports, input.apiKey, importBudget(ports)).check()
  const now = ports.now()
  const row = await store.put(DASHBOARD_COLLECTIONS.IMPORTS, {
    id: ports.id(DASHBOARD_ID_PREFIXES.IMPORT),
    workspaceId: context.actor.workspaceId,
    createdAt: now,
    updatedAt: now,
    source: input.source,
    status: DASHBOARD_IMPORT_STATUSES.QUEUED,
    resources: DASHBOARD_IMPORT_ORDER.filter((resource) => asked.includes(resource)),
    step: null,
    cursor: DASHBOARD_IMPORT_START,
    report: blankImportReport(),
    credential: await ports.vault.seal(input.apiKey),
    startedBy: context.actor.name,
    lastError: null,
    attempts: 0,
    dueAt: context.defer ? now + DASHBOARD_IMPORT_LEASE_MS : now,
    startedAt: null,
    finishedAt: null,
  })
  context.defer?.(advanceImport(store, ports, row))
  return importViewOf(row)
}

export const getImport = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const row = await importOf(context, input.id)
  if (importIsActive(row.status) && (row.dueAt ?? 0) <= context.ports.now()) {
    context.defer?.(advanceImports(context.store, context.ports))
  }
  return importViewOf(row)
}

export const listImports = (context: DashboardContext, input: z.output<typeof importListInput>) =>
  pageOf(context, DASHBOARD_COLLECTIONS.IMPORTS, input, { status: input.status }, importViewOf)

export const cancelImport = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const row = await importOf(context, input.id)
  if (!importIsActive(row.status)) throw refused(DASHBOARD_REFUSALS.IMPORT_ENDED)
  const now = context.ports.now()
  await context.store.adjust(DASHBOARD_COLLECTIONS.IMPORTS, row.workspaceId, row.id, {
    at: now,
    set: {
      status: DASHBOARD_IMPORT_STATUSES.CANCELED,
      step: null,
      credential: null,
      dueAt: null,
      finishedAt: now,
    },
  })
  return importViewOf(await importOf(context, input.id))
}

export const importsInspect = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.IMPORTS,
  call: DASHBOARD_CALLS.INSPECT,
  title: 'Look into another account',
  description:
    'Counts what a key can read in a Resend account: domains, contacts, templates, webhooks and the rest, and says which of them an import brings over. It reads and changes nothing, there or here, and the key is not kept.',
  ask: 'What would come over from our Resend account?',
  effect: DASHBOARD_EFFECTS.WRITE,
  hints: { readOnly: true, idempotent: true, openWorld: true },
  scope: DASHBOARD_SCOPES.IMPORTS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_IMPORT_INSPECT },
  input: importInspectInput,
  output: importInventoryView,
  sample: { apiKey: 're_full_access_sample_key' },
  run: inspectImport,
})

export const importsCreate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.IMPORTS,
  call: DASHBOARD_CALLS.CREATE,
  title: 'Start import',
  description:
    'Brings a Resend account over: its domains, inboxes with their labels and agents, suppression list, segments as audiences, contacts with their properties and topics, templates, draft broadcasts, webhooks, event definitions and automations, and the names of its API keys, listed in the report for you to enroll. It runs in the background, one import at a time in a workspace, and leaves out the contacts the plan has no room for. It can be run again without making anything twice: a contact already here joins the audiences of its segments, is unsubscribed when Resend has it unsubscribed, and takes the property values and topic choices it has there, but a topic somebody left here stays left. Nothing arrives in a state that sends: an automation comes as a draft to check and publish, and one that cannot work the same way here is named and left out. The key is kept sealed only while the import runs, and an import still running a day after it started stops as `failed`.',
  ask: 'Bring our Resend account over.',
  effect: DASHBOARD_EFFECTS.WRITE,
  hints: { openWorld: true },
  scope: DASHBOARD_SCOPES.IMPORTS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_IMPORTS },
  input: importCreateInput,
  output: importView,
  sample: {
    apiKey: 're_full_access_sample_key',
    resources: [DASHBOARD_IMPORT_RESOURCES.TEMPLATES],
  },
  run: createImport,
})

export const importsGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.IMPORTS,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve import',
  description: 'One import with where it stands and its report so far.',
  ask: 'How far is the import?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.IMPORTS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_IMPORT },
  input: byId,
  output: importView,
  sample: { id: 'imp_01' },
  run: getImport,
})

export const importsList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.IMPORTS,
  call: DASHBOARD_CALLS.LIST,
  title: 'List imports',
  description: 'The imports of the workspace, newest first, each with its report.',
  ask: 'Which imports have we run?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.IMPORTS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_IMPORTS },
  input: importListInput,
  output: listOf(importView),
  sample: { limit: 10 },
  run: listImports,
})

export const importsCancel = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.IMPORTS,
  call: DASHBOARD_CALLS.CANCEL,
  title: 'Cancel import',
  description:
    'Stops an import that is queued or running and wipes its key. What it already brought over stays.',
  ask: 'Stop the import.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  hints: { openWorld: true },
  scope: DASHBOARD_SCOPES.IMPORTS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_IMPORT_CANCEL },
  input: byId,
  output: importView,
  sample: { id: 'imp_01' },
  run: cancelImport,
})
