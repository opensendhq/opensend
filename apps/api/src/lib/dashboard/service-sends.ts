import {
  DASHBOARD_SENDS_FRESH_MS,
  DASHBOARD_SENDS_KNOWN_MAX,
  DASHBOARD_SENDS_LIKE_MS,
  DASHBOARD_SENDS_OPEN_MAX,
  DASHBOARD_SENDS_OPEN_MS,
  DASHBOARD_SENDS_QUIET_MS,
  DASHBOARD_SENDS_REACHED_MS,
  DASHBOARD_SENDS_REPORT_MS,
  DASHBOARD_SENDS_REST_MS,
  DASHBOARD_SENDS_SILENT_MAX,
  DASHBOARD_SENDS_SKEW_MS,
  DASHBOARD_SENDS_SLOW_MS,
  DASHBOARD_SENDS_TRIES,
  DASHBOARD_SENDS_UNSURE_DETAIL,
} from '#api/constants/dashboard-service-sends'
import { DASHBOARD_EMAIL_STATUSES } from '#api/constants/dashboard-sets'
import { isLately } from '#api/lib/dashboard/lately'
import { letterAddressOf } from '#api/lib/dashboard/letter-files'
import { oneLine } from '#api/lib/dashboard/mail-text'
import { recentMap } from '#api/lib/dashboard/recent-map'
import {
  deferredWith,
  doubtfulWith,
  refusedWith,
  takenUnsure,
  takenWith,
  unreachedWith,
} from '#api/lib/dashboard/transport-result'
import type { DashboardEmailRow, DashboardTransportResult } from '#api/types/interfaces/dashboard'
import type {
  DashboardKnownSend,
  DashboardOpenSend,
  DashboardSendAsked,
  DashboardSendPlace,
  DashboardSendReport,
  DashboardSendTrace,
  DashboardServiceSends,
  DashboardServiceSendsOptions,
} from '#api/types/interfaces/dashboard-service-link'

const bareOf = (given: string): string => letterAddressOf(given).email.toLowerCase()

export const sendTraceOf = ({
  from,
  to,
  cc,
  bcc,
  subject,
}: Pick<DashboardEmailRow, 'from' | 'to' | 'cc' | 'bcc' | 'subject'>): DashboardSendTrace => ({
  from: bareOf(from),
  recipients: [...to, ...cc, ...bcc].map(bareOf),
  subject: oneLine(subject),
})

export const sendTraceFits = (
  { from, recipients, subject }: DashboardSendTrace,
  { sender, recipient, subject: told }: Omit<DashboardSendReport, 'at'>,
): boolean =>
  from === sender && recipients.includes(recipient) && (told === null || told === subject)

export const serviceSends = ({
  now,
  wait,
  probe,
}: DashboardServiceSendsOptions): DashboardServiceSends => {
  const known = recentMap<DashboardKnownSend>(DASHBOARD_SENDS_KNOWN_MAX)
  const open = new Map<string, DashboardOpenSend>()
  const places = new Map<string, DashboardSendPlace>()

  const placeOf = (name: string): DashboardSendPlace => {
    const held = places.get(name)
    if (held) return held
    const place: DashboardSendPlace = {
      asking: null,
      at: Number.NEGATIVE_INFINITY,
      there: false,
      since: null,
      silent: 0,
      silentAt: Number.NEGATIVE_INFINITY,
      detail: '',
    }
    places.set(name, place)
    return place
  }

  const reachNoted = (place: DashboardSendPlace, there: boolean): void => {
    place.at = now()
    place.there = there
    place.since = there ? (place.since ?? now()) : null
  }

  const probed = async (name: string, place: DashboardSendPlace): Promise<boolean> => {
    const there = await probe(name).catch(() => false)
    place.asking = null
    reachNoted(place, there)
    return there
  }

  const reaches = (name: string, after: number): Promise<boolean> => {
    const place = placeOf(name)
    if (place.at > after && place.at <= now()) return Promise.resolve(place.there)
    place.asking ??= probed(name, place)
    return place.asking
  }

  const answerNoted = (
    place: DashboardSendPlace,
    { accepted, doubtful, unreachable, waitsFor, detail }: DashboardTransportResult,
    took: number,
  ): void => {
    if (accepted) {
      reachNoted(place, true)
      place.silent = 0
      return
    }
    if (!unreachable || waitsFor || (!doubtful && took < DASHBOARD_SENDS_SLOW_MS)) return
    place.silent += 1
    place.silentAt = now()
    place.detail = detail
  }

  const opened = (
    id: string,
    { asked, trace }: Pick<DashboardSendAsked, 'asked' | 'trace'>,
  ): DashboardOpenSend => {
    const entry: DashboardOpenSend = {
      asked,
      since: now(),
      triedAt: now(),
      tries: 0,
      flying: false,
      detail: '',
      messageId: null,
      heardAt: 0,
      tell: null,
      trace,
    }
    open.set(id, entry)
    for (const [old, { since, flying }] of open) {
      if (open.size <= DASHBOARD_SENDS_OPEN_MAX && now() - since < DASHBOARD_SENDS_OPEN_MS) break
      if (!flying) open.delete(old)
    }
    return entry
  }

  const of = (id: string): DashboardTransportResult | null => {
    const entry = open.get(id)
    if (entry?.messageId) {
      known.set(id, { at: entry.heardAt, result: takenWith(entry.messageId) })
      if (!entry.flying) open.delete(id)
    }
    const held = known.get(id)
    if (!held) return null
    const { at, result } = held
    const isLate =
      result.status === DASHBOARD_EMAIL_STATUSES.QUEUED && now() - at >= DASHBOARD_SENDS_FRESH_MS
    return isLate ? { ...result, status: DASHBOARD_EMAIL_STATUSES.SENT } : result
  }

  const putOff = async ({
    id,
    place: name,
    asked,
    heard,
  }: DashboardSendAsked): Promise<DashboardTransportResult | null> => {
    const place = placeOf(name)
    const entry = open.get(id)
    const isQuiet =
      place.silent >= DASHBOARD_SENDS_SILENT_MAX &&
      isLately(place.silentAt, now(), DASHBOARD_SENDS_QUIET_MS)
    if (!entry) {
      if (!isQuiet) return null
      if (!asked) return deferredWith(place.detail)
      const there = await reaches(name, now() - DASHBOARD_SENDS_REACHED_MS)
      return there ? null : unreachedWith(place.detail)
    }
    if (entry.flying || (isQuiet && !asked)) return doubtfulWith(entry.detail)
    if (!(await reaches(name, now() - DASHBOARD_SENDS_REACHED_MS))) {
      return doubtfulWith(entry.detail)
    }
    if (asked || !heard) return null
    const restedFrom = Math.max(entry.triedAt, place.since ?? now())
    if (now() - restedFrom < DASHBOARD_SENDS_REST_MS) return doubtfulWith(entry.detail)
    if (entry.tries < DASHBOARD_SENDS_TRIES) return null
    open.delete(id)
    return refusedWith(DASHBOARD_SENDS_UNSURE_DETAIL)
  }

  const doubted = async (
    entry: DashboardOpenSend,
    { id, place, asked, heard }: DashboardSendAsked,
    { detail }: DashboardTransportResult,
  ): Promise<DashboardTransportResult> => {
    entry.tries += 1
    entry.detail = detail
    const reaching = reaches(place, now())
    if (heard && !entry.messageId) {
      const told = new Promise<void>((resolve) => {
        entry.tell = resolve
      })
      await Promise.race([
        told,
        reaching.then((there) => (there ? wait(DASHBOARD_SENDS_REPORT_MS) : undefined)),
      ])
    }
    const there = entry.messageId !== null || (await reaching)
    entry.triedAt = now()
    entry.flying = false
    const found = of(id)
    if (found) return found
    if (asked || heard || !there) return doubtfulWith(detail)
    const result = takenUnsure()
    known.set(id, { at: now(), result })
    open.delete(id)
    return result
  }

  const settled = (
    entry: DashboardOpenSend,
    { id }: DashboardSendAsked,
    result: DashboardTransportResult,
  ): DashboardTransportResult => {
    if (result.unreachable && entry.tries > 0) return { ...result, doubtful: true }
    if (result.accepted) known.set(id, { at: now(), result })
    open.delete(id)
    return result
  }

  return {
    of,
    once: async (asked, send) => {
      const { id, place } = asked
      const before = of(id) ?? (await putOff(asked)) ?? of(id)
      if (before) return before
      const entry = open.get(id) ?? opened(id, asked)
      if (entry.flying) return doubtfulWith(entry.detail)
      entry.flying = true
      const started = now()
      try {
        const result = await send()
        answerNoted(placeOf(place), result, now() - started)
        return result.doubtful
          ? await doubted(entry, asked, result)
          : settled(entry, asked, result)
      } finally {
        entry.flying = false
        if (entry.tries === 0) open.delete(id)
      }
    },
    reaches,
    told: (id, messageId, at) => {
      const entry = open.get(id)
      if (entry && !entry.messageId) {
        entry.messageId = messageId
        entry.heardAt = at
        entry.tell?.()
      }
      if (!entry && !known.get(id)) known.set(id, { at, result: takenWith(messageId) })
    },
    holderOf: (messageId) =>
      [...open].find(([, entry]) => entry.messageId === messageId)?.[0] ?? null,
    like: (report) =>
      [...open].flatMap(([id, { trace, messageId, since, triedAt, flying }]) => {
        const last = flying ? now() : triedAt
        const isNear =
          report.at >= since - DASHBOARD_SENDS_SKEW_MS &&
          report.at <= last + DASHBOARD_SENDS_LIKE_MS
        return trace && !messageId && isNear && sendTraceFits(trace, report) ? [id] : []
      }),
    holds: (id) => {
      const entry = open.get(id)
      return entry !== undefined && !entry.asked && now() - entry.since < DASHBOARD_SENDS_OPEN_MS
    },
    isLeaving: (id) => {
      const entry = open.get(id)
      return entry !== undefined && entry.flying && entry.tries === 0
    },
    resumed: (id, since, trace) => {
      if (open.has(id) || known.get(id)) return
      Object.assign(opened(id, { asked: false, trace }), { since, triedAt: since, tries: 1 })
    },
  }
}
