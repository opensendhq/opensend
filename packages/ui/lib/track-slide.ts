import { TAB_SLIDE_MS, TAB_SLIDE_SHARES, TAB_TRACK_SELECTOR } from '#ui/constants/lib'
import { prefersStillMotion } from '#ui/lib/motion-preference'
import type { TrackBox } from '#ui/types/interfaces/lib'
import { boxInTrack } from '#ui/lib/glass-track'

const shown = new Map<string, HTMLElement>()

const departures = new Map<string, TrackBox>()

const trackOf = (node: HTMLElement): HTMLElement | null =>
  node.closest<HTMLElement>(TAB_TRACK_SELECTOR)

export const noteDeparture = (id: string): void => {
  const node = shown.get(id)
  const track = node && trackOf(node)
  if (!node || !track || departures.has(id)) return
  departures.set(id, boxInTrack(track, node))
  queueMicrotask(() => departures.delete(id))
}

const slide = (node: HTMLElement, from: TrackBox, to: TrackBox): void => {
  const x = from.left - to.left
  const y = from.top - to.top
  const wider = from.width - to.width
  const taller = from.height - to.height
  if (!from.width || !to.width || (!x && !y && !wider && !taller)) return

  node.animate(
    TAB_SLIDE_SHARES.map((share) => ({
      transform: `translate(${x * share}px, ${y * share}px)`,
      ...(wider ? { width: `${to.width + wider * share}px` } : undefined),
      ...(taller ? { height: `${to.height + taller * share}px` } : undefined),
    })),
    TAB_SLIDE_MS,
  )
}

export const slideFromDeparture = (id: string, node: HTMLElement): void => {
  shown.set(id, node)
  const from = departures.get(id)
  const track = trackOf(node)
  if (from && track && !prefersStillMotion()) slide(node, from, boxInTrack(track, node))
}

export const leaveTrack = (id: string, node: HTMLElement): void => {
  if (shown.get(id) !== node) return
  noteDeparture(id)
  shown.delete(id)
}
