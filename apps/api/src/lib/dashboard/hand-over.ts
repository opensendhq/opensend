import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_LETTER_REFUSED } from '#api/constants/dashboard-emails'
import {
  DASHBOARD_IMAGE_LANES,
  DASHBOARD_IMAGE_STATUSES,
  DASHBOARD_IMAGES_PER_TICK,
  DASHBOARD_IMAGES_SEEN_MAX,
} from '#api/constants/dashboard-images'
import { DASHBOARD_PLATFORM_LINK_REFUSALS } from '#api/constants/dashboard-platform'
import { DASHBOARD_SENDS_UNCONNECTED } from '#api/constants/dashboard-service-sends'
import { DASHBOARD_COLLECTIONS, DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { DashboardError } from '#api/lib/dashboard/errors'
import {
  hostedFontsRebased,
  htmlImagesMentioned,
  htmlImagesSwapped,
} from '#api/lib/dashboard/image-places'
import { copyImage, hostedAddress, imageHostOf, imageIdOf } from '#api/lib/dashboard/image-rows'
import { inLanes } from '#api/lib/dashboard/lanes'
import { emailFits } from '#api/lib/dashboard/letter-size'
import { withWrittenText } from '#api/lib/dashboard/letter-text'
import { withOwnTracking } from '#api/lib/dashboard/own-tracking'
import { publicAddressOf } from '#api/lib/dashboard/public-address'
import { sandboxStaged } from '#api/lib/dashboard/sandbox'
import { deferredWith, letterCanWait, waitingWith } from '#api/lib/dashboard/transport-result'
import { createLog } from '#api/lib/log'
import type {
  DashboardOutgoing,
  DashboardPorts,
  DashboardSandboxStaged,
  DashboardSendTracking,
  DashboardStore,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardHandOver,
  DashboardHandOvers,
  DashboardImageHost,
  DashboardImageRow,
} from '#api/types/interfaces/dashboard-images'
import type { DashboardSendAhead } from '#api/types/interfaces/dashboard-trips'

const log = createLog(DASHBOARD_LOG_SCOPE)

export const linkAsked = (
  ports: DashboardPorts,
  workspaceId: string,
): DashboardSendAhead['link'] => ports.link?.(workspaceId).catch(() => null)

const settledOf = async (
  store: DashboardStore,
  ports: DashboardPorts,
  host: DashboardImageHost,
  rows: DashboardImageRow[],
): Promise<DashboardImageRow[]> => {
  const waiting = rows
    .filter((row) => row.status === DASHBOARD_IMAGE_STATUSES.PENDING)
    .slice(0, DASHBOARD_IMAGES_PER_TICK)
  if (waiting.length === 0) return rows
  const copies = await inLanes(waiting, DASHBOARD_IMAGE_LANES, (row) =>
    copyImage(store, ports, host, row, false),
  )
  const copied = new Map(copies.map((row) => [row.id, row]))
  return rows.map((row) => copied.get(row.id) ?? row)
}

const copiesOf = async (
  store: DashboardStore,
  ports: DashboardPorts,
  host: DashboardImageHost,
  workspaceId: string,
  letters: DashboardOutgoing[],
): Promise<Map<string, string | null>> => {
  const copies = new Map<string, string | null>()
  const mentioned = [
    ...new Set(letters.flatMap((letter) => htmlImagesMentioned(letter.email.html ?? ''))),
  ].slice(0, DASHBOARD_IMAGES_SEEN_MAX)
  if (mentioned.length === 0) return copies
  const ids = await Promise.all(
    mentioned.map((address) => imageIdOf(ports, workspaceId, address)),
  )
  const found = await store.getMany(DASHBOARD_COLLECTIONS.IMAGES, workspaceId, ids)
  for (const row of await settledOf(store, ports, host, found)) {
    copies.set(
      row.source,
      row.status === DASHBOARD_IMAGE_STATUSES.READY && row.key
        ? hostedAddress(host.origin, row.key)
        : null,
    )
  }
  return copies
}

const hostedFontsOf = (ports: DashboardPorts, letters: DashboardOutgoing[]): DashboardOutgoing[] =>
  letters.map((letter) => {
    const { html } = letter.email
    if (!html) return letter
    const rebased = hostedFontsRebased(html, ports.appUrl)
    return rebased === html ? letter : { ...letter, email: { ...letter.email, html: rebased } }
  })

export const htmlWithCopies = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspaceId: string,
  html: string,
): Promise<string> => {
  const rebased = hostedFontsRebased(html, ports.appUrl)
  const host = imageHostOf(ports)
  if (!host) return rebased
  const mentioned = [...new Set(htmlImagesMentioned(rebased))].slice(0, DASHBOARD_IMAGES_SEEN_MAX)
  if (mentioned.length === 0) return rebased
  const ids = await Promise.all(mentioned.map((address) => imageIdOf(ports, workspaceId, address)))
  const copies = new Map<string, string | null>()
  for (const row of await store.getMany(DASHBOARD_COLLECTIONS.IMAGES, workspaceId, ids)) {
    if (row.status === DASHBOARD_IMAGE_STATUSES.READY && row.key) {
      copies.set(row.source, hostedAddress(host.origin, row.key))
    }
  }
  return copies.size > 0 ? htmlImagesSwapped(rebased, copies) : rebased
}

export const withHostedImages = async (
  store: DashboardStore,
  ports: DashboardPorts,
  given: DashboardOutgoing[],
): Promise<DashboardOutgoing[]> => {
  const letters = hostedFontsOf(ports, given)
  const host = imageHostOf(ports)
  if (!host || !publicAddressOf(host.origin)) return letters
  try {
    const byWorkspace = new Map<string, Map<string, string | null>>()
    for (const workspaceId of new Set(letters.map((letter) => letter.email.workspaceId))) {
      const theirs = letters.filter((letter) => letter.email.workspaceId === workspaceId)
      byWorkspace.set(workspaceId, await copiesOf(store, ports, host, workspaceId, theirs))
    }
    return letters.map((letter) => {
      const copies = byWorkspace.get(letter.email.workspaceId)
      const { html } = letter.email
      if (!html || !copies || copies.size === 0) return letter
      const linked = htmlImagesSwapped(html, copies)
      return linked === html ? letter : { ...letter, email: { ...letter.email, html: linked } }
    })
  } catch (cause) {
    log.error('image_swap_failed', { cause })
    return letters
  }
}

const waitedOut = (letters: DashboardOutgoing[], cause: unknown): DashboardTransportResult => {
  if (!(cause instanceof DashboardError) || !letters.every(letterCanWait)) throw cause
  const { code, message } = cause
  if (code === DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE) return deferredWith(message)
  if (DASHBOARD_PLATFORM_LINK_REFUSALS.includes(code)) return waitingWith(message)
  throw cause
}

const unconnectedOn = ({ selfHosted }: DashboardPorts): DashboardTransportResult | undefined =>
  selfHosted ? waitingWith(DASHBOARD_SENDS_UNCONNECTED) : undefined

const manyDelivered = async (
  ports: DashboardPorts,
  letters: DashboardOutgoing[],
  tracking: DashboardSendTracking,
  link: DashboardSendAhead['link'],
): Promise<DashboardTransportResult[] | undefined> => {
  if (!ports.deliverMany) {
    const unsent = unconnectedOn(ports)
    return unsent && letters.map(() => unsent)
  }
  const counted = await withOwnTracking(ports, withWrittenText(ports, letters), tracking)
  return ports.deliverMany(counted, tracking, link).catch((cause: unknown) => {
    const result = waitedOut(letters, cause)
    return letters.map(() => result)
  })
}

const oneDelivered = async (
  ports: DashboardPorts,
  letter: DashboardOutgoing,
  tracking: DashboardSendTracking,
  link: DashboardSendAhead['link'],
): Promise<DashboardTransportResult | undefined> => {
  if (!ports.deliver) return unconnectedOn(ports)
  const written = withWrittenText(ports, [letter])
  const [counted = letter] = await withOwnTracking(ports, written, tracking)
  return ports
    .deliver(counted, tracking, link)
    .catch((cause: unknown) => waitedOut([letter], cause))
}

export const handOver = async (
  store: DashboardStore,
  ports: DashboardPorts,
  letter: DashboardOutgoing,
  tracking: DashboardSendTracking,
  { letters, link }: DashboardSendAhead = {},
): Promise<DashboardHandOver> => {
  const [sent = letter] = await (letters ?? withHostedImages(store, ports, [letter]))
  if (!emailFits(sent.email)) return { letter: sent, handed: DASHBOARD_LETTER_REFUSED }
  const [staged] = await sandboxStaged(store, ports, [sent])
  if (staged?.result) return { letter: staged.letter, handed: staged.result }
  return { letter: sent, handed: await oneDelivered(ports, sent, tracking, link) }
}

export const handOverMany = async (
  store: DashboardStore,
  ports: DashboardPorts,
  batch: DashboardOutgoing[],
  tracking: DashboardSendTracking,
  { letters, link }: DashboardSendAhead = {},
): Promise<DashboardHandOvers> => {
  const sent = await (letters ?? withHostedImages(store, ports, batch))
  const fitting = sent.filter((letter) => emailFits(letter.email))
  const kept = new Set(fitting)
  const played = (await sandboxStaged(store, ports, fitting)).values()
  const staged = sent.map(
    (letter): DashboardSandboxStaged =>
      (kept.has(letter) ? played.next().value : null) ?? {
        letter,
        result: DASHBOARD_LETTER_REFUSED,
      },
  )
  const real = staged.flatMap((each) => (each.result ? [] : [each.letter]))
  if (real.length === staged.length) {
    return { batch: sent, results: await manyDelivered(ports, sent, tracking, link) }
  }
  const carried = real.length > 0 ? await manyDelivered(ports, real, tracking, link) : []
  const waiting = [...(carried ?? [])]
  return {
    batch: staged.map((each) => each.letter),
    results: staged.map((each) => each.result ?? (carried ? waiting.shift() : undefined)),
  }
}
