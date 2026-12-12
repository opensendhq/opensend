import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import {
  DASHBOARD_DESIGN_IMAGE_PLACEHOLDER,
  DASHBOARD_DESIGN_KINDS,
} from '#api/constants/dashboard-design'
import {
  DASHBOARD_IMAGE_AMPERSAND,
  DASHBOARD_IMAGE_BACKGROUND,
  DASHBOARD_IMAGE_SAVING_METHODS,
  DASHBOARD_IMAGE_SLOT_START,
  DASHBOARD_IMAGE_TAG,
  DASHBOARD_IMAGE_URL,
  DASHBOARD_IMAGE_URL_MAX,
  DASHBOARD_IMAGES_PER_SAVE,
  DASHBOARD_IMAGES_SEEN_MAX,
  DASHBOARD_IMAGES_SWEEP_MAX,
} from '#api/constants/dashboard-images'
import { DASHBOARD_AUTOMATION_STEP_KINDS } from '#api/constants/dashboard-automations'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import {
  hostedPrefix,
  imageHostOf,
  imageIdOf,
  pendingImage,
} from '#api/lib/dashboard/image-rows'
import { publicAddressOf } from '#api/lib/dashboard/public-address'
import { createLog } from '#api/lib/log'
import type { DashboardContext } from '#api/types/interfaces/dashboard'
import type { DashboardDesignBlock } from '#api/types/interfaces/dashboard-design'
import type {
  DashboardImageBody,
  DashboardImageSteps,
} from '#api/types/interfaces/dashboard-images'
import type { DashboardDesignStyle } from '#api/types/types/dashboard-design'

const log = createLog(DASHBOARD_LOG_SCOPE)

export const plainAddress = (written: string): string =>
  written.replace(DASHBOARD_IMAGE_AMPERSAND, '&')

const styleAddresses = (style: DashboardDesignStyle | undefined): string[] => {
  const value = style?.[DASHBOARD_IMAGE_BACKGROUND]
  if (typeof value !== 'string') return []
  return [...value.matchAll(DASHBOARD_IMAGE_URL)].flatMap((match) => (match[2] ? [match[2]] : []))
}

const tagAddresses = (html: string): string[] =>
  [...html.matchAll(DASHBOARD_IMAGE_TAG)].flatMap((match) =>
    match[2] ? [plainAddress(match[2].trim())] : [],
  )

const blockAddresses = (blocks: DashboardDesignBlock[]): string[] =>
  blocks.flatMap((block) => [
    ...(block.kind === DASHBOARD_DESIGN_KINDS.IMG && block.src ? [block.src.trim()] : []),
    ...(block.kind === DASHBOARD_DESIGN_KINDS.HTML ? tagAddresses(block.text ?? '') : []),
    ...styleAddresses(block.style),
    ...blockAddresses(block.children ?? []),
  ])

export const imageAddressesIn = (body: DashboardImageBody, origin: string): string[] => {
  const written = body.design
    ? [...styleAddresses(body.design.style), ...blockAddresses(body.design.body)]
    : tagAddresses(body.html ?? '')
  const ours = hostedPrefix(origin)
  return [...new Set(written)]
    .filter(
      (address) =>
        address.length <= DASHBOARD_IMAGE_URL_MAX &&
        address !== DASHBOARD_DESIGN_IMAGE_PLACEHOLDER &&
        !address.includes(DASHBOARD_IMAGE_SLOT_START) &&
        !address.startsWith(ours) &&
        publicAddressOf(address) !== null,
    )
    .slice(0, DASHBOARD_IMAGES_SEEN_MAX)
}

export const findImages = async (
  context: DashboardContext,
  body: DashboardImageBody,
): Promise<number> => {
  const host = imageHostOf(context.ports)
  if (!host) return 0
  const addresses = imageAddressesIn(body, host.origin)
  if (addresses.length === 0) return 0
  const { store, ports, actor } = context
  const ids = await Promise.all(
    addresses.map((address) => imageIdOf(ports, actor.workspaceId, address)),
  )
  const known = new Set(
    (await store.getMany(DASHBOARD_COLLECTIONS.IMAGES, actor.workspaceId, ids)).map(
      (row) => row.id,
    ),
  )
  const now = ports.now()
  const fresh = addresses
    .flatMap((source, index) => {
      const id = ids[index]
      return id && !known.has(id) ? [pendingImage(actor.workspaceId, id, source, now)] : []
    })
    .slice(0, DASHBOARD_IMAGES_PER_SAVE)
  if (fresh.length === 0) return 0
  const workspace = await store.get(
    DASHBOARD_COLLECTIONS.WORKSPACES,
    actor.workspaceId,
    actor.workspaceId,
  )
  if (!workspace || workspace.hostImages === false) return 0
  return (await store.insertMany(DASHBOARD_COLLECTIONS.IMAGES, fresh)).length
}

const bodyOf = (saved: unknown): DashboardImageBody => {
  const held = (saved ?? {}) as Partial<DashboardImageBody>
  return { design: held.design ?? null, html: typeof held.html === 'string' ? held.html : null }
}

const bodiesOf = (saved: unknown): DashboardImageBody[] => {
  const steps = (saved ?? {}) as Partial<DashboardImageSteps>
  if (!Array.isArray(steps.steps)) return [bodyOf(saved)]
  return steps.steps
    .filter((step) => step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL)
    .map(bodyOf)
}

const foundIn = async (context: DashboardContext, saved: unknown): Promise<number> => {
  let found = 0
  for (const body of bodiesOf(saved)) found += await findImages(context, body)
  return found
}

export const imagesNoticed = async (
  name: string,
  context: DashboardContext,
  saved: unknown,
): Promise<void> => {
  if (!DASHBOARD_IMAGE_SAVING_METHODS.includes(name)) return
  const found = foundIn(context, saved).catch((cause: unknown) => {
    log.error('image_discovery_failed', { cause })
    return 0
  })
  if (context.defer) context.defer(found)
  else await found
}

const sweptBodies = async (context: DashboardContext): Promise<unknown[]> => {
  const { store, actor } = context
  const window = { workspaceId: actor.workspaceId, limit: DASHBOARD_IMAGES_SWEEP_MAX, offset: 0 }
  const [templates, broadcasts, flows] = await Promise.all([
    store.list(DASHBOARD_COLLECTIONS.TEMPLATES, window),
    store.list(DASHBOARD_COLLECTIONS.BROADCASTS, window),
    store.list(DASHBOARD_COLLECTIONS.AUTOMATION_FLOWS, window),
  ])
  return [
    ...templates.rows.flatMap((row) => (row.published ? [row, row.published] : [row])),
    ...broadcasts.rows,
    ...flows.rows,
  ]
}

export const imagesSwept = async (context: DashboardContext): Promise<void> => {
  const swept = sweptBodies(context)
    .then(async (bodies) => {
      for (const body of bodies) await foundIn(context, body)
    })
    .catch((cause: unknown) => {
      log.error('image_sweep_failed', { cause })
    })
  if (context.defer) context.defer(swept)
  else await swept
}
