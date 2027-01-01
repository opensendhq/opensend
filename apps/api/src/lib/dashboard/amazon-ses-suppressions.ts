import {
  AMAZON_SES_KEPT_SUPPRESSION,
  AMAZON_SES_LISTED_AT_ONCE,
  AMAZON_SES_LISTED_BOXED,
  AMAZON_SES_LISTED_BY_HAND,
  AMAZON_SES_LISTED_CHANGE_MS,
  AMAZON_SES_LISTED_CHANGES_MAX,
  AMAZON_SES_LISTED_FOR,
  AMAZON_SES_LISTED_MOST,
  AMAZON_SES_LISTED_MS,
  AMAZON_SES_LISTED_PAGE,
  AMAZON_SES_LISTED_PAGE_SMALL,
  AMAZON_SES_LISTED_PAGES_MAX,
  AMAZON_SES_LISTED_PATIENCE_MS,
  AMAZON_SES_LISTED_REFUSED,
  AMAZON_SES_LISTED_REST,
  AMAZON_SES_PLACE_JOIN,
} from '#api/constants/amazon-ses'
import { AWS_METHODS } from '#api/constants/aws'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SUPPRESSION_REASONS,
} from '#api/constants/dashboard-sets'
import { EMAIL_ADDRESS_SHAPE } from '#api/constants/email-address'
import { SECOND_MS } from '#api/constants/generals'
import { AMAZON_SES_API_PATHS } from '#api/constants/vendor-paths'
import { amazonSesGone, amazonSesRefused } from '#api/lib/dashboard/amazon-ses-failures'
import { amazonSesTenantOf } from '#api/lib/dashboard/amazon-ses-place'
import { amazonSesSuppressed } from '#api/lib/dashboard/amazon-ses-shapes'
import { begun } from '#api/lib/dashboard/ask-once'
import { awsFailureOf } from '#api/lib/dashboard/aws-client'
import { awsRest } from '#api/lib/dashboard/aws-protocols'
import { awsPathOf } from '#api/lib/dashboard/aws-signature'
import { refused, refusedBecause } from '#api/lib/dashboard/errors'
import { isLately } from '#api/lib/dashboard/lately'
import { serviceObject, serviceText } from '#api/lib/dashboard/service-address'
import type {
  AmazonSesListed,
  AmazonSesListedChange,
  DashboardAmazonSes,
} from '#api/types/interfaces/amazon-ses'
import type {
  DashboardSuppression,
  DashboardSuppressionNotAdded,
  DashboardSuppressionPage,
  DashboardSuppressionPort,
  DashboardSuppressionQuery,
  DashboardSuppressionsAdded,
} from '#api/types/interfaces/dashboard'
import type { DashboardSuppressionReason } from '#api/types/types/dashboard-sets'

const { COMPLAINT, MANUAL } = DASHBOARD_SUPPRESSION_REASONS

const { SUPPRESSION_NOTES } = DASHBOARD_COLLECTIONS

const listedIn = ({ listed }: DashboardAmazonSes, workspaceId: string): AmazonSesListed => {
  const known = listed.get(workspaceId)
  if (known) return known
  const made: AmazonSesListed = {
    at: Number.NEGATIVE_INFINITY,
    lasted: 0,
    asking: null,
    entries: [],
    changed: new Map(),
  }
  listed.set(workspaceId, made)
  return made
}

const entryOf = (
  address: string,
  reason: DashboardSuppressionReason,
  at: number,
): DashboardSuppression => ({
  id: address,
  email: address.toLowerCase(),
  reason,
  detail: null,
  removable: reason !== COMPLAINT,
  createdAt: at,
})

const changesDropped = ({ changed }: AmazonSesListed, now: number): void => {
  for (const [address, { at }] of changed) {
    if (isLately(at, now, AMAZON_SES_LISTED_CHANGE_MS)) return
    changed.delete(address)
  }
}

const changedTo = (
  link: DashboardAmazonSes,
  workspaceId: string,
  address: string,
  entry: DashboardSuppression | null,
): void => {
  const held = listedIn(link, workspaceId)
  const at = link.tools.now()
  const name = address.toLowerCase()
  held.changed.delete(name)
  held.changed.set(name, { at, entry })
  if (held.changed.size <= AMAZON_SES_LISTED_CHANGES_MAX) return
  held.at = Number.NEGATIVE_INFINITY
  held.entries = []
  changesDropped(held, at)
}

const changeOf = (
  link: DashboardAmazonSes,
  workspaceId: string,
  address: string,
): AmazonSesListedChange | null => {
  const change = listedIn(link, workspaceId).changed.get(address.toLowerCase())
  if (!change) return null
  return isLately(change.at, link.tools.now(), AMAZON_SES_LISTED_CHANGE_MS) ? change : null
}

export const amazonSesListedNoted = async (
  link: DashboardAmazonSes,
  workspaceId: string,
  addresses: readonly string[],
  reason: DashboardSuppressionReason,
): Promise<void> => {
  const at = link.tools.now()
  for (const address of addresses) {
    changedTo(link, workspaceId, address, entryOf(address, reason, at))
    await link.store.remove(SUPPRESSION_NOTES, workspaceId, address.toLowerCase())
  }
}

const readOf = (given: unknown, noted: boolean): DashboardSuppression[] => {
  const read = amazonSesSuppressed.safeParse(given)
  if (!read.success) return []
  const { EmailAddress, Reason, LastUpdateTime } = read.data
  const told = AMAZON_SES_LISTED_FOR[Reason] ?? MANUAL
  return [
    entryOf(
      EmailAddress,
      noted && told !== COMPLAINT ? MANUAL : told,
      Math.round(LastUpdateTime * SECOND_MS),
    ),
  ]
}

const pagesOf = async ({ ask }: DashboardAmazonSes, tenant: string): Promise<unknown[]> => {
  const asked = (size: string, token?: string): Promise<Record<string, unknown>> =>
    awsRest(ask, {
      method: AWS_METHODS.GET,
      path: AMAZON_SES_API_PATHS.SUPPRESSIONS,
      query: { TenantName: tenant, PageSize: size, ...(token ? { NextToken: token } : {}) },
      needs: 'ses:ListSuppressedDestinations',
    })
  let size = AMAZON_SES_LISTED_PAGE
  let page = await asked(size).catch((error: unknown) => {
    if (awsFailureOf(error).code !== AMAZON_SES_LISTED_REFUSED) throw error
    size = AMAZON_SES_LISTED_PAGE_SMALL
    return asked(size)
  })
  const found: unknown[] = []
  for (let read = 1; ; read += 1) {
    const { SuppressedDestinationSummaries: listed } = page
    if (Array.isArray(listed)) found.push(...listed)
    const token = serviceText(page.NextToken)
    if (!token || read >= AMAZON_SES_LISTED_PAGES_MAX) return found
    page = await asked(size, token)
  }
}

const listRead = async (
  link: DashboardAmazonSes,
  workspaceId: string,
  held: AmazonSesListed,
): Promise<void> => {
  const at = link.tools.now()
  try {
    const tenant = amazonSesTenantOf(await link.stem(), workspaceId)
    const notes = await link.store.rows(SUPPRESSION_NOTES, {
      workspaceId,
      limit: Number.MAX_SAFE_INTEGER,
      offset: 0,
    })
    const noted = new Set(notes.map(({ id }) => id))
    held.entries = (await pagesOf(link, tenant)).flatMap((entry) =>
      readOf(entry, noted.has(serviceText(serviceObject(entry).EmailAddress).toLowerCase())),
    )
    held.at = at
    held.lasted = link.tools.now() - at
    changesDropped(held, at)
  } finally {
    held.asking = null
  }
}

const isBefore = (one: DashboardSuppression, other: DashboardSuppression): number =>
  other.createdAt - one.createdAt || one.id.localeCompare(other.id)

const entriesOf = async (
  link: DashboardAmazonSes,
  workspaceId: string,
  whole = true,
): Promise<DashboardSuppression[]> => {
  const held = listedIn(link, workspaceId)
  const fresh = Math.max(AMAZON_SES_LISTED_MS, held.lasted * AMAZON_SES_LISTED_REST)
  if (!isLately(held.at, link.tools.now(), fresh)) {
    held.asking ??= begun(listRead(link, workspaceId, held))
  }
  if (held.asking) {
    const isNeeded = whole && !Number.isFinite(held.at)
    await (isNeeded
      ? held.asking
      : Promise.race([held.asking, link.tools.wait(AMAZON_SES_LISTED_PATIENCE_MS)]))
  }
  const { entries, changed } = held
  return [
    ...entries.filter(({ email }) => !changed.has(email)),
    ...[...changed.values()].flatMap(({ entry }) => (entry ? [entry] : [])),
  ].toSorted(isBefore)
}

const cursorOf = ({ createdAt, id }: DashboardSuppression): string =>
  [String(createdAt), id].join(AMAZON_SES_PLACE_JOIN)

const isAfter = (entry: DashboardSuppression, cursor: string | undefined): boolean => {
  if (!cursor) return true
  const [at = '', ...rest] = cursor.split(AMAZON_SES_PLACE_JOIN)
  const last = { ...entry, createdAt: Number(at) || 0, id: rest.join(AMAZON_SES_PLACE_JOIN) }
  return isBefore(last, entry) < 0
}

const pagedOf = (
  entries: DashboardSuppression[],
  { cursor, limit, reason }: DashboardSuppressionQuery,
): DashboardSuppressionPage => {
  const left = entries.filter(
    (entry) => (!reason || entry.reason === reason) && isAfter(entry, cursor),
  )
  const items = left.slice(0, limit)
  const last = items.at(-1)
  const hasMore = left.length > items.length
  return { items, hasMore, next: hasMore && last ? cursorOf(last) : null }
}

export const amazonSesSuppressions = (link: DashboardAmazonSes): DashboardSuppressionPort => {
  const asked = async <Answer>(work: () => Promise<Answer>): Promise<Answer> => {
    try {
      return await work()
    } catch (error) {
      throw amazonSesRefused(error, DASHBOARD_REFUSALS.SUPPRESSION_REFUSED)
    }
  }

  const tenantOf = async (workspaceId: string): Promise<string> => {
    await link.ready(workspaceId)
    return amazonSesTenantOf(await link.stem(), workspaceId)
  }

  const askedOf = async (
    workspaceId: string,
    address: string,
  ): Promise<DashboardSuppression | null> => {
    const TenantName = await tenantOf(workspaceId)
    try {
      const { SuppressedDestination } = await awsRest(link.ask, {
        method: AWS_METHODS.GET,
        path: awsPathOf(AMAZON_SES_API_PATHS.SUPPRESSION, { address }),
        query: { TenantName },
        needs: 'ses:GetSuppressedDestination',
      })
      const note = await link.store.get(SUPPRESSION_NOTES, workspaceId, address.toLowerCase())
      return readOf(SuppressedDestination, note !== null)[0] ?? null
    } catch (error) {
      if (awsFailureOf(error).missing) return null
      throw error
    }
  }

  const inOtherLetters = async (
    workspaceId: string,
    address: string,
    whole: boolean,
  ): Promise<DashboardSuppression | null> => {
    const lower = address.toLowerCase()
    try {
      const entries = await entriesOf(link, workspaceId, whole)
      const other = entries.find(({ email, id }) => email === lower && id !== address)
      return other ? await askedOf(workspaceId, other.id) : null
    } catch (error) {
      if (whole) throw error
      return null
    }
  }

  const oneOf = async (
    workspaceId: string,
    address: string,
    whole = true,
  ): Promise<DashboardSuppression | null> => {
    const change = changeOf(link, workspaceId, address)
    if (change) return change.entry
    return (
      (await askedOf(workspaceId, address)) ?? (await inOtherLetters(workspaceId, address, whole))
    )
  }

  const listOf = async (
    workspaceId: string,
    query: DashboardSuppressionQuery,
  ): Promise<DashboardSuppressionPage> => {
    const wanted = (query.q ?? '').trim()
    const lower = wanted.toLowerCase()
    const change = changeOf(link, workspaceId, lower)
    if (change?.entry) return pagedOf([change.entry], query)
    await link.ready(workspaceId)
    const entries = await entriesOf(link, workspaceId)
    if (!wanted) return pagedOf(entries, query)
    const found = entries.filter(({ email }) => email.includes(lower))
    if (found.length > 0 || !EMAIL_ADDRESS_SHAPE.test(wanted)) return pagedOf(found, query)
    const one = await oneOf(workspaceId, wanted)
    return pagedOf(one ? [one] : [], query)
  }

  const isBoxed = async (fresh?: boolean): Promise<boolean> =>
    (await link.pace.account(fresh))?.production === false

  const listedByHand = async (
    workspaceId: string,
    address: string,
  ): Promise<DashboardSuppression> => {
    const TenantName = await tenantOf(workspaceId)
    await awsRest(link.ask, {
      method: AWS_METHODS.PUT,
      path: AMAZON_SES_API_PATHS.SUPPRESSIONS,
      needs: 'ses:PutSuppressedDestination',
      body: { EmailAddress: address, Reason: AMAZON_SES_LISTED_BY_HAND, TenantName },
    })
    const at = link.tools.now()
    await link.store.put(SUPPRESSION_NOTES, {
      id: address,
      workspaceId,
      createdAt: at,
      updatedAt: at,
    })
    const entry = entryOf(address, MANUAL, at)
    changedTo(link, workspaceId, address, entry)
    return entry
  }

  const listedTogether = async (
    workspaceId: string,
    emails: string[],
  ): Promise<DashboardSuppressionsAdded> => {
    await link.ready(workspaceId)
    const entries = await entriesOf(link, workspaceId)
    const known = new Map(entries.map((entry) => [entry.email, entry]))
    const added: DashboardSuppression[] = []
    const notAdded: DashboardSuppressionNotAdded[] = []
    for (const email of emails) {
      try {
        added.push(known.get(email) ?? (await listedByHand(workspaceId, email)))
      } catch (error) {
        const { code, message } = awsFailureOf(error)
        if (code !== AMAZON_SES_LISTED_REFUSED) throw error
        notAdded.push({ email, reason: message })
      }
    }
    return { added, notAdded }
  }

  return {
    tellsAdded: false,
    pageMost: AMAZON_SES_LISTED_MOST,
    closed: async () => ((await isBoxed(true)) ? AMAZON_SES_LISTED_BOXED : null),
    list: (workspaceId, query) => asked(() => listOf(workspaceId, query)),
    add: (workspaceId, email) =>
      asked(async () => {
        const address = email.trim().toLowerCase()
        const known = await oneOf(workspaceId, address, false)
        if (known) return known
        try {
          return await listedByHand(workspaceId, address)
        } catch (error) {
          if (awsFailureOf(error).unreachable || !(await isBoxed())) throw error
          throw refusedBecause(DASHBOARD_REFUSALS.SUPPRESSION_REFUSED, AMAZON_SES_LISTED_BOXED)
        }
      }),
    together: {
      most: AMAZON_SES_LISTED_AT_ONCE,
      add: (workspaceId, emails) => asked(() => listedTogether(workspaceId, emails)),
    },
    get: (workspaceId, id) =>
      asked(async () => {
        const entry = await oneOf(workspaceId, id)
        if (!entry) throw refused(DASHBOARD_REFUSALS.SUPPRESSION_MISSING)
        return entry
      }),
    remove: (workspaceId, id) =>
      asked(async () => {
        const entry = await oneOf(workspaceId, id)
        if (!entry) throw refused(DASHBOARD_REFUSALS.SUPPRESSION_MISSING)
        if (!entry.removable) {
          throw refusedBecause(
            DASHBOARD_REFUSALS.SUPPRESSION_REFUSED,
            AMAZON_SES_KEPT_SUPPRESSION,
          )
        }
        const TenantName = await tenantOf(workspaceId)
        await amazonSesGone(() =>
          awsRest(link.ask, {
            method: AWS_METHODS.DELETE,
            path: awsPathOf(AMAZON_SES_API_PATHS.SUPPRESSION, { address: entry.id }),
            query: { TenantName },
            needs: 'ses:DeleteSuppressedDestination',
          }),
        )
        await link.store.remove(SUPPRESSION_NOTES, workspaceId, entry.email)
        changedTo(link, workspaceId, entry.id, null)
      }),
  }
}
