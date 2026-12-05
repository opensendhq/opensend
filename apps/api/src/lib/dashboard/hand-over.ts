import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import {
  DASHBOARD_IMAGE_SRC,
  DASHBOARD_IMAGE_STATUSES,
  DASHBOARD_IMAGE_URL,
  DASHBOARD_IMAGES_SEEN_MAX,
} from '#api/constants/dashboard-images'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { plainAddress } from '#api/lib/dashboard/image-discovery'
import { hostedAddress, imageHostOf, imageIdOf } from '#api/lib/dashboard/image-rows'
import { publicAddressOf } from '#api/lib/dashboard/public-address'
import { sandboxStaged } from '#api/lib/dashboard/sandbox'
import { createLog } from '#api/lib/log'
import type {
  DashboardOutgoing,
  DashboardPorts,
  DashboardSendTracking,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardHandOver,
  DashboardHandOvers,
  DashboardImageHost,
} from '#api/types/interfaces/dashboard-images'

const log = createLog(DASHBOARD_LOG_SCOPE)

const mentionedIn = (html: string): string[] => [
  ...[...html.matchAll(DASHBOARD_IMAGE_SRC)].flatMap((match) =>
    match[3] ? [plainAddress(match[3])] : [],
  ),
  ...[...html.matchAll(DASHBOARD_IMAGE_URL)].flatMap((match) =>
    match[2] ? [plainAddress(match[2])] : [],
  ),
]

const swapped = (html: string, copies: Map<string, string>): string =>
  html
    .replace(DASHBOARD_IMAGE_SRC, (whole: string, lead: string, quote: string, address: string) => {
      const copy = copies.get(plainAddress(address))
      return copy ? `${lead}${quote}${copy}${quote}` : whole
    })
    .replace(DASHBOARD_IMAGE_URL, (whole: string, lead: string, address: string, tail: string) => {
      const copy = copies.get(plainAddress(address))
      return copy ? `${lead}${copy}${tail}` : whole
    })

const copiesOf = async (
  store: DashboardStore,
  ports: DashboardPorts,
  host: DashboardImageHost,
  workspaceId: string,
  letters: DashboardOutgoing[],
): Promise<Map<string, string>> => {
  const copies = new Map<string, string>()
  const mentioned = [
    ...new Set(letters.flatMap((letter) => mentionedIn(letter.email.html ?? ''))),
  ].slice(0, DASHBOARD_IMAGES_SEEN_MAX)
  if (mentioned.length === 0) return copies
  const ids = await Promise.all(
    mentioned.map((address) => imageIdOf(ports, workspaceId, address)),
  )
  const rows = await store.getMany(DASHBOARD_COLLECTIONS.IMAGES, workspaceId, ids)
  const ready = rows.filter((row) => row.status === DASHBOARD_IMAGE_STATUSES.READY && row.key)
  if (ready.length === 0) return copies
  const workspace = await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)
  if (workspace?.hostImages === false) return copies
  for (const row of ready) {
    if (row.key) copies.set(row.source, hostedAddress(host.origin, row.key))
  }
  return copies
}

export const withHostedImages = async (
  store: DashboardStore,
  ports: DashboardPorts,
  letters: DashboardOutgoing[],
): Promise<DashboardOutgoing[]> => {
  const host = imageHostOf(ports)
  if (!host || !publicAddressOf(host.origin)) return letters
  try {
    const byWorkspace = new Map<string, Map<string, string>>()
    for (const workspaceId of new Set(letters.map((letter) => letter.email.workspaceId))) {
      const theirs = letters.filter((letter) => letter.email.workspaceId === workspaceId)
      byWorkspace.set(workspaceId, await copiesOf(store, ports, host, workspaceId, theirs))
    }
    return letters.map((letter) => {
      const copies = byWorkspace.get(letter.email.workspaceId)
      const { html } = letter.email
      if (!html || !copies || copies.size === 0) return letter
      const linked = swapped(html, copies)
      return linked === html ? letter : { ...letter, email: { ...letter.email, html: linked } }
    })
  } catch (cause) {
    log.error('image_swap_failed', { cause })
    return letters
  }
}

export const handOver = async (
  store: DashboardStore,
  ports: DashboardPorts,
  letter: DashboardOutgoing,
  tracking: DashboardSendTracking,
): Promise<DashboardHandOver> => {
  const [sent = letter] = await withHostedImages(store, ports, [letter])
  const [staged] = await sandboxStaged(store, ports, [sent])
  if (staged?.result) return { letter: staged.letter, handed: staged.result }
  return { letter: sent, handed: await ports.deliver?.(sent, tracking) }
}

export const handOverMany = async (
  store: DashboardStore,
  ports: DashboardPorts,
  batch: DashboardOutgoing[],
  tracking: DashboardSendTracking,
): Promise<DashboardHandOvers> => {
  const sent = await withHostedImages(store, ports, batch)
  const staged = await sandboxStaged(store, ports, sent)
  const real = staged.flatMap((each) => (each.result ? [] : [each.letter]))
  if (real.length === staged.length) {
    return { batch: sent, results: await ports.deliverMany?.(sent, tracking) }
  }
  const carried = real.length > 0 ? await ports.deliverMany?.(real, tracking) : []
  const waiting = [...(carried ?? [])]
  return {
    batch: staged.map((each) => each.letter),
    results: staged.map((each) => each.result ?? (carried ? waiting.shift() : undefined)),
  }
}
