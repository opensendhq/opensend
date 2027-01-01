import { DASHBOARD_LIMIT_IDS, DASHBOARD_NAME_MAX } from '#api/constants/dashboard'
import {
  DASHBOARD_EVENT_FIELD_TYPES,
  DASHBOARD_PROPERTY_KEY,
  dashboardEventId,
  dashboardMarketingProblem,
} from '#api/constants/dashboard-automations'
import {
  DASHBOARD_TOPIC_CHOICES,
  dashboardMembershipId,
  dashboardPropertyId,
} from '#api/constants/dashboard-people'
import {
  DASHBOARD_IMPORT_ALIAS_SUFFIX,
  DASHBOARD_IMPORT_BAD_ADDRESS,
  DASHBOARD_IMPORT_DETAIL_PAGE,
  DASHBOARD_IMPORT_DRAFTS,
  DASHBOARD_IMPORT_DRAFTS_NAME,
  DASHBOARD_IMPORT_FLOW_GONE,
  DASHBOARD_IMPORT_NO_TOPIC,
  dashboardImportValueNote,
  DASHBOARD_IMPORT_EMAIL_FIELD,
  DASHBOARD_IMPORT_HOOK_NO_SECRET,
  DASHBOARD_IMPORT_INBOX_HERE,
  DASHBOARD_IMPORT_INBOX_MAIL,
  DASHBOARD_IMPORT_INBOX_MAIL_NAME,
  DASHBOARD_IMPORT_INBOX_FORWARD,
  DASHBOARD_IMPORT_INBOX_NO_FORWARD,
  DASHBOARD_IMPORT_INBOX_NO_MODEL,
  DASHBOARD_IMPORT_KEY_NOTE,
  DASHBOARD_IMPORT_LIST_NAME,
  DASHBOARD_IMPORT_NAME_FIELD,
  DASHBOARD_IMPORT_NO_EVENTS,
  DASHBOARD_IMPORT_NO_PROVIDER,
  DASHBOARD_IMPORT_NO_ROOM,
  DASHBOARD_IMPORT_NO_ROOM_NAME,
  DASHBOARD_IMPORT_NO_SEGMENT,
  DASHBOARD_IMPORT_NOTE_JOIN,
  DASHBOARD_IMPORT_NOTES_MAX,
  DASHBOARD_IMPORT_PAGE,
  DASHBOARD_IMPORT_PUBLISH_NOTE,
  DASHBOARD_IMPORT_SENT,
  DASHBOARD_IMPORT_SENT_EVENTS,
  DASHBOARD_IMPORT_SENT_EVENTS_NAME,
  DASHBOARD_IMPORT_SENT_NAME,
  DASHBOARD_IMPORT_SUPPRESSION_PAGE,
  DASHBOARD_IMPORT_URL_FIELD,
  RESEND_REGIONS,
  RESEND_WEBHOOK_EVENTS,
  dashboardImportAliasNote,
  dashboardImportEventsNote,
  dashboardImportInboxDomain,
  dashboardImportInboxNever,
  dashboardImportListLater,
  dashboardImportRegionNote,
  dashboardImportSchemaNote,
  dashboardImportUntrackedNote,
} from '#api/constants/dashboard-imports'
import { DASHBOARD_DNS_WRITABLE_ZONES } from '#api/constants/dashboard-dns'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_CONTACT_STATUSES,
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_ERROR_CODES,
  DASHBOARD_IMPORT_RESOURCES,
  DASHBOARD_REFUSALS,
  DASHBOARD_WEBHOOK_FORMATS,
  DASHBOARD_WEBHOOK_STATUSES,
} from '#api/constants/dashboard-sets'
import { DASHBOARD_WEBHOOK_SVIX_SECRET } from '#api/constants/dashboard-webhooks'
import { valuesOf } from '#api/constants/sets'
import { audiencesCreate } from '#api/lib/dashboard/audiences'
import { automationsCreate } from '#api/lib/dashboard/automations'
import { DASHBOARD_LOOKUP_LANES } from '#api/constants/dashboard-trips'
import { broadcastsCreate } from '#api/lib/dashboard/broadcasts'
import { eventsCreate } from '#api/lib/dashboard/events'
import { resendFlowOf } from '#api/lib/dashboard/import-flow'
import { contactPropertiesCreate, propertiesFitted, propertiesOf } from '#api/lib/dashboard/properties'
import { topicsCreate, topicsOf } from '#api/lib/dashboard/topics'
import type { DashboardTopicChoice } from '#api/types/types/dashboard-people'
import {
  changeContact,
  contactByEmail,
  contactsByEmail,
  contactIdOf,
  contactsHeld,
  countContacts,
  countPeople,
  membershipOf,
  unsubscribeContact,
} from '#api/lib/dashboard/contact-rows'
import { domainsCreate } from '#api/lib/dashboard/domains'
import { emailAddress } from '#api/lib/dashboard/email-input'
import { importRefId } from '#api/lib/dashboard/import-refs'
import { type DashboardError, dashboardErrorOf } from '#api/lib/dashboard/errors'
import { domainNamed } from '#api/lib/dashboard/inbox-access'
import { forwardPlaceFor } from '#api/lib/dashboard/inbox-forwarding'
import { agentWorks } from '#api/lib/dashboard/inbox-join'
import { inboxAt } from '#api/lib/dashboard/inbox-rows'
import { inboxAdded, inboxesCreate } from '#api/lib/dashboard/inboxes'
import { inChunks, inLanes } from '#api/lib/dashboard/lanes'
import { runDashboardMethod } from '#api/lib/dashboard/method'
import { planLimitsOf, withServerLimits } from '#api/lib/dashboard/plan-usage'
import { senderDomainName } from '#api/lib/dashboard/sender'
import { addSuppressions, suppressionsCreate } from '#api/lib/dashboard/suppressions'
import { templatesCreate, templatesPublish } from '#api/lib/dashboard/templates'
import { webhooksCreate, webhooksUpdate } from '#api/lib/dashboard/webhooks'
import type {
  DashboardContactRow,
  DashboardTemplateRow,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardImportCount,
  DashboardImportFlowRefs,
  DashboardImportKnown,
  DashboardImportRefRow,
  DashboardImportRun,
  DashboardSourceAutomation,
  DashboardSourceBroadcast,
  DashboardSourceContact,
  DashboardSourceDomain,
  DashboardSourceEvent,
  DashboardSourceInbox,
  DashboardSourcePage,
  DashboardSourceSegment,
  DashboardSourceSuppression,
  DashboardSourceTemplate,
  DashboardSourceWebhook,
} from '#api/types/interfaces/dashboard-imports'
import type { DashboardEventFieldType } from '#api/types/types/dashboard-automations'
import type { DashboardImportStep } from '#api/types/types/dashboard-imports'
import type {
  DashboardCollection,
  DashboardImportResource,
} from '#api/types/types/dashboard-sets'

const countOf = (run: DashboardImportRun, resource: DashboardImportResource): DashboardImportCount =>
  run.job.report[resource]

const warned = (
  run: DashboardImportRun,
  resource: DashboardImportResource,
  name: string,
  reason: string,
): void => {
  const count = countOf(run, resource)
  if (count.notes.length < DASHBOARD_IMPORT_NOTES_MAX) count.notes.push({ name, reason })
}

const warnedOnce = (
  run: DashboardImportRun,
  resource: DashboardImportResource,
  name: string,
  reason: string,
): void => {
  if (!countOf(run, resource).notes.some((note) => note.name === name)) {
    warned(run, resource, name, reason)
  }
}

const skipped = (
  run: DashboardImportRun,
  resource: DashboardImportResource,
  name: string,
  reason: string,
): void => {
  countOf(run, resource).skipped += 1
  warned(run, resource, name, reason)
}

export const importSpent = (run: DashboardImportRun): boolean =>
  run.budget.calls >= run.budget.callsMax || run.ports.now() >= run.budget.deadline

const refusalOf = (cause: unknown): DashboardError => {
  const error = dashboardErrorOf(cause)
  if (
    error.kind === DASHBOARD_ERROR_CODES.INTERNAL_ERROR ||
    error.kind === DASHBOARD_ERROR_CODES.UNAVAILABLE
  ) {
    throw cause
  }
  return error
}

const refOf = (
  run: DashboardImportRun,
  kind: DashboardImportResource,
  externalId: string,
): Promise<DashboardImportRefRow | null> =>
  run.store.get(
    DASHBOARD_COLLECTIONS.IMPORT_REFS,
    run.job.workspaceId,
    importRefId(run.job.source, kind, externalId),
  )

const remember = async (
  run: DashboardImportRun,
  kind: DashboardImportResource,
  externalId: string,
  localId: string,
): Promise<void> => {
  const { id: importId, report, source, workspaceId } = run.job
  const now = run.ports.now()
  await Promise.all([
    run.store.put(DASHBOARD_COLLECTIONS.IMPORT_REFS, {
      id: importRefId(source, kind, externalId),
      workspaceId,
      createdAt: now,
      updatedAt: now,
      source,
      kind,
      externalId,
      localId,
      importId,
    }),
    run.store.adjust(DASHBOARD_COLLECTIONS.IMPORTS, workspaceId, importId, {
      at: now,
      set: { report },
    }),
  ])
}

const knownOf = async (
  run: DashboardImportRun,
  kind: DashboardImportResource,
  externalId: string,
  collection: DashboardCollection,
): Promise<DashboardImportKnown> => {
  const ref = await refOf(run, kind, externalId)
  const alive =
    ref?.localId && (await run.store.get(collection, run.job.workspaceId, ref.localId))
      ? ref.localId
      : null
  return { done: ref?.importId === run.job.id, localId: alive }
}

const segmentsOf = async (run: DashboardImportRun): Promise<DashboardSourceSegment[]> => {
  run.segments ??= await run.source.segments()
  return run.segments
}

const domainMade = async (
  run: DashboardImportRun,
  domain: DashboardSourceDomain,
  name: string,
): Promise<string> => {
  const resource = DASHBOARD_IMPORT_RESOURCES.DOMAINS
  const region = RESEND_REGIONS[domain.region]
  try {
    run.budget.calls += 1
    const made = await runDashboardMethod(domainsCreate, run.context, {
      name,
      ...(region ? { region } : {}),
      ...(domain.openTracking === null ? {} : { openTracking: domain.openTracking }),
      ...(domain.clickTracking === null ? {} : { clickTracking: domain.clickTracking }),
    })
    countOf(run, resource).created += 1
    if (!region && domain.region && run.ports.domainRegions) {
      warned(run, resource, name, dashboardImportRegionNote(domain.region, made.region))
    }
    if (run.ports.untracked && (domain.openTracking || domain.clickTracking)) {
      warned(run, resource, name, dashboardImportUntrackedNote(run.ports.untracked))
    }
    return made.id
  } catch (cause) {
    skipped(run, resource, name, refusalOf(cause).message)
    return ''
  }
}

const publishOffered = async (
  run: DashboardImportRun,
  name: string,
  domainId: string,
): Promise<void> => {
  const port = run.ports.dns
  if (!port || port.writer || !domainId) return
  const row = await run.store.get(DASHBOARD_COLLECTIONS.DOMAINS, run.job.workspaceId, domainId)
  if (!row?.platformDomainId || row.status === DASHBOARD_DOMAIN_STATUSES.VERIFIED) return
  run.budget.calls += 1
  const reading = await port.zone(row).catch(() => null)
  if (!reading?.zone || !DASHBOARD_DNS_WRITABLE_ZONES.includes(reading.zone)) return
  const count = countOf(run, DASHBOARD_IMPORT_RESOURCES.DOMAINS)
  if (count.notes.length < DASHBOARD_IMPORT_NOTES_MAX) {
    count.notes.push({ name, reason: DASHBOARD_IMPORT_PUBLISH_NOTE, domainId })
  }
}

const domainsStep: DashboardImportStep = async (run, cursor) => {
  const resource = DASHBOARD_IMPORT_RESOURCES.DOMAINS
  const count = countOf(run, resource)
  for (const domain of await run.source.domains()) {
    if (importSpent(run)) return cursor
    const known = await knownOf(run, resource, domain.id, DASHBOARD_COLLECTIONS.DOMAINS)
    if (known.done) continue
    count.found += 1
    const name = domain.name.trim().toLowerCase()
    const held = await run.store.rows(DASHBOARD_COLLECTIONS.DOMAINS, {
      workspaceId: run.job.workspaceId,
      filters: { [DASHBOARD_IMPORT_NAME_FIELD]: name },
      limit: 1,
      offset: 0,
    })
    const local = known.localId ?? held[0]?.id ?? null
    if (local) {
      count.reused += 1
      await remember(run, resource, domain.id, local)
      await publishOffered(run, name, local)
      continue
    }
    const made = await domainMade(run, domain, name)
    await remember(run, resource, domain.id, made)
    await publishOffered(run, name, made)
  }
  return null
}

const inboxMade = async (run: DashboardImportRun, inbox: DashboardSourceInbox): Promise<string> => {
  const resource = DASHBOARD_IMPORT_RESOURCES.INBOXES
  const { address, name, fromName } = inbox
  const domain = senderDomainName(address)
  if (!(await domainNamed(run.store, run.job.workspaceId, domain))) {
    skipped(run, resource, address, dashboardImportInboxDomain(domain))
    return ''
  }
  const { labels, agent, forwarding } = await run.source.inboxSettings(inbox.id)
  const forwards = forwarding && (await forwardPlaceFor(run.context, domain)) !== null
  const createdAt = run.ports.now()
  const start = { agent, early: true, labels: labels.map((label) => ({ ...label, createdAt })) }
  try {
    const made = await runDashboardMethod(
      { ...inboxesCreate, run: (context, input) => inboxAdded(context, input, start) },
      run.context,
      {
        address,
        ...(name ? { name } : {}),
        ...(fromName ? { fromName } : {}),
        ...(forwards ? { forwarding: true } : {}),
      },
    )
    countOf(run, resource).created += 1
    if (forwarding) {
      warned(
        run,
        resource,
        address,
        forwards ? DASHBOARD_IMPORT_INBOX_FORWARD : DASHBOARD_IMPORT_INBOX_NO_FORWARD,
      )
    }
    if (agentWorks({ agent }) && !run.ports.model) {
      warned(run, resource, address, DASHBOARD_IMPORT_INBOX_NO_MODEL)
    }
    return made.id
  } catch (cause) {
    skipped(run, resource, address, refusalOf(cause).message)
    return ''
  }
}

const inboxesStep: DashboardImportStep = async (run, cursor) => {
  const resource = DASHBOARD_IMPORT_RESOURCES.INBOXES
  const { sendsOnly } = run.ports
  const count = countOf(run, resource)
  const page = await run.source.inboxes(cursor.after)
  for (const inbox of page.items) {
    if (importSpent(run)) return cursor
    const known = await knownOf(run, resource, inbox.id, DASHBOARD_COLLECTIONS.INBOXES)
    if (known.done) continue
    count.found += 1
    warnedOnce(
      run,
      resource,
      DASHBOARD_IMPORT_INBOX_MAIL_NAME,
      sendsOnly ? dashboardImportInboxNever(sendsOnly) : DASHBOARD_IMPORT_INBOX_MAIL,
    )
    const held = known.localId
      ? null
      : await inboxAt(run.store, run.job.workspaceId, inbox.address)
    if (held) warned(run, resource, inbox.address, DASHBOARD_IMPORT_INBOX_HERE)
    const local = known.localId ?? held?.id
    if (local) {
      count.reused += 1
      await remember(run, resource, inbox.id, local)
      continue
    }
    await remember(run, resource, inbox.id, await inboxMade(run, inbox))
  }
  return page.next ? { after: page.next, part: cursor.part } : null
}

const suppressedThere = async (
  run: DashboardImportRun,
  after: string | null,
  most: number,
): Promise<DashboardSourcePage<DashboardSourceSuppression>> => {
  const items: DashboardSourceSuppression[] = []
  let next = after
  do {
    const page = await run.source.suppressions(next, Math.min(most, DASHBOARD_IMPORT_PAGE))
    items.push(...page.items)
    next = page.next
  } while (next && items.length < most)
  return { items, next }
}

const suppressedOneByOne = async (run: DashboardImportRun, emails: string[]): Promise<void> => {
  const resource = DASHBOARD_IMPORT_RESOURCES.SUPPRESSIONS
  for (const email of emails) {
    try {
      run.budget.calls += 1
      await runDashboardMethod(suppressionsCreate, run.context, { email })
      countOf(run, resource).created += 1
    } catch (cause) {
      skipped(run, resource, email, refusalOf(cause).message)
    }
  }
}

const suppressedTogether = async (run: DashboardImportRun, emails: string[]): Promise<void> => {
  const resource = DASHBOARD_IMPORT_RESOURCES.SUPPRESSIONS
  const count = countOf(run, resource)
  const addresses: string[] = []
  for (const email of emails) {
    const address = emailAddress.safeParse(email).data?.toLowerCase()
    if (address) addresses.push(address)
    else skipped(run, resource, email, DASHBOARD_IMPORT_BAD_ADDRESS)
  }
  if (addresses.length === 0) return
  try {
    run.budget.calls += 1
    const notAdded = await addSuppressions(run.context, [...new Set(addresses)])
    count.created += addresses.length - notAdded.length
    for (const { email, reason } of notAdded) skipped(run, resource, email, reason)
  } catch (cause) {
    count.skipped += addresses.length
    warnedOnce(run, resource, DASHBOARD_IMPORT_LIST_NAME, refusalOf(cause).message)
  }
}

const suppressionsStep: DashboardImportStep = async (run, cursor) => {
  const resource = DASHBOARD_IMPORT_RESOURCES.SUPPRESSIONS
  const port = run.ports.suppressions
  if (!port) {
    warned(run, resource, DASHBOARD_IMPORT_LIST_NAME, DASHBOARD_IMPORT_NO_PROVIDER)
    return null
  }
  const { together } = port
  const { items, next } = await suppressedThere(
    run,
    cursor.after,
    together ? Math.max(together.most, DASHBOARD_IMPORT_PAGE) : DASHBOARD_IMPORT_SUPPRESSION_PAGE,
  )
  const count = countOf(run, resource)
  const later = next ? { after: next, part: cursor.part } : null
  const closed = items.length > 0 ? await port.closed?.() : null
  if (closed) {
    count.found += items.length
    count.skipped += items.length
    warnedOnce(run, resource, DASHBOARD_IMPORT_LIST_NAME, dashboardImportListLater(closed))
    return later
  }
  let last: string | null = null
  for (const some of inChunks(items, together?.most ?? DASHBOARD_IMPORT_SUPPRESSION_PAGE)) {
    if (last && importSpent(run)) return { after: last, part: cursor.part }
    const emails = some.map(({ email }) => email)
    await (together ? suppressedTogether : suppressedOneByOne)(run, emails)
    count.found += emails.length
    last = some.at(-1)?.id ?? null
  }
  return later
}

const audiencesStep: DashboardImportStep = async (run) => {
  const resource = DASHBOARD_IMPORT_RESOURCES.AUDIENCES
  const count = countOf(run, resource)
  const existing = await run.store.rows(DASHBOARD_COLLECTIONS.AUDIENCES, {
    workspaceId: run.job.workspaceId,
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })
  const named = new Map(existing.map((row) => [row.name.trim().toLowerCase(), row.id]))
  for (const segment of await segmentsOf(run)) {
    const known = await knownOf(run, resource, segment.id, DASHBOARD_COLLECTIONS.AUDIENCES)
    if (known.done) continue
    count.found += 1
    const local = known.localId ?? named.get(segment.name.toLowerCase()) ?? null
    if (local) {
      count.reused += 1
      await remember(run, resource, segment.id, local)
      continue
    }
    try {
      const made = await runDashboardMethod(audiencesCreate, run.context, { name: segment.name })
      named.set(segment.name.toLowerCase(), made.id)
      count.created += 1
      await remember(run, resource, segment.id, made.id)
    } catch (cause) {
      skipped(run, resource, segment.name, refusalOf(cause).message)
      await remember(run, resource, segment.id, '')
    }
  }
  return null
}

const contactRoom = async (run: DashboardImportRun): Promise<number> => {
  const { workspaceId } = run.job
  const workspace = await run.store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)
  const limit = workspace
    ? planLimitsOf(await withServerLimits(run.store, workspace))[DASHBOARD_LIMIT_IDS.CONTACTS]
    : undefined
  return limit === undefined
    ? Number.POSITIVE_INFINITY
    : Math.max(0, limit - (await contactsHeld(run.store, workspaceId)))
}

const addressOf = (contact: DashboardSourceContact): string => contact.email.trim().toLowerCase()

const peoplePlaced = async (
  run: DashboardImportRun,
  contacts: DashboardSourceContact[],
): Promise<boolean> => {
  const resource = DASHBOARD_IMPORT_RESOURCES.CONTACTS
  const count = countOf(run, resource)
  const { workspaceId } = run.job
  count.found += contacts.length
  const valid = contacts.filter((contact) => {
    const fine = emailAddress.safeParse(contact.email).success
    if (!fine) skipped(run, resource, contact.email, DASHBOARD_IMPORT_BAD_ADDRESS)
    return fine
  })
  const now = run.ports.now()
  const rows = await Promise.all(
    valid.map(
      async (contact): Promise<DashboardContactRow> => ({
        id: await contactIdOf(workspaceId, addressOf(contact)),
        workspaceId,
        createdAt: now,
        updatedAt: now,
        email: addressOf(contact),
        firstName: contact.firstName,
        lastName: contact.lastName,
        status: contact.subscribed
          ? DASHBOARD_CONTACT_STATUSES.SUBSCRIBED
          : DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED,
        unsubscribedAt: contact.subscribed ? null : now,
        unsubscribeReason: null,
        properties: {},
        audienceIds: [],
        topics: {},
      }),
    ),
  )
  const here = new Set(
    await run.store.held(
      DASHBOARD_COLLECTIONS.CONTACTS,
      workspaceId,
      DASHBOARD_IMPORT_EMAIL_FIELD,
      rows.map((row) => row.email),
    ),
  )
  const absent = rows.filter((row) => !here.has(row.email))
  const room = await contactRoom(run)
  const taking = absent.slice(0, room)
  if (taking.length < absent.length) {
    count.skipped += absent.length - taking.length
    warnedOnce(run, resource, DASHBOARD_IMPORT_NO_ROOM_NAME, DASHBOARD_IMPORT_NO_ROOM)
  }
  const fresh = new Set(await run.store.insertMany(DASHBOARD_COLLECTIONS.CONTACTS, taking))
  count.created += fresh.size
  count.reused += rows.length - absent.length + (taking.length - fresh.size)
  await countPeople(run.store, now, workspaceId, fresh.size, run.ports)
  await run.store.insertMany(
    DASHBOARD_COLLECTIONS.IMPORT_REFS,
    valid.flatMap((contact, index): DashboardImportRefRow[] => {
      const row = rows[index]
      return row && contact.id && fresh.has(row.id)
        ? [
            {
              id: importRefId(run.job.source, resource, contact.id),
              workspaceId,
              createdAt: now,
              updatedAt: now,
              source: run.job.source,
              kind: resource,
              externalId: contact.id,
              localId: row.id,
              importId: run.job.id,
            },
          ]
        : []
    }),
  )
  const left = rows.filter(
    (row) => row.status === DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED && here.has(row.email),
  )
  const known = await contactsByEmail(
    run.store,
    workspaceId,
    left.map((row) => row.email),
  )
  await inLanes([...known.values()], DASHBOARD_LOOKUP_LANES, (contact) =>
    unsubscribeContact(run.store, now, contact, null),
  )
  return taking.length < absent.length
}

const membersPlaced = async (
  run: DashboardImportRun,
  audienceId: string,
  contacts: DashboardSourceContact[],
): Promise<void> => {
  const { workspaceId } = run.job
  const emails = [...new Set(contacts.map(addressOf))].filter(
    (email) => emailAddress.safeParse(email).success,
  )
  const found = await contactsByEmail(run.store, workspaceId, emails)
  const joining = [...found.values()].filter(
    (contact) => !contact.audienceIds.includes(audienceId),
  )
  if (joining.length === 0) return
  const now = run.ports.now()
  const fresh = new Set(
    await run.store.insertMany(
      DASHBOARD_COLLECTIONS.MEMBERSHIPS,
      joining.map((contact) => membershipOf(contact, audienceId, now)),
    ),
  )
  const there = new Set(
    await run.store.adjustMany(
      DASHBOARD_COLLECTIONS.CONTACTS,
      workspaceId,
      Object.fromEntries(
        joining.map((contact) => [
          contact.id,
          { at: now, set: { audienceIds: [...contact.audienceIds, audienceId] } },
        ]),
      ),
    ),
  )
  await run.store.removeMany(
    DASHBOARD_COLLECTIONS.MEMBERSHIPS,
    workspaceId,
    joining.flatMap(({ id }) => (there.has(id) ? [] : [dashboardMembershipId(audienceId, id)])),
  )
  const added = joining.filter(
    (contact) =>
      there.has(contact.id) && fresh.has(dashboardMembershipId(audienceId, contact.id)),
  )
  if (added.length === 0) return
  const left = added.filter(
    (contact) => contact.status === DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED,
  ).length
  await countContacts(run.store, now, workspaceId, audienceId, {
    contacts: added.length,
    subscribed: added.length - left,
    unsubscribed: left,
  })
}

const contactsStep: DashboardImportStep = async (run, cursor) => {
  if (cursor.part === 0) {
    const page = await run.source.contacts(null, cursor.after)
    const full = await peoplePlaced(run, page.items)
    return page.next && !full ? { after: page.next, part: 0 } : { after: null, part: 1 }
  }
  const segment = (await segmentsOf(run))[cursor.part - 1]
  if (!segment) return null
  const audience = await knownOf(
    run,
    DASHBOARD_IMPORT_RESOURCES.AUDIENCES,
    segment.id,
    DASHBOARD_COLLECTIONS.AUDIENCES,
  )
  if (!audience.localId) return { after: null, part: cursor.part + 1 }
  const page = await run.source.contacts(segment.id, cursor.after)
  await membersPlaced(run, audience.localId, page.items)
  return page.next
    ? { after: page.next, part: cursor.part }
    : { after: null, part: cursor.part + 1 }
}

const propertiesStep: DashboardImportStep = async (run, cursor) => {
  const resource = DASHBOARD_IMPORT_RESOURCES.CONTACT_PROPERTIES
  const count = countOf(run, resource)
  const { workspaceId } = run.job
  if (cursor.part === 0) {
    for (const property of await run.source.properties()) {
      const known = await knownOf(
        run,
        resource,
        property.id,
        DASHBOARD_COLLECTIONS.CONTACT_PROPERTIES,
      )
      if (known.done) continue
      count.found += 1
      const twin = await run.store.get(
        DASHBOARD_COLLECTIONS.CONTACT_PROPERTIES,
        workspaceId,
        dashboardPropertyId(property.key),
      )
      const local = known.localId ?? twin?.id ?? null
      if (local) {
        count.reused += 1
        await remember(run, resource, property.id, local)
        continue
      }
      try {
        const made = await runDashboardMethod(contactPropertiesCreate, run.context, {
          key: property.key,
          type: property.type,
          fallback: property.fallback,
        })
        count.created += 1
        await remember(run, resource, property.id, made.id)
      } catch (cause) {
        skipped(run, resource, property.key, refusalOf(cause).message)
        await remember(run, resource, property.id, '')
      }
    }
    return { after: null, part: 1 }
  }
  const definitions = await propertiesOf(run.store, workspaceId)
  const page = await run.source.contacts(null, cursor.after, DASHBOARD_IMPORT_DETAIL_PAGE)
  let reached = cursor.after
  for (const contact of page.items) {
    if (importSpent(run)) return { after: reached, part: 1 }
    const held = await contactByEmail(run.store, workspaceId, contact.email)
    if (held) {
      const fitted = propertiesFitted(definitions, await run.source.contactValues(contact.id))
      if (fitted.problem) {
        warned(run, resource, contact.email, dashboardImportValueNote(fitted.problem))
      } else if (Object.keys(fitted.values).length > 0) {
        await changeContact(run.store, run.ports.now(), held, { properties: fitted.values }, null)
      }
    }
    reached = contact.id
  }
  return page.next ? { after: reached, part: 1 } : null
}

const topicsStep: DashboardImportStep = async (run, cursor) => {
  const resource = DASHBOARD_IMPORT_RESOURCES.TOPICS
  const count = countOf(run, resource)
  const { workspaceId } = run.job
  if (cursor.part === 0) {
    const named = new Map(
      (await topicsOf(run.store, workspaceId)).map((topic) => [topic.name.toLowerCase(), topic.id]),
    )
    for (const topic of await run.source.topics()) {
      const known = await knownOf(run, resource, topic.id, DASHBOARD_COLLECTIONS.TOPICS)
      if (known.done) continue
      count.found += 1
      const local = known.localId ?? named.get(topic.name.toLowerCase()) ?? null
      if (local) {
        count.reused += 1
        await remember(run, resource, topic.id, local)
        continue
      }
      try {
        const made = await runDashboardMethod(topicsCreate, run.context, {
          name: topic.name,
          description: topic.description,
          defaultSubscription: topic.defaultSubscription,
          visibility: topic.visibility,
        })
        count.created += 1
        await remember(run, resource, topic.id, made.id)
      } catch (cause) {
        skipped(run, resource, topic.name, refusalOf(cause).message)
        await remember(run, resource, topic.id, '')
      }
    }
    return { after: null, part: 1 }
  }
  const here = new Map((await topicsOf(run.store, workspaceId)).map((topic) => [topic.id, topic]))
  const local = new Map<string, string | null>()
  const localOf = async (id: string): Promise<string | null> => {
    if (!local.has(id)) local.set(id, (await refOf(run, resource, id))?.localId || null)
    return local.get(id) ?? null
  }
  const page = await run.source.contacts(null, cursor.after, DASHBOARD_IMPORT_DETAIL_PAGE)
  let reached = cursor.after
  for (const contact of page.items) {
    if (importSpent(run)) return { after: reached, part: 1 }
    const known = await contactByEmail(run.store, workspaceId, contact.email)
    if (known) {
      const said: [string, DashboardTopicChoice][] = []
      for (const [id, choice] of Object.entries(await run.source.contactTopics(contact.id))) {
        const topic = here.get((await localOf(id)) ?? '')
        if (topic && topic.defaultSubscription !== choice) said.push([topic.id, choice])
      }
      const held =
        said.length > 0
          ? await run.store.get(DASHBOARD_COLLECTIONS.CONTACTS, workspaceId, known.id)
          : null
      const chosen = said.filter(
        ([id, choice]) =>
          choice !== DASHBOARD_TOPIC_CHOICES.OPT_IN ||
          held?.topics?.[id] !== DASHBOARD_TOPIC_CHOICES.OPT_OUT,
      )
      if (held && chosen.length > 0) {
        const topics = Object.fromEntries(chosen)
        await changeContact(run.store, run.ports.now(), held, { topics }, null)
      }
    }
    reached = contact.id
  }
  return page.next ? { after: reached, part: 1 } : null
}

const templateMade = async (
  run: DashboardImportRun,
  template: DashboardSourceTemplate,
): Promise<string> => {
  const resource = DASHBOARD_IMPORT_RESOURCES.TEMPLATES
  for (const warning of template.warnings) warned(run, resource, template.name, warning)
  const input = {
    name: template.name,
    subject: template.subject,
    html: template.html,
    ...(template.text === null ? {} : { text: template.text }),
    ...(template.from ? { from: template.from } : {}),
    ...(template.replyTo ? { replyTo: template.replyTo } : {}),
    defaults: template.defaults,
  }
  const aliases = [
    template.alias,
    `${template.alias || template.name}${DASHBOARD_IMPORT_ALIAS_SUFFIX}`,
  ]
  for (const [attempt, alias] of aliases.entries()) {
    try {
      const made = await runDashboardMethod(templatesCreate, run.context, {
        ...input,
        ...(alias ? { alias } : {}),
      })
      if (attempt > 0) {
        warned(
          run,
          resource,
          template.name,
          dashboardImportAliasNote(template.alias || template.name, made.alias),
        )
      }
      if (template.published) {
        await runDashboardMethod(templatesPublish, run.context, { id: made.id })
      }
      countOf(run, resource).created += 1
      return made.id
    } catch (cause) {
      const error = refusalOf(cause)
      if (error.code !== DASHBOARD_REFUSALS.ALIAS_TAKEN || attempt === aliases.length - 1) {
        skipped(run, resource, template.name, error.message)
        return ''
      }
    }
  }
  return ''
}

const templatesStep: DashboardImportStep = async (run, cursor) => {
  const resource = DASHBOARD_IMPORT_RESOURCES.TEMPLATES
  const count = countOf(run, resource)
  const page = await run.source.templates(cursor.after)
  for (const ref of page.items) {
    if (importSpent(run)) return cursor
    const known = await knownOf(run, resource, ref.id, DASHBOARD_COLLECTIONS.TEMPLATES)
    if (known.done) continue
    count.found += 1
    if (known.localId) {
      count.reused += 1
      await remember(run, resource, ref.id, known.localId)
      continue
    }
    const made = await templateMade(run, await run.source.template(ref.id))
    await remember(run, resource, ref.id, made)
  }
  return page.next ? { after: page.next, part: cursor.part } : null
}

const broadcastMade = async (
  run: DashboardImportRun,
  broadcast: DashboardSourceBroadcast,
): Promise<string> => {
  const resource = DASHBOARD_IMPORT_RESOURCES.BROADCASTS
  const audience = broadcast.segmentId
    ? await knownOf(
        run,
        DASHBOARD_IMPORT_RESOURCES.AUDIENCES,
        broadcast.segmentId,
        DASHBOARD_COLLECTIONS.AUDIENCES,
      )
    : null
  if (!audience?.localId) {
    skipped(run, resource, broadcast.name, DASHBOARD_IMPORT_NO_SEGMENT)
    return ''
  }
  for (const warning of broadcast.warnings) warned(run, resource, broadcast.name, warning)
  const topic = broadcast.topicId
    ? await knownOf(
        run,
        DASHBOARD_IMPORT_RESOURCES.TOPICS,
        broadcast.topicId,
        DASHBOARD_COLLECTIONS.TOPICS,
      )
    : null
  if (broadcast.topicId && !topic?.localId) {
    warned(run, resource, broadcast.name, DASHBOARD_IMPORT_NO_TOPIC)
  }
  try {
    const made = await runDashboardMethod(broadcastsCreate, run.context, {
      name: broadcast.name,
      audienceId: audience.localId,
      ...(topic?.localId ? { topicId: topic.localId } : {}),
      subject: broadcast.subject,
      from: broadcast.from,
      ...(broadcast.replyTo ? { replyTo: broadcast.replyTo } : {}),
      ...(broadcast.html === null ? {} : { html: broadcast.html }),
      ...(broadcast.text === null ? {} : { text: broadcast.text }),
    })
    countOf(run, resource).created += 1
    return made.id
  } catch (cause) {
    skipped(run, resource, broadcast.name, refusalOf(cause).message)
    return ''
  }
}

const broadcastsStep: DashboardImportStep = async (run, cursor) => {
  const resource = DASHBOARD_IMPORT_RESOURCES.BROADCASTS
  const { bulkRefusal } = run.ports
  const count = countOf(run, resource)
  const page = await run.source.broadcasts(cursor.after)
  for (const ref of page.items) {
    if (importSpent(run)) return cursor
    const known = await knownOf(run, resource, ref.id, DASHBOARD_COLLECTIONS.BROADCASTS)
    if (known.done) continue
    count.found += 1
    if (known.localId) {
      count.reused += 1
      await remember(run, resource, ref.id, known.localId)
      continue
    }
    if (!ref.draft) {
      count.skipped += 1
      warnedOnce(run, resource, DASHBOARD_IMPORT_SENT_NAME, DASHBOARD_IMPORT_SENT)
      await remember(run, resource, ref.id, '')
      continue
    }
    if (bulkRefusal) warnedOnce(run, resource, DASHBOARD_IMPORT_DRAFTS_NAME, bulkRefusal)
    const made = await broadcastMade(run, await run.source.broadcast(ref.id))
    await remember(run, resource, ref.id, made)
  }
  return page.next ? { after: page.next, part: cursor.part } : null
}

const hookMade = async (run: DashboardImportRun, hook: DashboardSourceWebhook): Promise<string> => {
  const resource = DASHBOARD_IMPORT_RESOURCES.WEBHOOKS
  const wanted = hook.events ?? Object.keys(RESEND_WEBHOOK_EVENTS)
  const events = [...new Set(wanted.flatMap((event) => RESEND_WEBHOOK_EVENTS[event] ?? []))]
  const dropped = wanted.filter((event) => !RESEND_WEBHOOK_EVENTS[event])
  if (events.length === 0) {
    skipped(run, resource, hook.url, DASHBOARD_IMPORT_NO_EVENTS)
    return ''
  }
  const secret =
    hook.secret && DASHBOARD_WEBHOOK_SVIX_SECRET.test(hook.secret) ? hook.secret : null
  try {
    const made = await runDashboardMethod(webhooksCreate, run.context, {
      url: hook.url,
      events,
      format: DASHBOARD_WEBHOOK_FORMATS.RESEND,
      ...(secret ? { secret } : {}),
    })
    if (!secret || !hook.enabled) {
      await runDashboardMethod(webhooksUpdate, run.context, {
        id: made.id,
        status: DASHBOARD_WEBHOOK_STATUSES.DISABLED,
      })
    }
    countOf(run, resource).created += 1
    if (dropped.length > 0) warned(run, resource, hook.url, dashboardImportEventsNote(dropped))
    if (!secret) warned(run, resource, hook.url, DASHBOARD_IMPORT_HOOK_NO_SECRET)
    return made.id
  } catch (cause) {
    skipped(run, resource, hook.url, refusalOf(cause).message)
    return ''
  }
}

const webhooksStep: DashboardImportStep = async (run) => {
  const resource = DASHBOARD_IMPORT_RESOURCES.WEBHOOKS
  const count = countOf(run, resource)
  for (const hook of await run.source.webhooks()) {
    const known = await knownOf(run, resource, hook.id, DASHBOARD_COLLECTIONS.WEBHOOKS)
    if (known.done) continue
    count.found += 1
    const held = await run.store.rows(DASHBOARD_COLLECTIONS.WEBHOOKS, {
      workspaceId: run.job.workspaceId,
      filters: { [DASHBOARD_IMPORT_URL_FIELD]: hook.url },
      limit: 1,
      offset: 0,
    })
    const local = known.localId ?? held[0]?.id ?? null
    if (local) {
      count.reused += 1
      await remember(run, resource, hook.id, local)
      continue
    }
    await remember(run, resource, hook.id, await hookMade(run, hook))
  }
  return null
}

const apiKeysStep: DashboardImportStep = async (run) => {
  const resource = DASHBOARD_IMPORT_RESOURCES.API_KEYS
  for (const key of await run.source.apiKeys()) {
    countOf(run, resource).found += 1
    skipped(run, resource, key.name, DASHBOARD_IMPORT_KEY_NOTE)
  }
  return null
}

const fieldTypeOf = (named: string): DashboardEventFieldType | undefined =>
  valuesOf(DASHBOARD_EVENT_FIELD_TYPES).find((known) => known === named)

const eventMade = async (run: DashboardImportRun, event: DashboardSourceEvent): Promise<string> => {
  const resource = DASHBOARD_IMPORT_RESOURCES.EVENTS
  const label = event.name || event.id
  const schema: Record<string, DashboardEventFieldType> = {}
  const dropped: string[] = []
  for (const [field, named] of Object.entries(event.schema)) {
    const type = fieldTypeOf(named)
    if (type && DASHBOARD_PROPERTY_KEY.test(field)) schema[field] = type
    else dropped.push(field)
  }
  try {
    const made = await runDashboardMethod(eventsCreate, run.context, {
      name: event.name,
      ...(Object.keys(schema).length > 0 ? { schema } : {}),
    })
    countOf(run, resource).created += 1
    if (dropped.length > 0) warned(run, resource, label, dashboardImportSchemaNote(dropped))
    return made.id
  } catch (cause) {
    skipped(run, resource, label, refusalOf(cause).message)
    return ''
  }
}

const eventsStep: DashboardImportStep = async (run, cursor) => {
  const resource = DASHBOARD_IMPORT_RESOURCES.EVENTS
  const count = countOf(run, resource)
  warnedOnce(run, resource, DASHBOARD_IMPORT_SENT_EVENTS_NAME, DASHBOARD_IMPORT_SENT_EVENTS)
  const page = await run.source.events(cursor.after)
  for (const event of page.items) {
    const known = await knownOf(run, resource, event.id, DASHBOARD_COLLECTIONS.EVENTS)
    if (known.done) continue
    count.found += 1
    const twin = event.name
      ? await run.store.get(
          DASHBOARD_COLLECTIONS.EVENTS,
          run.job.workspaceId,
          dashboardEventId(event.name),
        )
      : null
    const local = known.localId ?? twin?.id ?? null
    if (local) {
      count.reused += 1
      await remember(run, resource, event.id, local)
      continue
    }
    await remember(run, resource, event.id, await eventMade(run, event))
  }
  return page.next ? { after: page.next, part: cursor.part } : null
}

const templateHere = async (
  run: DashboardImportRun,
  ref: string,
): Promise<DashboardTemplateRow | null> => {
  const resource = DASHBOARD_IMPORT_RESOURCES.TEMPLATES
  const collection = DASHBOARD_COLLECTIONS.TEMPLATES
  const known = (await knownOf(run, resource, ref, collection)).localId
  const named = known ? null : (await run.source.template(ref)).id
  const local =
    known ?? (named && named !== ref ? (await knownOf(run, resource, named, collection)).localId : null)
  return local ? run.store.get(collection, run.job.workspaceId, local) : null
}

const flowRefs = (run: DashboardImportRun): DashboardImportFlowRefs => {
  const templates = new Map<string, Promise<DashboardTemplateRow | null>>()
  return {
    template: (ref) => {
      const held = templates.get(ref) ?? templateHere(run, ref)
      templates.set(ref, held)
      return held
    },
    audience: async (segmentId) =>
      (
        await knownOf(
          run,
          DASHBOARD_IMPORT_RESOURCES.AUDIENCES,
          segmentId,
          DASHBOARD_COLLECTIONS.AUDIENCES,
        )
      ).localId,
    topic: async (topicId) =>
      (await knownOf(run, DASHBOARD_IMPORT_RESOURCES.TOPICS, topicId, DASHBOARD_COLLECTIONS.TOPICS))
        .localId,
  }
}

const automationMade = async (
  run: DashboardImportRun,
  automation: DashboardSourceAutomation,
  refs: DashboardImportFlowRefs,
): Promise<string> => {
  const resource = DASHBOARD_IMPORT_RESOURCES.AUTOMATIONS
  const flow = await resendFlowOf(automation, refs)
  if (flow.problem) {
    skipped(run, resource, automation.name, flow.problem)
    return ''
  }
  try {
    const made = await runDashboardMethod(automationsCreate, run.context, {
      name: automation.name.slice(0, DASHBOARD_NAME_MAX),
      trigger: flow.trigger,
      steps: flow.steps,
    })
    countOf(run, resource).created += 1
    for (const note of flow.notes) warned(run, resource, automation.name, note)
    return made.id
  } catch (cause) {
    skipped(run, resource, automation.name, refusalOf(cause).message)
    return ''
  }
}

const draftsNoteOf = ({ ports: { bulkRefusal } }: DashboardImportRun): string =>
  bulkRefusal
    ? [DASHBOARD_IMPORT_DRAFTS, dashboardMarketingProblem(bulkRefusal)].join(
        DASHBOARD_IMPORT_NOTE_JOIN,
      )
    : DASHBOARD_IMPORT_DRAFTS

const automationsStep: DashboardImportStep = async (run, cursor) => {
  const resource = DASHBOARD_IMPORT_RESOURCES.AUTOMATIONS
  const count = countOf(run, resource)
  const refs = flowRefs(run)
  const page = await run.source.automations(cursor.after)
  for (const ref of page.items) {
    if (importSpent(run)) return cursor
    const known = await knownOf(run, resource, ref.id, DASHBOARD_COLLECTIONS.AUTOMATIONS)
    if (known.done) continue
    count.found += 1
    warnedOnce(run, resource, DASHBOARD_IMPORT_DRAFTS_NAME, draftsNoteOf(run))
    if (known.localId) {
      count.reused += 1
      await remember(run, resource, ref.id, known.localId)
      continue
    }
    const automation = await run.source.automation(ref.id)
    if (!automation) {
      skipped(run, resource, ref.name, DASHBOARD_IMPORT_FLOW_GONE)
      await remember(run, resource, ref.id, '')
      continue
    }
    await remember(run, resource, ref.id, await automationMade(run, automation, refs))
  }
  return page.next ? { after: page.next, part: cursor.part } : null
}

export const importSteps: Partial<Record<DashboardImportResource, DashboardImportStep>> = {
  [DASHBOARD_IMPORT_RESOURCES.DOMAINS]: domainsStep,
  [DASHBOARD_IMPORT_RESOURCES.INBOXES]: inboxesStep,
  [DASHBOARD_IMPORT_RESOURCES.SUPPRESSIONS]: suppressionsStep,
  [DASHBOARD_IMPORT_RESOURCES.AUDIENCES]: audiencesStep,
  [DASHBOARD_IMPORT_RESOURCES.CONTACTS]: contactsStep,
  [DASHBOARD_IMPORT_RESOURCES.CONTACT_PROPERTIES]: propertiesStep,
  [DASHBOARD_IMPORT_RESOURCES.TOPICS]: topicsStep,
  [DASHBOARD_IMPORT_RESOURCES.TEMPLATES]: templatesStep,
  [DASHBOARD_IMPORT_RESOURCES.BROADCASTS]: broadcastsStep,
  [DASHBOARD_IMPORT_RESOURCES.WEBHOOKS]: webhooksStep,
  [DASHBOARD_IMPORT_RESOURCES.EVENTS]: eventsStep,
  [DASHBOARD_IMPORT_RESOURCES.AUTOMATIONS]: automationsStep,
  [DASHBOARD_IMPORT_RESOURCES.API_KEYS]: apiKeysStep,
}
