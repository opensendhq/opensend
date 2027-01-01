import { DASHBOARD_REFUSALS, DASHBOARD_SUPPRESSION_REASONS } from '#api/constants/dashboard-sets'
import { EMAIL_ADDRESS_SHAPE } from '#api/constants/email-address'
import {
  OPEN_EMAIL_CODES,
  OPEN_EMAIL_DO_NOT_SEND,
  OPEN_EMAIL_ENTRIES_LIMIT,
  OPEN_EMAIL_ENTRY_PAGES_MAX,
  OPEN_EMAIL_HARD_BOUNCE,
  OPEN_EMAIL_ID_JOIN,
  OPEN_EMAIL_LIST_DIRECTION,
  OPEN_EMAIL_LIST_SCOPE,
  OPEN_EMAIL_LIST_VERDICT,
  OPEN_EMAIL_LISTED_AT_ONCE,
  OPEN_EMAIL_METHODS,
  OPEN_EMAIL_MISSING_STATUS,
  OPEN_EMAIL_MS_PER_SECOND,
  OPEN_EMAIL_PAGE_LIMIT,
  OPEN_EMAIL_PAGES_MAX,
  OPEN_EMAIL_SUPPRESSION_KINDS,
} from '#api/constants/open-email'
import { fillPath } from '#api/constants/paths'
import { valuesOf } from '#api/constants/sets'
import { OPEN_EMAIL_API_PATHS } from '#api/constants/vendor-paths'
import { DashboardError, refused, refusedBecause } from '#api/lib/dashboard/errors'
import { openEmailFailureOf, openEmailReasonOf } from '#api/lib/dashboard/open-email-client'
import {
  openEmailAdded,
  openEmailEntries,
  openEmailEntry,
  openEmailList,
  openEmailLists,
  openEmailSuppression,
  openEmailSuppressions as openEmailSuppressionPage,
} from '#api/lib/dashboard/open-email-shapes'
import type {
  DashboardSuppression,
  DashboardSuppressionPage,
  DashboardSuppressionPort,
  DashboardSuppressionQuery,
  DashboardSuppressionsAdded,
} from '#api/types/interfaces/dashboard'
import type { DashboardOpenEmail, OpenEmailSuppressionRef } from '#api/types/interfaces/open-email'
import type { OpenEmailSuppressionKind } from '#api/types/types/open-email'
import type { z } from 'zod'

const idOf = (kind: OpenEmailSuppressionKind, address: string): string =>
  [kind, address.toLowerCase()].join(OPEN_EMAIL_ID_JOIN)

const refOf = (id: string): OpenEmailSuppressionRef | null => {
  const at = id.indexOf(OPEN_EMAIL_ID_JOIN)
  const kind = valuesOf(OPEN_EMAIL_SUPPRESSION_KINDS).find((known) => known === id.slice(0, at))
  const address = id.slice(at + 1).toLowerCase()
  return at > 0 && kind && address ? { kind, address } : null
}

const manualOf = (entry: z.output<typeof openEmailEntry>): DashboardSuppression => ({
  id: idOf(OPEN_EMAIL_SUPPRESSION_KINDS.MANUAL, entry.pattern),
  email: entry.pattern.toLowerCase(),
  reason: DASHBOARD_SUPPRESSION_REASONS.MANUAL,
  detail: entry.note,
  removable: true,
  createdAt: entry.createdAt * OPEN_EMAIL_MS_PER_SECOND,
})

const recordedOf = (row: z.output<typeof openEmailSuppression>): DashboardSuppression => {
  const bounced = row.reason === OPEN_EMAIL_HARD_BOUNCE
  return {
    id: idOf(
      bounced ? OPEN_EMAIL_SUPPRESSION_KINDS.BOUNCE : OPEN_EMAIL_SUPPRESSION_KINDS.COMPLAINT,
      row.address,
    ),
    email: row.address.toLowerCase(),
    reason: bounced ? DASHBOARD_SUPPRESSION_REASONS.BOUNCE : DASHBOARD_SUPPRESSION_REASONS.COMPLAINT,
    detail: row.detail,
    removable: bounced,
    createdAt: row.firstEventAt * OPEN_EMAIL_MS_PER_SECOND,
  }
}

const missing = (error: unknown): boolean =>
  openEmailFailureOf(error).status === OPEN_EMAIL_MISSING_STATUS

export const openEmailSuppressions = (link: DashboardOpenEmail): DashboardSuppressionPort => {
  const lists = new Map<string, string>()

  const asked = async <Answer>(work: () => Promise<Answer>): Promise<Answer> => {
    try {
      return await work()
    } catch (error) {
      if (error instanceof DashboardError) throw error
      const failure = openEmailFailureOf(error)
      if (failure.unreachable) throw refused(DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE)
      if (failure.status === OPEN_EMAIL_MISSING_STATUS) {
        throw refused(DASHBOARD_REFUSALS.SUPPRESSION_MISSING)
      }
      throw refusedBecause(DASHBOARD_REFUSALS.SUPPRESSION_REFUSED, failure.message)
    }
  }

  const listFound = async (accountId: string): Promise<string | null> => {
    let cursor: string | undefined
    for (let page = 0; page < OPEN_EMAIL_PAGES_MAX; page += 1) {
      const answer = await link.ask({
        method: OPEN_EMAIL_METHODS.GET,
        path: fillPath(OPEN_EMAIL_API_PATHS.ACCOUNT_LISTS, { accountId }),
        query: {
          scopeKind: OPEN_EMAIL_LIST_SCOPE,
          scopeId: accountId,
          direction: OPEN_EMAIL_LIST_DIRECTION,
          verdict: OPEN_EMAIL_LIST_VERDICT,
          limit: OPEN_EMAIL_PAGE_LIMIT,
          ...(cursor ? { cursor } : {}),
        },
      })
      const read = openEmailLists.parse(answer.body)
      const found = read.lists.find((list) => list.name === OPEN_EMAIL_DO_NOT_SEND)
      if (found) return found.id
      cursor = read.nextCursor
      if (!cursor) break
    }
    return null
  }

  const listOf = async (accountId: string, create: boolean): Promise<string | null> => {
    const remembered = lists.get(accountId)
    if (remembered) return remembered
    let id = await listFound(accountId)
    if (!id && create) {
      try {
        const answer = await link.ask({
          method: OPEN_EMAIL_METHODS.POST,
          path: fillPath(OPEN_EMAIL_API_PATHS.ACCOUNT_LISTS, { accountId }),
          body: {
            name: OPEN_EMAIL_DO_NOT_SEND,
            scopeKind: OPEN_EMAIL_LIST_SCOPE,
            scopeId: accountId,
            direction: OPEN_EMAIL_LIST_DIRECTION,
            verdict: OPEN_EMAIL_LIST_VERDICT,
          },
        })
        id = openEmailList.parse(answer.body).id
      } catch (error) {
        if (openEmailFailureOf(error).code !== OPEN_EMAIL_CODES.LIST_NAME_TAKEN) throw error
        id = await listFound(accountId)
        if (!id) throw error
      }
    }
    if (id) lists.set(accountId, id)
    return id
  }

  const entriesOf = async (
    accountId: string,
    listId: string,
    cursor: string | null,
    limit: string,
  ): Promise<z.output<typeof openEmailEntries>> =>
    openEmailEntries.parse(
      (
        await link.ask({
          method: OPEN_EMAIL_METHODS.GET,
          path: fillPath(OPEN_EMAIL_API_PATHS.ACCOUNT_LIST_ENTRIES, { accountId, listId }),
          query: { limit, ...(cursor ? { cursor } : {}) },
        })
      ).body,
    )

  const complaintsOf = async (
    accountId: string,
    cursor: string | null,
    limit: string,
  ): Promise<z.output<typeof openEmailSuppressionPage>> =>
    openEmailSuppressionPage.parse(
      (
        await link.ask({
          method: OPEN_EMAIL_METHODS.GET,
          path: OPEN_EMAIL_API_PATHS.SUPPRESSIONS,
          query: { accountId, limit, ...(cursor ? { cursor } : {}) },
        })
      ).body,
    )

  const entriesAmong = async (
    accountId: string,
    listId: string,
    wanted: ReadonlySet<string>,
  ): Promise<DashboardSuppression[]> => {
    const found: DashboardSuppression[] = []
    let cursor: string | null = null
    for (let page = 0; page < OPEN_EMAIL_ENTRY_PAGES_MAX; page += 1) {
      const read = await entriesOf(accountId, listId, cursor, OPEN_EMAIL_ENTRIES_LIMIT)
      found.push(...read.entries.map(manualOf).filter(({ email }) => wanted.has(email)))
      cursor = read.nextCursor ?? null
      if (!cursor || found.length >= wanted.size) break
    }
    return found
  }

  const manualFound = async (
    accountId: string,
    address: string,
  ): Promise<DashboardSuppression | null> => {
    const listId = await listOf(accountId, false)
    if (!listId) return null
    const [found = null] = await entriesAmong(accountId, listId, new Set([address]))
    return found
  }

  const listedTogether = async (
    workspaceId: string,
    given: string[],
  ): Promise<DashboardSuppressionsAdded> => {
    const accountId = await link.accountId(workspaceId)
    const listId = (await listOf(accountId, true)) ?? ''
    const emails = [...new Set(given.map((email) => email.trim().toLowerCase()))]
    const createdAt = Math.floor(link.tools.now() / OPEN_EMAIL_MS_PER_SECOND)
    try {
      const answer = await link.ask({
        method: OPEN_EMAIL_METHODS.POST,
        path: fillPath(OPEN_EMAIL_API_PATHS.ACCOUNT_LIST_ENTRIES_BATCH, { accountId, listId }),
        body: { entries: emails.map((pattern) => ({ pattern })) },
      })
      const read = openEmailAdded.parse(answer.body)
      const invalid = new Set(read.invalid.map((email) => email.toLowerCase()))
      const taken = emails.filter((email) => !invalid.has(email))
      const areAllNew = read.added >= taken.length
      const held =
        areAllNew || read.added === 0
          ? []
          : await entriesAmong(accountId, listId, new Set(taken))
      return {
        added: areAllNew
          ? taken.map((pattern) => manualOf({ pattern, note: null, createdAt }))
          : held,
        notAdded: [...invalid].map((email) => ({
          email,
          reason: openEmailReasonOf(OPEN_EMAIL_CODES.INVALID_PATTERN),
        })),
      }
    } catch (error) {
      const { code, message } = openEmailFailureOf(error)
      if (code !== OPEN_EMAIL_CODES.LIST_FULL) throw error
      const held = await entriesAmong(accountId, listId, new Set(emails))
      const known = new Set(held.map(({ email }) => email))
      return {
        added: [],
        notAdded: emails
          .filter((email) => !known.has(email))
          .map((email) => ({ email, reason: message })),
      }
    }
  }

  const recordedFound = async (
    accountId: string | null,
    address: string,
  ): Promise<DashboardSuppression | null> => {
    try {
      const answer = await link.ask({
        method: OPEN_EMAIL_METHODS.GET,
        path: fillPath(OPEN_EMAIL_API_PATHS.SUPPRESSION, { address }),
        ...(accountId ? { query: { accountId } } : {}),
      })
      return recordedOf(openEmailSuppression.parse(answer.body))
    } catch (error) {
      if (missing(error)) return null
      throw error
    }
  }

  const foundFor = async (accountId: string, address: string): Promise<DashboardSuppression[]> => {
    const found = await Promise.all([
      manualFound(accountId, address),
      recordedFound(accountId, address),
      recordedFound(null, address),
    ])
    const seen = new Set<string>()
    return found.flatMap((entry) => {
      if (!entry || seen.has(entry.id)) return []
      seen.add(entry.id)
      return [entry]
    })
  }

  const scanned = async (accountId: string, query: DashboardSuppressionQuery): Promise<DashboardSuppression[]> => {
    const wanted = (query.q ?? '').toLowerCase()
    const kept: DashboardSuppression[] = []
    const fits = (entry: DashboardSuppression): boolean =>
      entry.email.includes(wanted) && (!query.reason || entry.reason === query.reason)
    const listId =
      query.reason && query.reason !== DASHBOARD_SUPPRESSION_REASONS.MANUAL
        ? null
        : await listOf(accountId, false)
    let cursor: string | null = null
    for (
      let page = 0;
      listId && page < OPEN_EMAIL_ENTRY_PAGES_MAX && kept.length < query.limit;
      page += 1
    ) {
      const read = await entriesOf(accountId, listId, cursor, OPEN_EMAIL_ENTRIES_LIMIT)
      kept.push(...read.entries.map(manualOf).filter(fits))
      cursor = read.nextCursor ?? null
      if (!cursor) break
    }
    const complaints = !query.reason || query.reason === DASHBOARD_SUPPRESSION_REASONS.COMPLAINT
    cursor = null
    for (let page = 0; complaints && page < OPEN_EMAIL_PAGES_MAX && kept.length < query.limit; page += 1) {
      const read = await complaintsOf(accountId, cursor, OPEN_EMAIL_PAGE_LIMIT)
      kept.push(...read.suppressions.map(recordedOf).filter(fits))
      cursor = read.nextCursor ?? null
      if (!cursor) break
    }
    return kept.slice(0, query.limit)
  }

  const paged = async (accountId: string, query: DashboardSuppressionQuery): Promise<DashboardSuppressionPage> => {
    const [kind = '', ...rest] = (query.cursor ?? '').split(OPEN_EMAIL_ID_JOIN)
    const cursor = rest.join(OPEN_EMAIL_ID_JOIN) || null
    const limit = String(query.limit)
    const nextOf = (source: string, next: string | null | undefined): string | null =>
      next ? [source, next].join(OPEN_EMAIL_ID_JOIN) : null
    const manual = query.reason !== DASHBOARD_SUPPRESSION_REASONS.COMPLAINT
    const complaints = !query.reason || query.reason === DASHBOARD_SUPPRESSION_REASONS.COMPLAINT
    if (query.reason === DASHBOARD_SUPPRESSION_REASONS.BOUNCE) {
      return { items: [], hasMore: false, next: null }
    }
    if (manual && kind !== OPEN_EMAIL_SUPPRESSION_KINDS.COMPLAINT) {
      const listId = await listOf(accountId, false)
      const read = listId ? await entriesOf(accountId, listId, cursor, limit) : null
      const items = (read?.entries ?? []).map(manualOf)
      const more = nextOf(OPEN_EMAIL_SUPPRESSION_KINDS.MANUAL, read?.nextCursor)
      if (more || !complaints) return { items, hasMore: more !== null, next: more }
      const room = query.limit - items.length
      if (room <= 0) {
        return { items, hasMore: true, next: OPEN_EMAIL_SUPPRESSION_KINDS.COMPLAINT }
      }
      const rest = await complaintsOf(accountId, null, String(room))
      const next = nextOf(OPEN_EMAIL_SUPPRESSION_KINDS.COMPLAINT, rest.nextCursor)
      return {
        items: [...items, ...rest.suppressions.map(recordedOf)],
        hasMore: next !== null,
        next,
      }
    }
    const read = await complaintsOf(accountId, kind === OPEN_EMAIL_SUPPRESSION_KINDS.COMPLAINT ? cursor : null, limit)
    const next = nextOf(OPEN_EMAIL_SUPPRESSION_KINDS.COMPLAINT, read.nextCursor)
    return { items: read.suppressions.map(recordedOf), hasMore: next !== null, next }
  }

  return {
    tellsAdded: false,
    pageMost: Number(OPEN_EMAIL_ENTRIES_LIMIT),
    list: (workspaceId, query) =>
      asked(async () => {
        const accountId = await link.accountId(workspaceId)
        const wanted = (query.q ?? '').trim().toLowerCase()
        if (!wanted) return paged(accountId, query)
        const items = EMAIL_ADDRESS_SHAPE.test(wanted)
          ? (await foundFor(accountId, wanted)).filter(
              (entry) => !query.reason || entry.reason === query.reason,
            )
          : await scanned(accountId, { ...query, q: wanted })
        return { items, hasMore: false, next: null }
      }),
    add: (workspaceId, email) =>
      asked(async () => {
        const accountId = await link.accountId(workspaceId)
        const listId = (await listOf(accountId, true)) ?? ''
        const answer = await link.ask({
          method: OPEN_EMAIL_METHODS.POST,
          path: fillPath(OPEN_EMAIL_API_PATHS.ACCOUNT_LIST_ENTRIES, { accountId, listId }),
          body: { pattern: email.toLowerCase() },
        })
        return manualOf(openEmailEntry.parse(answer.body))
      }),
    together: {
      most: OPEN_EMAIL_LISTED_AT_ONCE,
      add: (workspaceId, emails) => asked(() => listedTogether(workspaceId, emails)),
    },
    get: (workspaceId, id) =>
      asked(async () => {
        const accountId = await link.accountId(workspaceId)
        const ref = refOf(id)
        const found = ref
          ? (await foundFor(accountId, ref.address)).find((entry) => entry.id === id)
          : undefined
        if (!found) throw refused(DASHBOARD_REFUSALS.SUPPRESSION_MISSING)
        return found
      }),
    remove: (workspaceId, id) =>
      asked(async () => {
        const accountId = await link.accountId(workspaceId)
        const ref = refOf(id)
        if (!ref) throw refused(DASHBOARD_REFUSALS.SUPPRESSION_MISSING)
        if (ref.kind === OPEN_EMAIL_SUPPRESSION_KINDS.COMPLAINT) {
          throw refusedBecause(
            DASHBOARD_REFUSALS.SUPPRESSION_REFUSED,
            openEmailReasonOf(OPEN_EMAIL_CODES.COMPLAINT_KEPT),
          )
        }
        if (ref.kind === OPEN_EMAIL_SUPPRESSION_KINDS.BOUNCE) {
          await link.ask({
            method: OPEN_EMAIL_METHODS.DELETE,
            path: fillPath(OPEN_EMAIL_API_PATHS.SUPPRESSION, { address: ref.address }),
          })
          return
        }
        const listId = await listOf(accountId, false)
        if (!listId) throw refused(DASHBOARD_REFUSALS.SUPPRESSION_MISSING)
        await link.ask({
          method: OPEN_EMAIL_METHODS.DELETE,
          path: fillPath(OPEN_EMAIL_API_PATHS.ACCOUNT_LIST_ENTRY, {
            accountId,
            listId,
            pattern: ref.address,
          }),
        })
      }),
  }
}
