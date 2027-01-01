import {
  CLOUDFLARE_EMAIL_CORRELATION_LOOKED,
  CLOUDFLARE_EMAIL_CORRELATION_MS,
  CLOUDFLARE_EMAIL_CORRELATION_ROWS,
  CLOUDFLARE_EMAIL_CORRELATION_SKEW_MS,
  CLOUDFLARE_EMAIL_ID_HOST,
  CLOUDFLARE_EMAIL_ID_SHAPE,
} from '#api/constants/cloudflare-email'
import { DASHBOARD_BODY_FIELDS, DASHBOARD_DOMAIN_NAME_FIELD } from '#api/constants/dashboard'
import { DASHBOARD_SCHEDULE_MAX_MS } from '#api/constants/dashboard-emails'
import { DASHBOARD_SENDS_LIKE_MS } from '#api/constants/dashboard-service-sends'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_MODES,
} from '#api/constants/dashboard-sets'
import { WHITESPACE_RUN } from '#api/constants/template-design'
import { cloudflareLocalPartOf } from '#api/lib/dashboard/cloudflare-email-ids'
import {
  cloudflareLettersFree,
  cloudflareLettersLeft,
  cloudflareReportNamed,
  cloudflareReportNoted,
} from '#api/lib/dashboard/cloudflare-email-notes'
import { cloudflarePlaceOf } from '#api/lib/dashboard/cloudflare-email-place'
import { inChunks } from '#api/lib/dashboard/lanes'
import { sendTraceFits, sendTraceOf } from '#api/lib/dashboard/service-sends'
import type {
  DashboardDomainRow,
  DashboardEmailRow,
  DashboardRowMatch,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardPlatformDeps } from '#api/types/interfaces/dashboard-platform'
import type { DashboardSendReport } from '#api/types/interfaces/dashboard-service-link'
import type {
  CloudflareEmailAnswered,
  CloudflareEmailCandidate,
  CloudflareEmailFound,
  CloudflareEmailReport,
  CloudflareEmailReported,
  CloudflareEmailRowsFound,
  DashboardCloudflareEmail,
} from '#api/types/interfaces/cloudflare-email'

const { DOMAINS, EMAILS } = DASHBOARD_COLLECTIONS

const { QUEUED } = DASHBOARD_EMAIL_STATUSES

const letterOf = (row: DashboardEmailRow, leftAt?: number): CloudflareEmailAnswered => ({
  workspaceId: row.workspaceId,
  letterId: row.id,
  trace: sendTraceOf(row),
  at: leftAt ?? Math.max(row.createdAt, row.scheduledAt ?? 0),
  told: null,
})

const isInTime = ({ at }: CloudflareEmailAnswered, report: DashboardSendReport): boolean =>
  at >= report.at - CLOUDFLARE_EMAIL_CORRELATION_MS &&
  at <= report.at + CLOUDFLARE_EMAIL_CORRELATION_SKEW_MS

const isHanded = ({ mode, providerId, status }: DashboardEmailRow): boolean =>
  mode !== DASHBOARD_MODES.TEST &&
  (providerId === null ? status === QUEUED : CLOUDFLARE_EMAIL_ID_SHAPE.test(providerId))

const isNamedIn = ({ providerId }: DashboardEmailRow, messageId: string): boolean =>
  providerId !== null && cloudflareLocalPartOf(providerId) === cloudflareLocalPartOf(messageId)

const farFrom = ({ at: handed }: CloudflareEmailAnswered, at: number): number =>
  handed <= at ? at - handed : CLOUDFLARE_EMAIL_CORRELATION_MS + handed - at

const nearestTo = (at: number, letters: CloudflareEmailAnswered[]): CloudflareEmailAnswered[] =>
  letters.toSorted((one, other) => farFrom(one, at) - farFrom(other, at))

const isLikely = (
  letter: CloudflareEmailAnswered,
  { messageId, report: { at } }: CloudflareEmailReported,
): boolean =>
  letter.told === messageId ||
  (letter.told === null && farFrom(letter, at) <= DASHBOARD_SENDS_LIKE_MS)

const nearestFree = async (
  store: DashboardStore,
  reported: CloudflareEmailReported,
  letters: CloudflareEmailAnswered[],
): Promise<CloudflareEmailAnswered | null> => {
  const sorted = nearestTo(reported.report.at, letters)
  let kept: CloudflareEmailAnswered | null = null
  for (const part of inChunks(sorted, CLOUDFLARE_EMAIL_CORRELATION_LOOKED)) {
    const free = await cloudflareLettersFree(store, reported, part)
    const likely = free.find((letter) => isLikely(letter, reported))
    if (likely) return likely
    kept ??= free[0] ?? null
  }
  return kept
}

const rowsLike = async (
  store: DashboardStore,
  remembered: number,
  { workspaceId }: DashboardDomainRow,
  { isLast, isWhole, messageId, report }: CloudflareEmailReported,
): Promise<DashboardEmailRow[]> => {
  const { at, recipient, sender, subject } = report
  const oldest = at - CLOUDFLARE_EMAIL_CORRELATION_MS
  const since = isLast ? oldest : at - DASHBOARD_SENDS_LIKE_MS
  if (remembered <= since) return []
  const words = subject?.toLowerCase().split(WHITESPACE_RUN).filter(Boolean) ?? []
  const [longest = sender] = words.toSorted((one, other) => other.length - one.length)
  const people: Partial<DashboardRowMatch>[] = [
    { search: recipient },
    { search: longest, words: { all: [sender, ...words], none: [] } },
  ]
  const spans: Partial<DashboardRowMatch>[] = [
    { filters: { status: QUEUED }, since: oldest - DASHBOARD_SCHEDULE_MAX_MS },
    ...(isWhole
      ? []
      : [{ since, until: Math.min(at, remembered) + CLOUDFLARE_EMAIL_CORRELATION_SKEW_MS }]),
  ]
  const found = await Promise.all(
    spans.flatMap((span) =>
      people.map((asked) =>
        store.rows(EMAILS, {
          workspaceId,
          ...span,
          ...asked,
          without: DASHBOARD_BODY_FIELDS,
          limit: CLOUDFLARE_EMAIL_CORRELATION_ROWS,
          offset: 0,
        }),
      ),
    ),
  )
  const rows = new Map(found.flat().map((row) => [row.id, row]))
  return [...rows.values()].filter(
    (row) =>
      isHanded(row) &&
      (isNamedIn(row, messageId) || sendTraceFits(sendTraceOf(row), report)),
  )
}

const rowsFound = async (
  store: DashboardStore,
  link: DashboardCloudflareEmail,
  reported: CloudflareEmailReported,
): Promise<CloudflareEmailRowsFound> => {
  const { homes, messageId, report } = reported
  const remembered = link.answersFrom()
  const found = await Promise.all(
    homes.map(async (home) => {
      const rows = await rowsLike(store, remembered, home, reported)
      const left = await cloudflareLettersLeft(
        store,
        home.workspaceId,
        rows.map(({ id }) => id),
      )
      return rows.map((row) => ({
        letter: letterOf(row, left.get(row.id)),
        isNamed: isNamedIn(row, messageId),
        isTaken: row.providerId !== null,
        isInDoubt: row.providerId === null && left.has(row.id),
      }))
    }),
  )
  const all = found.flat()
  const inTime = all.filter(({ letter }) => isInTime(letter, report))
  return {
    named: all.find(({ isNamed }) => isNamed)?.letter ?? null,
    letters: inTime.filter(({ isTaken }) => isTaken).map(({ letter }) => letter),
    doubts: inTime.filter(({ isInDoubt }) => isInDoubt).map(({ letter }) => letter),
  }
}

const doubtsOf = (
  { sends }: DashboardCloudflareEmail,
  { homes: [home], messageId, report }: CloudflareEmailReported,
  kept: CloudflareEmailCandidate[],
): CloudflareEmailCandidate[] => {
  if (!home) return []
  const holder = sends.holderOf(messageId)
  const open = (holder === null ? sends.like(report) : [holder])
    .filter((id) => !kept.some(({ letterId }) => letterId === id))
    .map((letterId) => ({ workspaceId: home.workspaceId, letterId, told: null }))
  const all = [...kept, ...open]
  return holder === null ? all : all.filter(({ letterId }) => letterId === holder)
}

const chosenOf = async (
  store: DashboardStore,
  reported: CloudflareEmailReported,
  letters: CloudflareEmailAnswered[],
  doubts: CloudflareEmailCandidate[],
): Promise<CloudflareEmailCandidate | null> => {
  const { at, subject } = reported.report
  const unsure = await cloudflareLettersFree(store, reported, doubts)
  if (subject === null) {
    const free = [...(await cloudflareLettersFree(store, reported, letters)), ...unsure]
    return free.length === 1 ? (free[0] ?? null) : null
  }
  const near = await nearestFree(store, reported, letters)
  if (near && (unsure.length === 0 || at - near.at <= DASHBOARD_SENDS_LIKE_MS)) return near
  return unsure.length === 1 ? (unsure[0] ?? null) : null
}

const letterLike = async (
  store: DashboardStore,
  link: DashboardCloudflareEmail,
  reported: CloudflareEmailReported,
): Promise<CloudflareEmailCandidate | null> => {
  const { isWhole, report } = reported
  const recalled = isWhole
    ? []
    : link.answers
        .values()
        .filter((letter) => isInTime(letter, report) && sendTraceFits(letter.trace, report))
  const near = report.subject === null ? null : await nearestFree(store, reported, recalled)
  if (near && isLikely(near, reported)) return near
  const { named, letters, doubts } = await rowsFound(store, link, reported)
  if (named) return named
  const others = letters.filter(
    ({ letterId }) => !recalled.some((letter) => letter.letterId === letterId),
  )
  return chosenOf(
    store,
    reported,
    isWhole ? [] : [...recalled, ...others],
    doubtsOf(link, reported, doubts),
  )
}

const written = async (
  { store, ports }: DashboardPlatformDeps,
  letter: CloudflareEmailCandidate,
  messageId: string,
): Promise<CloudflareEmailFound> => {
  const { workspaceId, letterId } = letter
  if (letterId === null) return { email: null, letter }
  const row = await store.get(EMAILS, workspaceId, letterId)
  if (!row || row.providerId !== null) return { email: row, letter }
  const email = await store.amend(EMAILS, workspaceId, letterId, {
    at: ports.now(),
    when: { providerId: null, status: QUEUED },
    set: { providerId: messageId },
  })
  return { email, letter }
}

const exactOf = async (
  store: DashboardStore,
  { domain, messageId }: CloudflareEmailReport,
): Promise<DashboardEmailRow | null> => {
  const ids = new Set([messageId, `<${cloudflareLocalPartOf(messageId)}@${domain}>`])
  const rows = await Promise.all([...ids].map((id) => store.find(EMAILS, 'providerId', id)))
  return rows.find((row) => row !== null) ?? null
}

const homesOf = async (store: DashboardStore, domain: string): Promise<DashboardDomainRow[]> => {
  const held = await store.findMany(DOMAINS, DASHBOARD_DOMAIN_NAME_FIELD, domain)
  return held.filter(({ platformDomainId }) => cloudflarePlaceOf(platformDomainId))
}

const looked = async (
  deps: DashboardPlatformDeps,
  link: DashboardCloudflareEmail,
  heard: CloudflareEmailReport,
): Promise<CloudflareEmailFound> => {
  const { store, ports } = deps
  const { domain, messageId, report } = heard
  const isWhole = CLOUDFLARE_EMAIL_ID_HOST.test(messageId)
  const exact = await exactOf(store, heard)
  const known = exact
    ? letterOf(exact)
    : link.answers.get(cloudflareLocalPartOf(messageId))
  const homes = known ? [] : await homesOf(store, domain)
  const reported = { ...heard, homes, isWhole }
  const letter =
    known ??
    (await cloudflareReportNamed(store, reported)) ??
    (await letterLike(store, link, reported))
  if (!letter) return { email: null, letter }
  const { letterId } = letter
  if (!known && letterId !== null && link.sends.isLeaving(letterId)) {
    link.sends.told(letterId, messageId, report.at)
    return { email: null, letter }
  }
  if (!isWhole) await cloudflareReportNoted(store, letter, reported, ports.now())
  if (exact) return { email: exact, letter }
  if (!known && letterId !== null) link.sends.told(letterId, messageId, report.at)
  return written(deps, letter, messageId)
}

export const cloudflareEmailFound = (
  deps: DashboardPlatformDeps,
  link: DashboardCloudflareEmail,
  heard: CloudflareEmailReport,
): Promise<CloudflareEmailFound> => link.reportTurn(heard.domain, () => looked(deps, link, heard))
