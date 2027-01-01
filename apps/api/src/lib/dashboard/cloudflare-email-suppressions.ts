import {
  CLOUDFLARE_EMAIL_DETAIL_JOIN,
  CLOUDFLARE_EMAIL_KEPT_SUPPRESSION,
  CLOUDFLARE_EMAIL_LISTED_AT_ONCE,
  CLOUDFLARE_EMAIL_LISTED_BUSY,
  CLOUDFLARE_EMAIL_LISTED_JOIN,
  CLOUDFLARE_EMAIL_LISTED_OUTCOMES,
  CLOUDFLARE_EMAIL_LISTED_PAGES_MAX,
  CLOUDFLARE_EMAIL_LISTED_READ,
  CLOUDFLARE_EMAIL_METHODS,
  CLOUDFLARE_EMAIL_MISSING_STATUS,
  CLOUDFLARE_EMAIL_NO_LIST,
  CLOUDFLARE_EMAIL_ONE_DOMAIN,
  CLOUDFLARE_EMAIL_REASON_FILTERS,
  CLOUDFLARE_EMAIL_SUPPRESSION_KINDS,
  CLOUDFLARE_EMAIL_WHOLE_ACCOUNT,
  cloudflareEmailAnswered,
  cloudflareEmailListedFor,
  cloudflareEmailListedUntil,
} from '#api/constants/cloudflare-email'
import { CLOUDFLARE_EMAIL_PERMISSIONS } from '#api/constants/cloudflare-names'
import { DASHBOARD_DAY_KEY_LENGTH } from '#api/constants/dashboard'
import { DASHBOARD_ADDRESS_AT } from '#api/constants/dashboard-platform'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SUPPRESSION_REASONS,
} from '#api/constants/dashboard-sets'
import { EMAIL_ADDRESS_SHAPE } from '#api/constants/email-address'
import { fillPath } from '#api/constants/paths'
import { CLOUDFLARE_API_PATHS } from '#api/constants/vendor-paths'
import {
  cloudflareEmailFailureOf,
  cloudflareEmailUnreached,
} from '#api/lib/dashboard/cloudflare-email-client'
import { cloudflarePlaceOf } from '#api/lib/dashboard/cloudflare-email-place'
import {
  cloudflareListed,
  cloudflareSuppressed,
  cloudflareSuppression,
} from '#api/lib/dashboard/cloudflare-email-shapes'
import { DashboardError, refused, refusedBecause } from '#api/lib/dashboard/errors'
import type {
  CloudflareEmailListed,
  CloudflareEmailListedOne,
  CloudflareEmailListPage,
  CloudflareEmailListSource,
  DashboardCloudflareEmail,
} from '#api/types/interfaces/cloudflare-email'
import type {
  DashboardSuppression,
  DashboardSuppressionPage,
  DashboardSuppressionPort,
  DashboardSuppressionQuery,
  DashboardSuppressionsAdded,
} from '#api/types/interfaces/dashboard'
import type { z } from 'zod'

const { SENDING } = CLOUDFLARE_EMAIL_PERMISSIONS

const { ERROR, PROCESSED, SKIPPED } = CLOUDFLARE_EMAIL_LISTED_OUTCOMES

const dayOf = (at: number): string => new Date(at).toISOString().slice(0, DASHBOARD_DAY_KEY_LENGTH)

const momentOf = (told: string, otherwise: number): number => {
  const at = Date.parse(told)
  return Number.isFinite(at) ? at : otherwise
}

const entryOf = (
  { id, email, reason, read_only, note, created_at, expires_at, scope }: z.output<
    typeof cloudflareSuppression
  >,
  now: number,
): DashboardSuppression => {
  const until = Date.parse(expires_at)
  const told = [
    note.trim(),
    scope.type === CLOUDFLARE_EMAIL_ONE_DOMAIN ? cloudflareEmailListedFor(scope.value) : '',
    Number.isFinite(until) ? cloudflareEmailListedUntil(dayOf(until)) : '',
  ].filter(Boolean)
  return {
    id,
    email: email.toLowerCase(),
    reason: CLOUDFLARE_EMAIL_SUPPRESSION_KINDS[reason] ?? DASHBOARD_SUPPRESSION_REASONS.MANUAL,
    detail: told.length > 0 ? told.join(CLOUDFLARE_EMAIL_DETAIL_JOIN) : null,
    removable: !read_only,
    createdAt: momentOf(created_at, now),
  }
}

export const cloudflareEmailSuppressions = (
  link: DashboardCloudflareEmail,
): DashboardSuppressionPort => {
  const asked = async <Answer>(work: () => Promise<Answer>): Promise<Answer> => {
    try {
      return await work()
    } catch (error) {
      if (error instanceof DashboardError) throw error
      const failure = cloudflareEmailFailureOf(error)
      if (failure.unreachable) throw cloudflareEmailUnreached(failure)
      if (failure.status === CLOUDFLARE_EMAIL_MISSING_STATUS) {
        throw refused(DASHBOARD_REFUSALS.SUPPRESSION_MISSING)
      }
      throw refusedBecause(DASHBOARD_REFUSALS.SUPPRESSION_REFUSED, failure.message)
    }
  }

  const listedOf = async (workspaceId: string): Promise<CloudflareEmailListed> => {
    const rows = await link.store.rows(DASHBOARD_COLLECTIONS.DOMAINS, {
      workspaceId,
      limit: Number.MAX_SAFE_INTEGER,
      offset: 0,
      oldestFirst: true,
    })
    const placed = rows.flatMap(({ name, platformDomainId }) => {
      const place = cloudflarePlaceOf(platformDomainId)
      return place ? [{ name: name.toLowerCase(), accountId: place.accountId }] : []
    })
    return {
      accounts: [...new Set(placed.map(({ accountId }) => accountId))],
      names: placed.map(({ name }) => name),
    }
  }

  const read = (given: unknown, { names }: CloudflareEmailListed): DashboardSuppression[] => {
    const entry = cloudflareSuppression.safeParse(given)
    if (!entry.success) return []
    const { type, value } = entry.data.scope
    const others = type === CLOUDFLARE_EMAIL_ONE_DOMAIN && !names.includes(value.toLowerCase())
    return others ? [] : [entryOf(entry.data, link.tools.now())]
  }

  const pageOf = async (
    accountId: string,
    listed: CloudflareEmailListed,
    query: Record<string, string>,
  ): Promise<CloudflareEmailListPage> => {
    const { result, info } = await link.ask({
      method: CLOUDFLARE_EMAIL_METHODS.GET,
      path: fillPath(CLOUDFLARE_API_PATHS.EMAIL_SUPPRESSIONS, { accountId }),
      query,
      needs: SENDING,
    })
    return {
      items: (Array.isArray(result) ? result : []).flatMap((given) => read(given, listed)),
      next: typeof info.next_cursor === 'string' && info.next_cursor ? info.next_cursor : null,
    }
  }

  const sourcesOf = (
    { accounts }: CloudflareEmailListed,
    { reason }: DashboardSuppressionQuery,
  ): CloudflareEmailListSource[] =>
    accounts.flatMap((accountId): CloudflareEmailListSource[] =>
      reason
        ? CLOUDFLARE_EMAIL_REASON_FILTERS[reason].map((kind) => ({ accountId, reason: kind }))
        : [{ accountId, reason: null }],
    )

  const paged = async (
    listed: CloudflareEmailListed,
    query: DashboardSuppressionQuery,
  ): Promise<DashboardSuppressionPage> => {
    const sources = sourcesOf(listed, query)
    const wanted = (query.q ?? '').trim().toLowerCase()
    const [place = '', shown = '', ...rest] = (query.cursor ?? '').split(
      CLOUDFLARE_EMAIL_LISTED_JOIN,
    )
    const items: DashboardSuppression[] = []
    let at = Number(place) || 0
    let after = shown
    let cursor = rest.join(CLOUDFLARE_EMAIL_LISTED_JOIN)
    for (let page = 0; page < CLOUDFLARE_EMAIL_LISTED_PAGES_MAX; page += 1) {
      const source = sources[at]
      const room = query.limit - items.length
      if (!source || room === 0) break
      const found = await pageOf(source.accountId, listed, {
        per_page: CLOUDFLARE_EMAIL_LISTED_READ,
        ...(EMAIL_ADDRESS_SHAPE.test(wanted) ? { email: wanted } : {}),
        ...(wanted.endsWith(DASHBOARD_ADDRESS_AT) ? { search: wanted } : {}),
        ...(source.reason ? { reason: source.reason } : {}),
        ...(cursor ? { cursor } : {}),
      })
      const fitting = found.items.filter(({ email }) => email.includes(wanted))
      const left = fitting.slice(fitting.findIndex(({ id }) => id === after) + 1)
      items.push(...left.slice(0, room))
      if (left.length > room) {
        after = items.at(-1)?.id ?? ''
        break
      }
      after = ''
      cursor = found.next ?? ''
      if (!cursor) at += 1
    }
    const next = sources[at] ? [at, after, cursor].join(CLOUDFLARE_EMAIL_LISTED_JOIN) : null
    return { items, hasMore: next !== null, next }
  }

  const oneOf = async (
    accountId: string,
    listed: CloudflareEmailListed,
    suppressionId: string,
  ): Promise<DashboardSuppression | null> => {
    try {
      const { result } = await link.ask({
        method: CLOUDFLARE_EMAIL_METHODS.GET,
        path: fillPath(CLOUDFLARE_API_PATHS.EMAIL_SUPPRESSION, { accountId, suppressionId }),
        needs: SENDING,
      })
      return read(result, listed)[0] ?? null
    } catch (error) {
      if (cloudflareEmailFailureOf(error).status === CLOUDFLARE_EMAIL_MISSING_STATUS) return null
      throw error
    }
  }

  const foundIn = async (
    workspaceId: string,
    suppressionId: string,
  ): Promise<[string, DashboardSuppression]> => {
    const listed = await listedOf(workspaceId)
    for (const accountId of listed.accounts) {
      const entry = await oneOf(accountId, listed, suppressionId)
      if (entry) return [accountId, entry]
    }
    throw refused(DASHBOARD_REFUSALS.SUPPRESSION_MISSING)
  }

  const listedAt = async (
    accountId: string,
    emails: string[],
  ): Promise<CloudflareEmailListedOne[]> => {
    await link.listTurn(accountId)
    const { result } = await link.ask({
      method: CLOUDFLARE_EMAIL_METHODS.POST,
      path: fillPath(CLOUDFLARE_API_PATHS.EMAIL_SUPPRESSIONS_BULK, { accountId }),
      body: { items: emails.map((email) => ({ email })) },
      needs: SENDING,
      reasons: CLOUDFLARE_EMAIL_LISTED_BUSY,
    })
    const told = new Map(cloudflareListed.parse(result).items.map((item) => [item.index, item]))
    return emails.map((email, index) => {
      const { id = '', status = '', error = '' } = told.get(index) ?? {}
      return { email, id, status, error }
    })
  }

  const addedAt = async (
    accountId: string,
    listed: CloudflareEmailListed,
    emails: string[],
  ): Promise<DashboardSuppressionsAdded> => {
    const first = await listedAt(accountId, emails)
    const failed = first.flatMap(({ email, status }) => (status === ERROR ? [email] : []))
    const outcomes = [
      ...first.filter(({ status }) => status !== ERROR),
      ...(failed.length > 0 ? await listedAt(accountId, failed) : []),
    ]
    const { items } = await pageOf(accountId, listed, {
      per_page: CLOUDFLARE_EMAIL_LISTED_READ,
      scope_type: CLOUDFLARE_EMAIL_WHOLE_ACCOUNT,
    })
    const taken = new Set(outcomes.flatMap(({ id, status }) => (status === PROCESSED ? [id] : [])))
    return {
      added: items.filter(({ id }) => taken.has(id)),
      notAdded: outcomes
        .filter(({ status }) => status !== PROCESSED && status !== SKIPPED)
        .map(({ email, status, error }) => ({
          email,
          reason: cloudflareEmailAnswered(error.trim() || `${status || ERROR}.`),
        })),
    }
  }

  return {
    tellsAdded: false,
    pageMost: Number(CLOUDFLARE_EMAIL_LISTED_READ),
    list: (workspaceId, query) =>
      asked(async () => paged(await listedOf(workspaceId), query)),
    add: (workspaceId, email) =>
      asked(async () => {
        const listed = await listedOf(workspaceId)
        const address = email.trim().toLowerCase()
        const added: DashboardSuppression[] = []
        for (const accountId of listed.accounts) {
          const { result } = await link.ask({
            method: CLOUDFLARE_EMAIL_METHODS.POST,
            path: fillPath(CLOUDFLARE_API_PATHS.EMAIL_SUPPRESSIONS, { accountId }),
            body: { email: address },
            needs: SENDING,
          })
          const { id } = cloudflareSuppressed.parse(result)
          added.push(
            (await oneOf(accountId, listed, id)) ?? {
              id,
              email: address,
              reason: DASHBOARD_SUPPRESSION_REASONS.MANUAL,
              detail: null,
              removable: true,
              createdAt: link.tools.now(),
            },
          )
        }
        const [first] = added
        if (!first) {
          throw refusedBecause(
            DASHBOARD_REFUSALS.SUPPRESSION_REFUSED,
            CLOUDFLARE_EMAIL_NO_LIST,
          )
        }
        return first
      }),
    together: {
      most: CLOUDFLARE_EMAIL_LISTED_AT_ONCE,
      add: (workspaceId, emails) =>
        asked(async () => {
          const listed = await listedOf(workspaceId)
          const done: DashboardSuppressionsAdded[] = []
          for (const accountId of listed.accounts) {
            done.push(await addedAt(accountId, listed, emails))
          }
          const [first] = done
          if (!first) {
            throw refusedBecause(DASHBOARD_REFUSALS.SUPPRESSION_REFUSED, CLOUDFLARE_EMAIL_NO_LIST)
          }
          const notAdded = done.flatMap((each) => each.notAdded)
          return {
            added: first.added,
            notAdded: [...new Map(notAdded.map((each) => [each.email, each])).values()],
          }
        }),
    },
    get: (workspaceId, id) => asked(async () => (await foundIn(workspaceId, id))[1]),
    remove: (workspaceId, id) =>
      asked(async () => {
        const [accountId, entry] = await foundIn(workspaceId, id)
        if (!entry.removable) {
          throw refusedBecause(
            DASHBOARD_REFUSALS.SUPPRESSION_REFUSED,
            CLOUDFLARE_EMAIL_KEPT_SUPPRESSION,
          )
        }
        await link.ask({
          method: CLOUDFLARE_EMAIL_METHODS.DELETE,
          path: fillPath(CLOUDFLARE_API_PATHS.EMAIL_SUPPRESSION, { accountId, suppressionId: id }),
          needs: SENDING,
        })
      }),
  }
}
