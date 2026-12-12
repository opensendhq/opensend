import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import {
  DASHBOARD_DESIGN_IMAGE_PLACEHOLDER,
  DASHBOARD_DESIGN_KINDS,
} from '#api/constants/dashboard-design'
import {
  DASHBOARD_HOSTED_KINDS,
  DASHBOARD_IMAGE_BACKGROUND,
  DASHBOARD_IMAGE_SAVING_METHODS,
  DASHBOARD_IMAGE_SLOT_START,
  DASHBOARD_IMAGE_SWEEP_DONE,
  DASHBOARD_IMAGE_SWEEP_DUE,
  DASHBOARD_IMAGE_SWEEP_FIELD,
  DASHBOARD_IMAGE_URL,
  DASHBOARD_IMAGE_URL_MAX,
  DASHBOARD_IMAGES_PER_SAVE,
  DASHBOARD_IMAGES_SEEN_MAX,
  DASHBOARD_IMAGES_SWEEP_MAX,
} from '#api/constants/dashboard-images'
import { DASHBOARD_AUTOMATION_STEP_KINDS } from '#api/constants/dashboard-automations'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import {
  cssFontAddresses,
  cssImageAddresses,
  hostedFontOf,
  htmlFontAddresses,
  htmlImageAddresses,
} from '#api/lib/dashboard/image-places'
import {
  hostedPrefix,
  imageHostOf,
  imageIdOf,
  pendingImage,
} from '#api/lib/dashboard/image-rows'
import { publicAddressOf } from '#api/lib/dashboard/public-address'
import { createLog } from '#api/lib/log'
import type {
  DashboardContext,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardDesignBlock } from '#api/types/interfaces/dashboard-design'
import type {
  DashboardHostedAddress,
  DashboardImageBody,
  DashboardImageSteps,
} from '#api/types/interfaces/dashboard-images'
import type { DashboardDesignStyle } from '#api/types/types/dashboard-design'
import type { DashboardHostedKind } from '#api/types/types/dashboard-images'

const log = createLog(DASHBOARD_LOG_SCOPE)

const styleAddresses = (style: DashboardDesignStyle | undefined): string[] => {
  const value = style?.[DASHBOARD_IMAGE_BACKGROUND]
  if (typeof value !== 'string') return []
  return [...value.matchAll(DASHBOARD_IMAGE_URL)].flatMap((match) => (match[2] ? [match[2]] : []))
}

const blockAddresses = (blocks: DashboardDesignBlock[]): string[] =>
  blocks.flatMap((block) => [
    ...(block.kind === DASHBOARD_DESIGN_KINDS.IMG && block.src ? [block.src.trim()] : []),
    ...(block.kind === DASHBOARD_DESIGN_KINDS.HTML ? htmlImageAddresses(block.text ?? '') : []),
    ...styleAddresses(block.style),
    ...blockAddresses(block.children ?? []),
  ])

const blockFontAddresses = (blocks: DashboardDesignBlock[]): string[] =>
  blocks.flatMap((block) => [
    ...(block.kind === DASHBOARD_DESIGN_KINDS.HTML ? htmlFontAddresses(block.text ?? '') : []),
    ...blockFontAddresses(block.children ?? []),
  ])

const kindOf =
  (kind: DashboardHostedKind) =>
  (address: string): DashboardHostedAddress => ({ address, kind })

export const imageAddressesIn = (
  body: DashboardImageBody,
  origin: string,
  appUrl: string | null,
): DashboardHostedAddress[] => {
  const images = body.design
    ? [
        ...styleAddresses(body.design.style),
        ...blockAddresses(body.design.body),
        ...cssImageAddresses(body.design.css ?? ''),
      ]
    : htmlImageAddresses(body.html ?? '')
  const fonts = body.design
    ? [
        ...(body.design.fonts ?? []).map((font) => font.url.trim()),
        ...blockFontAddresses(body.design.body),
        ...cssFontAddresses(body.design.css ?? ''),
      ]
    : htmlFontAddresses(body.html ?? '')
  const ours = hostedPrefix(origin)
  const seen = new Set<string>()
  return [
    ...images.map(kindOf(DASHBOARD_HOSTED_KINDS.IMAGE)),
    ...fonts.map(kindOf(DASHBOARD_HOSTED_KINDS.FONT)),
  ]
    .filter(({ address }) => {
      if (seen.has(address)) return false
      seen.add(address)
      return (
        address.length <= DASHBOARD_IMAGE_URL_MAX &&
        address !== DASHBOARD_DESIGN_IMAGE_PLACEHOLDER &&
        !address.includes(DASHBOARD_IMAGE_SLOT_START) &&
        !address.startsWith(ours) &&
        hostedFontOf(address, appUrl) === null &&
        publicAddressOf(address) !== null
      )
    })
    .slice(0, DASHBOARD_IMAGES_SEEN_MAX)
}

const foundFor = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspaceId: string,
  body: DashboardImageBody,
): Promise<number> => {
  const host = imageHostOf(ports)
  if (!host) return 0
  const addresses = imageAddressesIn(body, host.origin, ports.appUrl)
  if (addresses.length === 0) return 0
  const ids = await Promise.all(
    addresses.map(({ address }) => imageIdOf(ports, workspaceId, address)),
  )
  const known = new Set(
    (await store.getMany(DASHBOARD_COLLECTIONS.IMAGES, workspaceId, ids)).map((row) => row.id),
  )
  const now = ports.now()
  const fresh = addresses
    .flatMap(({ address, kind }, index) => {
      const id = ids[index]
      return id && !known.has(id) ? [pendingImage(workspaceId, id, address, now, kind)] : []
    })
    .slice(0, DASHBOARD_IMAGES_PER_SAVE)
  if (fresh.length === 0) return 0
  return (await store.insertMany(DASHBOARD_COLLECTIONS.IMAGES, fresh)).length
}

export const findImages = (context: DashboardContext, body: DashboardImageBody): Promise<number> =>
  foundFor(context.store, context.ports, context.actor.workspaceId, body)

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

const foundIn = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspaceId: string,
  saved: unknown,
): Promise<number> => {
  let found = 0
  for (const body of bodiesOf(saved)) found += await foundFor(store, ports, workspaceId, body)
  return found
}

export const imagesNoticed = async (
  name: string,
  context: DashboardContext,
  saved: unknown,
): Promise<void> => {
  if (!DASHBOARD_IMAGE_SAVING_METHODS.includes(name)) return
  const found = foundIn(context.store, context.ports, context.actor.workspaceId, saved).catch(
    (cause: unknown) => {
      log.error('image_discovery_failed', { cause })
      return 0
    },
  )
  if (context.defer) context.defer(found)
  else await found
}

const sweptBodies = async (store: DashboardStore, workspaceId: string): Promise<unknown[]> => {
  const window = { workspaceId, limit: DASHBOARD_IMAGES_SWEEP_MAX, offset: 0 }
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

export const sweepMarkedWorkspace = async (
  store: DashboardStore,
  ports: DashboardPorts,
): Promise<boolean> => {
  if (!imageHostOf(ports)) return false
  const marked = await store.find(
    DASHBOARD_COLLECTIONS.WORKSPACES,
    DASHBOARD_IMAGE_SWEEP_FIELD,
    DASHBOARD_IMAGE_SWEEP_DUE,
  )
  if (!marked) return false
  try {
    for (const body of await sweptBodies(store, marked.id)) {
      await foundIn(store, ports, marked.id, body)
    }
  } catch (cause) {
    log.error('image_sweep_failed', { cause })
  }
  await store.adjust(DASHBOARD_COLLECTIONS.WORKSPACES, marked.id, marked.id, {
    at: ports.now(),
    set: { [DASHBOARD_IMAGE_SWEEP_FIELD]: DASHBOARD_IMAGE_SWEEP_DONE },
  })
  return true
}
