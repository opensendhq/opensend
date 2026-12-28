import {
  DASHBOARD_ASSIGNEE_NOBODY,
  DASHBOARD_INBOX_ADDRESS_MARK,
} from '#api/constants/dashboard-inboxes'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_IMPORT_RESOURCES,
  DASHBOARD_MEMBER_STATUSES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { forbidden, notFound, refused } from '#api/lib/dashboard/errors'
import { importedIdOf } from '#api/lib/dashboard/import-refs'
import { refuseSandbox } from '#api/lib/dashboard/inbound'
import { inboxAt, threadAt } from '#api/lib/dashboard/inbox-rows'
import { bareAddressOf } from '#api/lib/dashboard/mail-address'
import type {
  DashboardContext,
  DashboardDomainRow,
  DashboardMemberRow,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardInboxLabel,
  DashboardInboxRow,
  DashboardInboxThreadRow,
} from '#api/types/interfaces/dashboard-inboxes'

const inboxWithId = async (
  store: DashboardStore,
  workspaceId: string,
  id: string,
): Promise<DashboardInboxRow | null> => {
  const { INBOXES } = DASHBOARD_COLLECTIONS
  const row = await store.get(INBOXES, workspaceId, id)
  if (row) return row
  const imported = await importedIdOf(store, workspaceId, DASHBOARD_IMPORT_RESOURCES.INBOXES, id)
  return imported ? store.get(INBOXES, workspaceId, imported) : null
}

export const inboxNamed = async (
  context: DashboardContext,
  key: string,
): Promise<DashboardInboxRow> => {
  refuseSandbox(context)
  const { store, actor } = context
  const row = key.includes(DASHBOARD_INBOX_ADDRESS_MARK)
    ? await inboxAt(store, actor.workspaceId, bareAddressOf(key))
    : await inboxWithId(store, actor.workspaceId, key)
  if (!row) throw notFound(DASHBOARD_OBJECTS.INBOX, key)
  return row
}

export const threadNamed = async (
  context: DashboardContext,
  id: string,
): Promise<DashboardInboxThreadRow> => {
  refuseSandbox(context)
  const row = await threadAt(context.store, context.actor.workspaceId, id)
  if (!row) throw notFound(DASHBOARD_OBJECTS.THREAD, id)
  return row
}

export const refuseUnlessReading = ({ actor }: DashboardContext): void => {
  if (!actor.scopes.includes(DASHBOARD_SCOPES.EMAILS_READ)) throw forbidden()
}

export const inboxOfThread = async (
  { store }: DashboardContext,
  thread: DashboardInboxThreadRow,
): Promise<DashboardInboxRow> => {
  const row = await store.get(DASHBOARD_COLLECTIONS.INBOXES, thread.workspaceId, thread.inboxId)
  if (!row) throw notFound(DASHBOARD_OBJECTS.THREAD, thread.id)
  return row
}

export const labelNamed = (
  labels: readonly DashboardInboxLabel[],
  key: string,
): DashboardInboxLabel | null =>
  labels.find(({ id }) => id === key) ??
  labels.find(({ name }) => name.toLowerCase() === key.trim().toLowerCase()) ??
  null

export const labelIdsOf = (
  labels: readonly DashboardInboxLabel[],
  keys: readonly string[],
): string[] =>
  keys.map((key) => {
    const label = labelNamed(labels, key)
    if (!label) throw refused(DASHBOARD_REFUSALS.LABEL_MISSING)
    return label.id
  })

const memberAt = async (
  store: DashboardStore,
  workspaceId: string,
  key: string,
): Promise<DashboardMemberRow | null> => {
  if (!key.includes(DASHBOARD_INBOX_ADDRESS_MARK)) {
    return store.get(DASHBOARD_COLLECTIONS.MEMBERS, workspaceId, key)
  }
  const [found] = await store.rows(DASHBOARD_COLLECTIONS.MEMBERS, {
    workspaceId,
    filters: { email: bareAddressOf(key) },
    limit: 1,
    offset: 0,
  })
  return found ?? null
}

export const assigneeNamed = async (
  { store, actor }: DashboardContext,
  key: string | null,
): Promise<string> => {
  if (!key || key === DASHBOARD_ASSIGNEE_NOBODY) return ''
  const member = await memberAt(store, actor.workspaceId, key)
  if (member?.status !== DASHBOARD_MEMBER_STATUSES.ACTIVE) {
    throw refused(DASHBOARD_REFUSALS.ASSIGNEE_MISSING)
  }
  return member.id
}

export const domainNamed = async (
  store: DashboardStore,
  workspaceId: string,
  name: string,
): Promise<DashboardDomainRow | null> => {
  const [row] = await store.rows(DASHBOARD_COLLECTIONS.DOMAINS, {
    workspaceId,
    filters: { name },
    limit: 1,
    offset: 0,
  })
  return row ?? null
}
