import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_DRAFT_OPEN_FIELD,
  DASHBOARD_INBOX_NAMED_DOMAIN,
  DASHBOARD_INBOX_NAMED_FOREIGN,
  DASHBOARD_INBOX_NOTHING,
  DASHBOARD_INBOX_START,
  DASHBOARD_INBOXES_MAX,
  DASHBOARD_THREAD_WAITING_FIELD,
} from '#api/constants/dashboard-inboxes'
import {
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
  DASHBOARD_WEBHOOK_EVENTS,
} from '#api/constants/dashboard-sets'
import { changedRow } from '#api/lib/dashboard/changed-row'
import { invalidBecause, notFound, refused } from '#api/lib/dashboard/errors'
import { refuseSandbox } from '#api/lib/dashboard/inbound'
import { domainNamed, inboxNamed } from '#api/lib/dashboard/inbox-access'
import { receivingRecordOf } from '#api/lib/dashboard/receiving-record'
import { inboxTold } from '#api/lib/dashboard/inbox-events'
import {
  byInbox,
  inboxAddress,
  inboxAgentInput,
  inboxFromName,
  inboxName,
} from '#api/lib/dashboard/inbox-input'
import { agentWorks } from '#api/lib/dashboard/inbox-join'
import { inboxErased } from '#api/lib/dashboard/inbox-remove'
import { authorOf, inboxAt } from '#api/lib/dashboard/inbox-rows'
import { inboxSummary, inboxSummaryOf, inboxView, inboxViewOf } from '#api/lib/dashboard/inbox-views'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { pageOf, removedOf } from '#api/lib/dashboard/page'
import { listOf, pageInput, removedView } from '#api/lib/dashboard/schemas'
import { senderDomainName } from '#api/lib/dashboard/sender'
import { tellerOf } from '#api/lib/dashboard/teller'
import type { DashboardContext } from '#api/types/interfaces/dashboard'
import type {
  DashboardInboxAgent,
  DashboardInboxRow,
  DashboardInboxShown,
  DashboardInboxStart,
} from '#api/types/interfaces/dashboard-inboxes'
import { z } from 'zod'

export const inboxCreateInput = z.object({
  address: inboxAddress.describe(
    'The address, such as `support@example.com`, on a verified domain of the workspace.',
  ),
  name: inboxName
    .optional()
    .describe('What your team calls it, 64 characters at most. Without it, the address.'),
  fromName: inboxFromName
    .optional()
    .describe('The name readers see beside the address, such as `Acme Support`.'),
})

export const inboxUpdateInput = byInbox
  .extend({
    name: inboxName.optional().describe('What your team calls it, 64 characters at most.'),
    fromName: inboxFromName
      .nullable()
      .optional()
      .describe('The name readers see beside the address. `null` leaves only the address.'),
    agent: inboxAgentInput
      .optional()
      .describe(
        'The agent that sorts new mail and drafts answers, a language model reached through OpenRouter in the hosted service. It sends nothing. What you leave out stays as it is.',
      ),
  })
  .refine(
    ({ name, fromName, agent }) =>
      name !== undefined ||
      fromName !== undefined ||
      Object.values(agent ?? {}).some((value) => value !== undefined),
    DASHBOARD_INBOX_NOTHING,
  )

const totalIn = async (
  { store, actor }: DashboardContext,
  collection:
    | typeof DASHBOARD_COLLECTIONS.INBOX_THREADS
    | typeof DASHBOARD_COLLECTIONS.INBOX_DRAFTS,
  field: string,
  inboxId: string,
): Promise<number> => {
  const { total } = await store.list(collection, {
    workspaceId: actor.workspaceId,
    filters: { [field]: inboxId },
    limit: 1,
    offset: 0,
  })
  return total
}

export const inboxShown = async (
  context: DashboardContext,
  inbox: DashboardInboxRow,
): Promise<DashboardInboxShown> => {
  const { INBOX_THREADS, INBOX_DRAFTS } = DASHBOARD_COLLECTIONS
  const [unread, drafts, domain] = await Promise.all([
    totalIn(context, INBOX_THREADS, DASHBOARD_THREAD_WAITING_FIELD, inbox.id),
    totalIn(context, INBOX_DRAFTS, DASHBOARD_DRAFT_OPEN_FIELD, inbox.id),
    domainNamed(context.store, inbox.workspaceId, inbox.domain),
  ])
  return {
    unread,
    drafts,
    domainId: domain?.id ?? null,
    receiving: receivingRecordOf(domain)?.status === DASHBOARD_DOMAIN_STATUSES.VERIFIED,
  }
}

const refuseForeignNames = async (
  { store, actor }: DashboardContext,
  fromName: string | null | undefined,
  early = false,
): Promise<void> => {
  const names = [...(fromName ?? '').matchAll(DASHBOARD_INBOX_NAMED_DOMAIN)].map(([, domain]) =>
    (domain ?? '').toLowerCase(),
  )
  if (names.length === 0) return
  const wanted = [...new Set(names)]
  const own = await store.rows(DASHBOARD_COLLECTIONS.DOMAINS, {
    workspaceId: actor.workspaceId,
    filters: early ? {} : { status: DASHBOARD_DOMAIN_STATUSES.VERIFIED },
    among: { name: wanted },
    limit: wanted.length,
    offset: 0,
  })
  if (own.length < wanted.length) throw invalidBecause(DASHBOARD_INBOX_NAMED_FOREIGN)
}

const refuseDomain = async ({ store, actor }: DashboardContext, address: string): Promise<void> => {
  const domain = await domainNamed(store, actor.workspaceId, senderDomainName(address))
  if (domain?.status !== DASHBOARD_DOMAIN_STATUSES.VERIFIED || !receivingRecordOf(domain)) {
    throw refused(DASHBOARD_REFUSALS.INBOX_DOMAIN)
  }
}

const refuseWhenMany = async ({ store, actor }: DashboardContext): Promise<void> => {
  const { total } = await store.list(DASHBOARD_COLLECTIONS.INBOXES, {
    workspaceId: actor.workspaceId,
    limit: 1,
    offset: 0,
  })
  if (total >= DASHBOARD_INBOXES_MAX) throw refused(DASHBOARD_REFUSALS.INBOX_LIMIT)
}

export const listInboxes = async (
  context: DashboardContext,
  input: z.output<typeof pageInput>,
) => {
  refuseSandbox(context)
  const [waiting, page] = await Promise.all([
    context.store.counts(DASHBOARD_COLLECTIONS.INBOX_THREADS, DASHBOARD_THREAD_WAITING_FIELD, {
      workspaceId: context.actor.workspaceId,
    }),
    pageOf(context, DASHBOARD_COLLECTIONS.INBOXES, input, {}, (row) => row),
  ])
  const unread = new Map(waiting.map(({ value, total }) => [value, total]))
  return { ...page, data: page.data.map((row) => inboxSummaryOf(row, unread.get(row.id) ?? 0)) }
}

export const getInbox = async (context: DashboardContext, input: z.output<typeof byInbox>) => {
  const inbox = await inboxNamed(context, input.id)
  return inboxViewOf(inbox, await inboxShown(context, inbox))
}

export const inboxAdded = async (
  context: DashboardContext,
  input: z.output<typeof inboxCreateInput>,
  { labels, agent, early }: DashboardInboxStart,
) => {
  refuseSandbox(context)
  const { store, ports, actor } = context
  const { workspaceId } = actor
  const [taken] = await Promise.all([
    inboxAt(store, workspaceId, input.address),
    early ? null : refuseDomain(context, input.address),
    refuseWhenMany(context),
    refuseForeignNames(context, input.fromName, early),
  ])
  if (taken) throw refused(DASHBOARD_REFUSALS.INBOX_TAKEN)
  const now = ports.now()
  const made: DashboardInboxRow = {
    id: ports.id(DASHBOARD_ID_PREFIXES.INBOX),
    workspaceId,
    createdAt: now,
    updatedAt: now,
    address: input.address,
    domain: senderDomainName(input.address),
    name: input.name ?? input.address,
    fromName: input.fromName || null,
    agent,
    labels,
    editedAt: now,
    lastReceivedAt: null,
  }
  await store.insert(DASHBOARD_COLLECTIONS.INBOXES, made)
  const first = await inboxAt(store, workspaceId, input.address)
  if (first && first.id !== made.id) {
    await store.remove(DASHBOARD_COLLECTIONS.INBOXES, workspaceId, made.id)
    throw refused(DASHBOARD_REFUSALS.INBOX_TAKEN)
  }
  const shown = await inboxShown(context, made)
  await inboxTold(
    tellerOf(context),
    DASHBOARD_WEBHOOK_EVENTS.INBOX_CREATED,
    made,
    authorOf(context).source,
    shown,
  )
  return inboxViewOf(made, shown)
}

export const createInbox = (
  context: DashboardContext,
  input: z.output<typeof inboxCreateInput>,
) => inboxAdded(context, input, DASHBOARD_INBOX_START)

const agentAfter = (
  held: DashboardInboxAgent,
  given: z.output<typeof inboxAgentInput> | undefined,
): DashboardInboxAgent => ({
  instructions: given?.instructions === undefined ? held.instructions : given.instructions,
  tone: given?.tone === undefined ? held.tone : given.tone,
  actions: given?.actions ?? held.actions,
})

export const updateInbox = async (
  context: DashboardContext,
  { id, name, fromName, agent }: z.output<typeof inboxUpdateInput>,
) => {
  const { store, ports } = context
  const [known] = await Promise.all([
    inboxNamed(context, id),
    refuseForeignNames(context, fromName),
  ])
  const { workspaceId } = known
  if (agent && !ports.model && agentWorks({ agent: agentAfter(known.agent, agent) })) {
    throw refused(DASHBOARD_REFUSALS.WRITING_OFF)
  }
  const changed = await changedRow(store, DASHBOARD_COLLECTIONS.INBOXES, {
    known,
    read: () => store.get(DASHBOARD_COLLECTIONS.INBOXES, workspaceId, known.id),
    change: (row) => {
      const now = ports.now()
      return {
        ...row,
        updatedAt: now,
        editedAt: now,
        name: name ?? row.name,
        fromName: fromName === undefined ? row.fromName : fromName || null,
        agent: agentAfter(row.agent, agent),
      }
    },
  })
  if (!changed) throw notFound(DASHBOARD_OBJECTS.INBOX, id)
  const shown = await inboxShown(context, changed.after)
  await inboxTold(
    tellerOf(context),
    DASHBOARD_WEBHOOK_EVENTS.INBOX_UPDATED,
    changed.after,
    authorOf(context).source,
    shown,
  )
  return inboxViewOf(changed.after, shown)
}

export const removeInbox = async (context: DashboardContext, input: z.output<typeof byInbox>) => {
  const { store, ports } = context
  const inbox = await inboxNamed(context, input.id)
  if (await inboxErased(store, ports, inbox)) {
    await inboxTold(
      tellerOf(context),
      DASHBOARD_WEBHOOK_EVENTS.INBOX_DELETED,
      inbox,
      authorOf(context).source,
    )
  }
  return removedOf(DASHBOARD_OBJECTS.INBOX, inbox.id)
}

export const inboxesCreate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.INBOXES,
  call: DASHBOARD_CALLS.CREATE,
  title: 'Create inbox',
  description:
    'Gives one address of yours a shared inbox. From then on its mail is kept as threads, with labels, notes, drafts and a member who takes care of each. Mail that came before stays where it is.',
  ask: 'Create an inbox for sales@mail.example.com called Sales.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.EMAILS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_INBOXES },
  input: inboxCreateInput,
  output: inboxView,
  sample: { address: 'sales@mail.example.com', name: 'Sales', fromName: 'Acme Sales' },
  run: createInbox,
})

export const inboxesList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.INBOXES,
  call: DASHBOARD_CALLS.LIST,
  title: 'List inboxes',
  description: 'The inboxes of the workspace, newest first, with how many threads are unread in each.',
  ask: 'Which of our inboxes have unread mail?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.EMAILS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_INBOXES },
  input: pageInput,
  output: listOf(inboxSummary),
  sample: {},
  run: listInboxes,
})

export const inboxesGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.INBOXES,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve inbox',
  description: 'One inbox with its labels and its agent.',
  ask: 'Which labels does support@mail.example.com have?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.EMAILS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_INBOX },
  input: byInbox,
  output: inboxView,
  sample: { id: 'inb_01' },
  run: getInbox,
})

export const inboxesUpdate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.INBOXES,
  call: DASHBOARD_CALLS.UPDATE,
  title: 'Update inbox',
  description:
    'Changes the name, the sender name or the agent of an inbox. The address stays: make another inbox for another address.',
  ask: 'Let the agent of the inbox inb_01 label new mail and draft answers.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.EMAILS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_INBOX },
  input: inboxUpdateInput,
  output: inboxView,
  sample: { id: 'inb_01', fromName: 'Acme Help' },
  run: updateInbox,
})

export const inboxesRemove = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.INBOXES,
  call: DASHBOARD_CALLS.REMOVE,
  title: 'Delete inbox',
  description:
    'Deletes an inbox for good, with its threads, labels, notes and drafts and the files that were sent from it. The emails themselves stay among the sent and the received ones, and new mail to the address is still received.',
  ask: 'Delete the inbox inb_01.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.EMAILS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_INBOX },
  input: byInbox,
  output: removedView,
  sample: { id: 'inb_01' },
  run: removeInbox,
})
