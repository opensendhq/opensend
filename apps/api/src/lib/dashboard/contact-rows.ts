import {
  DASHBOARD_CHANGED_DATA_KEY,
  DASHBOARD_CONTACT_EMAIL_FIELD,
  DASHBOARD_CONTACT_PROPERTIES_MAX,
  DASHBOARD_SYSTEM_EVENTS,
} from '#api/constants/dashboard-automations'
import {
  DASHBOARD_FIRST_NAME_KEY,
  DASHBOARD_LAST_NAME_KEY,
} from '#api/constants/dashboard-broadcasts'
import {
  DASHBOARD_EMAIL_AT,
  DASHBOARD_LIMIT_IDS,
  DASHBOARD_USAGE_FIELD,
} from '#api/constants/dashboard'
import {
  DASHBOARD_CONTACT_ID_LENGTH,
  DASHBOARD_CONTACT_ID_SALT,
  DASHBOARD_MEMBER_CHUNK,
  dashboardMembershipId,
} from '#api/constants/dashboard-people'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_CONTACT_STATUSES,
  DASHBOARD_ID_PREFIXES,
} from '#api/constants/dashboard-sets'
import { DASHBOARD_SQL_FIND_MAX } from '#api/constants/dashboard-sql'
import { changedRow } from '#api/lib/dashboard/changed-row'
import { contactsCounted } from '#api/lib/dashboard/limit-notices'
import { contactTold } from '#api/lib/dashboard/people-hooks'
import { planLimitsOf, withServerLimits } from '#api/lib/dashboard/plan-usage'
import { dashboardHash } from '#api/lib/dashboard/ports'
import type {
  DashboardContactChange,
  DashboardSignal,
} from '#api/types/interfaces/dashboard-automations'
import type {
  DashboardContactWrite,
  DashboardMembersPage,
  DashboardMembersQuery,
  DashboardMembershipRow,
} from '#api/types/interfaces/dashboard-people'
import type { DashboardTeller } from '#api/types/interfaces/dashboard-teller'
import type { DashboardUnsubscribeReason } from '#api/types/types/dashboard-people'
import type { DashboardSystemEvent } from '#api/types/types/dashboard-automations'
import type {
  DashboardContactRow,
  DashboardPorts,
  DashboardRowRevision,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardContactStatus } from '#api/types/types/dashboard-sets'

export const contactCounter = (status: DashboardContactStatus): string =>
  status === DASHBOARD_CONTACT_STATUSES.SUBSCRIBED ? 'subscribed' : 'unsubscribed'

export const contactIdOf = async (workspaceId: string, email: string): Promise<string> => {
  const hash = await dashboardHash(
    `${DASHBOARD_CONTACT_ID_SALT}${workspaceId}\n${email.trim().toLowerCase()}`,
  )
  return `${DASHBOARD_ID_PREFIXES.CONTACT}_${hash.slice(0, DASHBOARD_CONTACT_ID_LENGTH)}`
}

export const countContacts = (
  store: DashboardStore,
  now: number,
  workspaceId: string,
  audienceId: string,
  change: Record<string, number>,
) =>
  store.adjust(DASHBOARD_COLLECTIONS.AUDIENCES, workspaceId, audienceId, { at: now, add: change })

export const countPeople = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
  change: number,
  ports: DashboardPorts | null = null,
): Promise<boolean> => {
  if (change === 0) return false
  const counted = await store.adjust(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId, {
    at: now,
    add: { [`${DASHBOARD_USAGE_FIELD}.${DASHBOARD_LIMIT_IDS.CONTACTS}`]: change },
  })
  if (counted && ports && change > 0) await contactsCounted(store, ports, workspaceId, change)
  return counted
}

export const membershipOf = (
  contact: DashboardContactRow,
  audienceId: string,
  now: number,
): DashboardMembershipRow => ({
  id: dashboardMembershipId(audienceId, contact.id),
  workspaceId: contact.workspaceId,
  createdAt: now,
  updatedAt: now,
  audienceId,
  contactId: contact.id,
  email: contact.email,
  firstName: contact.firstName,
  lastName: contact.lastName,
  status: contact.status,
})

const propertiesAfter = (
  held: DashboardContactRow['properties'],
  changes: DashboardContactChange['properties'],
): DashboardContactRow['properties'] => {
  const next = { ...held }
  for (const [name, value] of Object.entries(changes ?? {})) {
    if (value === null) delete next[name]
    else next[name] = value
  }
  return next
}

export const propertiesFit = (
  held: DashboardContactRow['properties'],
  changes: DashboardContactChange['properties'],
): boolean =>
  Object.keys(propertiesAfter(held, changes) ?? {}).length <= DASHBOARD_CONTACT_PROPERTIES_MAX

export const mergedProperties = (
  held: DashboardContactRow['properties'],
  changes: DashboardContactChange['properties'],
): DashboardContactRow['properties'] =>
  Object.fromEntries(
    Object.entries(propertiesAfter(held, changes) ?? {}).slice(0, DASHBOARD_CONTACT_PROPERTIES_MAX),
  )

export const mergedTopics = (
  held: DashboardContactRow['topics'],
  changes: DashboardContactChange['topics'],
): DashboardContactRow['topics'] => {
  const next = { ...held }
  for (const [id, choice] of Object.entries(changes ?? {})) {
    if (choice === null) delete next[id]
    else next[id] = choice
  }
  return next
}

export const contactChangesOf = (
  before: DashboardContactRow,
  after: DashboardContactRow,
): string[] => [
  ...(before.firstName === after.firstName ? [] : [DASHBOARD_FIRST_NAME_KEY]),
  ...(before.lastName === after.lastName ? [] : [DASHBOARD_LAST_NAME_KEY]),
  ...[
    ...new Set([...Object.keys(before.properties ?? {}), ...Object.keys(after.properties ?? {})]),
  ].filter((key) => before.properties?.[key] !== after.properties?.[key]),
]

export const contactSignal = (
  contact: DashboardContactRow,
  name: DashboardSystemEvent,
  audienceId: string | null,
  data: Record<string, unknown>,
  depth: number,
): DashboardSignal => ({
  workspaceId: contact.workspaceId,
  name,
  email: contact.email,
  contactId: contact.id,
  audienceId,
  data,
  depth,
})

export const contactSignalsOf = (
  before: DashboardContactRow,
  after: DashboardContactRow,
  depth: number,
): DashboardSignal[] => {
  const changed = contactChangesOf(before, after)
  return [
    ...(after.status === before.status
      ? []
      : [
          contactSignal(
            after,
            after.status === DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED
              ? DASHBOARD_SYSTEM_EVENTS.CONTACT_UNSUBSCRIBED
              : DASHBOARD_SYSTEM_EVENTS.CONTACT_SUBSCRIBED,
            null,
            {},
            depth,
          ),
        ]),
    ...(changed.length > 0
      ? [
          contactSignal(
            after,
            DASHBOARD_SYSTEM_EVENTS.CONTACT_UPDATED,
            null,
            { [DASHBOARD_CHANGED_DATA_KEY]: changed },
            depth,
          ),
        ]
      : []),
  ]
}

const membershipsOf = (
  store: DashboardStore,
  contact: DashboardContactRow,
): Promise<DashboardMembershipRow[]> =>
  contact.audienceIds.length === 0
    ? Promise.resolve([])
    : store.getMany(
        DASHBOARD_COLLECTIONS.MEMBERSHIPS,
        contact.workspaceId,
        contact.audienceIds.map((audienceId) => dashboardMembershipId(audienceId, contact.id)),
      )

const unsubscribeReasonAfter = (
  row: DashboardContactRow,
  status: DashboardContactStatus,
  change: DashboardContactWrite,
): DashboardUnsubscribeReason | null => {
  if (status === DASHBOARD_CONTACT_STATUSES.SUBSCRIBED) return null
  if (change.unsubscribeReason !== undefined) return change.unsubscribeReason
  return status === row.status ? (row.unsubscribeReason ?? null) : null
}

const rewritten = (
  store: DashboardStore,
  row: DashboardContactRow,
  change: (held: DashboardContactRow) => DashboardContactRow,
): Promise<DashboardRowRevision<DashboardContactRow> | null> =>
  changedRow(store, DASHBOARD_COLLECTIONS.CONTACTS, {
    known: row,
    read: () => store.get(DASHBOARD_COLLECTIONS.CONTACTS, row.workspaceId, row.id),
    change,
    held: ({ status }) => ({ status }),
  })

const membershipsFollowed = async (
  store: DashboardStore,
  now: number,
  { before: row, after: saved }: DashboardRowRevision<DashboardContactRow>,
): Promise<void> => {
  const renamed = saved.firstName !== row.firstName || saved.lastName !== row.lastName
  if (!renamed && saved.status === row.status) return
  const held = await membershipsOf(store, row)
  if (held.length === 0) return
  await store.replaceMany(
    DASHBOARD_COLLECTIONS.MEMBERSHIPS,
    held.map((membership) => ({
      ...membership,
      updatedAt: now,
      firstName: saved.firstName,
      lastName: saved.lastName,
      status: saved.status === row.status ? membership.status : saved.status,
    })),
  )
  if (saved.status === row.status) return
  for (const membership of held) {
    await countContacts(store, now, row.workspaceId, membership.audienceId, {
      [contactCounter(row.status)]: -1,
      [contactCounter(saved.status)]: 1,
    })
  }
}

const contactAfter = (
  row: DashboardContactRow,
  change: DashboardContactWrite,
  now: number,
): DashboardContactRow => {
  const status = change.status ?? row.status
  const left = status === DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED ? now : null
  return {
    ...row,
    updatedAt: now,
    firstName: change.firstName ?? row.firstName,
    lastName: change.lastName ?? row.lastName,
    status,
    unsubscribedAt: status === row.status ? row.unsubscribedAt : left,
    unsubscribeReason: unsubscribeReasonAfter(row, status, change),
    properties: mergedProperties(row.properties ?? {}, change.properties),
    topics: mergedTopics(row.topics ?? {}, change.topics),
  }
}

export const changeContact = async (
  store: DashboardStore,
  now: number,
  row: DashboardContactRow,
  change: DashboardContactWrite,
  teller: DashboardTeller | null,
): Promise<DashboardRowRevision<DashboardContactRow> | null> => {
  const revision = await rewritten(store, row, (held) => contactAfter(held, change, now))
  if (!revision) return null
  await membershipsFollowed(store, now, revision)
  await contactTold(teller, revision.before, revision.after)
  return revision
}

export const unsubscribeContact = (
  store: DashboardStore,
  now: number,
  row: DashboardContactRow,
  teller: DashboardTeller | null,
): Promise<DashboardRowRevision<DashboardContactRow> | null> =>
  row.status === DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED
    ? Promise.resolve(null)
    : changeContact(store, now, row, { status: DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED }, teller)

const membershipDropped = async (
  store: DashboardStore,
  now: number,
  contact: DashboardContactRow,
  audienceId: string,
): Promise<void> => {
  const removed = await store.remove(
    DASHBOARD_COLLECTIONS.MEMBERSHIPS,
    contact.workspaceId,
    dashboardMembershipId(audienceId, contact.id),
  )
  if (!removed) return
  await countContacts(store, now, contact.workspaceId, audienceId, {
    contacts: -1,
    [contactCounter(contact.status)]: -1,
  })
}

export const joinAudience = async (
  store: DashboardStore,
  now: number,
  contact: DashboardContactRow,
  audienceId: string,
  teller: DashboardTeller | null,
): Promise<DashboardContactRow | null> => {
  const added = await store.insert(
    DASHBOARD_COLLECTIONS.MEMBERSHIPS,
    membershipOf(contact, audienceId, now),
  )
  if (added) {
    await countContacts(store, now, contact.workspaceId, audienceId, {
      contacts: 1,
      [contactCounter(contact.status)]: 1,
    })
  }
  if (contact.audienceIds.includes(audienceId)) return contact
  const revision = await rewritten(store, contact, (held) => ({
    ...held,
    updatedAt: now,
    audienceIds: [...new Set([...held.audienceIds, audienceId])],
  }))
  if (!revision) {
    await membershipDropped(store, now, contact, audienceId)
    return null
  }
  await contactTold(teller, revision.before, revision.after)
  return revision.after
}

export const leaveAudience = async (
  store: DashboardStore,
  now: number,
  contact: DashboardContactRow,
  audienceId: string,
  teller: DashboardTeller | null,
): Promise<DashboardContactRow | null> => {
  await membershipDropped(store, now, contact, audienceId)
  if (!contact.audienceIds.includes(audienceId)) return contact
  const revision = await rewritten(store, contact, (held) => ({
    ...held,
    updatedAt: now,
    audienceIds: held.audienceIds.filter((id) => id !== audienceId),
  }))
  if (!revision) return null
  await contactTold(teller, revision.before, revision.after)
  return revision.after
}

export const placeContact = async (
  store: DashboardStore,
  row: DashboardContactRow,
  teller: DashboardTeller | null,
): Promise<DashboardContactRow | null> => {
  const fresh = await store.insert(DASHBOARD_COLLECTIONS.CONTACTS, row)
  if (!fresh) return null
  await countPeople(store, row.updatedAt, row.workspaceId, 1, teller?.ports ?? null)
  for (const audienceId of row.audienceIds) {
    const added = await store.insert(
      DASHBOARD_COLLECTIONS.MEMBERSHIPS,
      membershipOf(row, audienceId, row.updatedAt),
    )
    if (added) {
      await countContacts(store, row.updatedAt, row.workspaceId, audienceId, {
        contacts: 1,
        [contactCounter(row.status)]: 1,
      })
    }
  }
  await contactTold(teller, null, row)
  return row
}

export const dropContact = async (
  store: DashboardStore,
  now: number,
  row: DashboardContactRow,
  teller: DashboardTeller | null,
): Promise<void> => {
  const removed = await store.remove(DASHBOARD_COLLECTIONS.CONTACTS, row.workspaceId, row.id)
  if (removed) await countPeople(store, now, row.workspaceId, -1)
  for (const audienceId of row.audienceIds) {
    await membershipDropped(store, now, row, audienceId)
  }
  if (removed) await contactTold(teller, row, null)
}

export const contactByEmail = async (
  store: DashboardStore,
  workspaceId: string,
  email: string,
): Promise<DashboardContactRow | null> => {
  const address = email.trim().toLowerCase()
  if (!address) return null
  const direct = await store.get(
    DASHBOARD_COLLECTIONS.CONTACTS,
    workspaceId,
    await contactIdOf(workspaceId, address),
  )
  if (direct) return direct
  const found = await store.findMany(
    DASHBOARD_COLLECTIONS.CONTACTS,
    DASHBOARD_CONTACT_EMAIL_FIELD,
    address,
  )
  const own = found.find((row) => row.workspaceId === workspaceId)
  if (own || found.length < DASHBOARD_SQL_FIND_MAX) return own ?? null
  const scanned = await store.list(DASHBOARD_COLLECTIONS.CONTACTS, {
    workspaceId,
    filters: { email: address },
    limit: 1,
    offset: 0,
    oldestFirst: true,
  })
  return scanned.rows[0] ?? null
}

export const contactsByEmail = async (
  store: DashboardStore,
  workspaceId: string,
  emails: readonly string[],
): Promise<Map<string, DashboardContactRow>> => {
  const addresses = [...new Set(emails.map((email) => email.trim().toLowerCase()))].filter(Boolean)
  const found = new Map<string, DashboardContactRow>()
  if (addresses.length === 0) return found
  const ids = await Promise.all(addresses.map((address) => contactIdOf(workspaceId, address)))
  const direct = await store.getMany(DASHBOARD_COLLECTIONS.CONTACTS, workspaceId, ids)
  for (const contact of direct) found.set(contact.email.toLowerCase(), contact)
  const absent = addresses.filter((address) => !found.has(address))
  if (absent.length === 0) return found
  const older = await store.held(
    DASHBOARD_COLLECTIONS.CONTACTS,
    workspaceId,
    DASHBOARD_CONTACT_EMAIL_FIELD,
    absent,
  )
  for (const address of older) {
    const contact = await contactByEmail(store, workspaceId, address)
    if (contact) found.set(address, contact)
  }
  return found
}

export const contactNamed = (
  store: DashboardStore,
  workspaceId: string,
  reference: string,
): Promise<DashboardContactRow | null> =>
  reference.includes(DASHBOARD_EMAIL_AT)
    ? contactByEmail(store, workspaceId, reference)
    : store.get(DASHBOARD_COLLECTIONS.CONTACTS, workspaceId, reference)

export const contactIn = async (
  store: DashboardStore,
  workspaceId: string,
  audienceId: string,
  email: string,
): Promise<DashboardContactRow | null> => {
  const contact = await contactByEmail(store, workspaceId, email)
  return contact?.audienceIds.includes(audienceId) ? contact : null
}

export const membersOf = async (
  store: DashboardStore,
  workspaceId: string,
  audienceId: string,
  query: DashboardMembersQuery,
): Promise<DashboardMembersPage> => {
  const page = await store.list(DASHBOARD_COLLECTIONS.MEMBERSHIPS, {
    workspaceId,
    filters: { audienceId, ...(query.status ? { status: query.status } : {}) },
    limit: query.limit,
    offset: query.offset,
    oldestFirst: true,
  })
  const contacts = await store.getMany(
    DASHBOARD_COLLECTIONS.CONTACTS,
    workspaceId,
    page.rows.map((membership) => membership.contactId),
  )
  const byId = new Map(contacts.map((contact) => [contact.id, contact]))
  const placed = page.rows.flatMap((membership, place) => {
    const contact = byId.get(membership.contactId)
    return contact ? [{ contact, place }] : []
  })
  return {
    rows: placed.map((each) => each.contact),
    places: placed.map((each) => each.place),
    total: page.total,
    read: page.rows.length,
  }
}

export const emptyAudience = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
  audienceId: string,
): Promise<number> => {
  let emptied = 0
  for (;;) {
    const page = await store.list(DASHBOARD_COLLECTIONS.MEMBERSHIPS, {
      workspaceId,
      filters: { audienceId },
      limit: DASHBOARD_MEMBER_CHUNK,
      offset: 0,
      oldestFirst: true,
    })
    if (page.rows.length === 0) return emptied
    const contacts = await store.getMany(
      DASHBOARD_COLLECTIONS.CONTACTS,
      workspaceId,
      page.rows.map((membership) => membership.contactId),
    )
    await store.adjustMany(
      DASHBOARD_COLLECTIONS.CONTACTS,
      workspaceId,
      Object.fromEntries(
        contacts.map((contact) => [
          contact.id,
          { at: now, set: { audienceIds: contact.audienceIds.filter((id) => id !== audienceId) } },
        ]),
      ),
    )
    for (const membership of page.rows) {
      await store.remove(DASHBOARD_COLLECTIONS.MEMBERSHIPS, workspaceId, membership.id)
    }
    emptied += page.rows.length
  }
}

export const contactsHeld = async (store: DashboardStore, workspaceId: string): Promise<number> => {
  const workspace = await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)
  return Math.max(0, workspace?.usage[DASHBOARD_LIMIT_IDS.CONTACTS] ?? 0)
}

export const contactRoomLeft = async (store: DashboardStore, workspaceId: string): Promise<boolean> => {
  const workspace = await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)
  const limit = workspace
    ? planLimitsOf(await withServerLimits(store, workspace))[DASHBOARD_LIMIT_IDS.CONTACTS]
    : undefined
  const held = Math.max(0, workspace?.usage[DASHBOARD_LIMIT_IDS.CONTACTS] ?? 0)
  return limit === undefined || held < limit
}
