import { animate } from 'motion/react'
import type { AnimationPlaybackControls, Transition } from 'motion/react'
import type { TrackBox } from '#ui/types/interfaces/lib'
import { TAB_TRACK_SELECTOR } from '#ui/constants/lib'
import { boxInTrack } from '#ui/lib/glass-track'

const departures = new Map<string, TrackBox>()

const trackOf = (node: HTMLElement): HTMLElement | null =>
  node.closest<HTMLElement>(TAB_TRACK_SELECTOR)

export const noteDeparture = (id: string, node: HTMLElement): void => {
  const track = trackOf(node)
  if (!track) return
  departures.set(id, boxInTrack(track, node))
  queueMicrotask(() => departures.delete(id))
}

export const slideFromDeparture = (
  id: string,
  node: HTMLElement,
  transition: Transition | null,
): AnimationPlaybackControls | null => {
  node.style.removeProperty('left')
  node.style.removeProperty('right')
  node.style.removeProperty('transform')

  const from = departures.get(id)
  const track = trackOf(node)
  if (!transition || !from || !track) return null

  const to = boxInTrack(track, node)
  const left = from.left - to.left
  const right = to.left + to.width - from.left - from.width
  const y = from.top - to.top
  if (!from.width || !to.width || (!left && !right && !y)) return null

  node.style.left = `${left}px`
  node.style.right = `${right}px`
  node.style.transform = `translateY(${y}px)`

  return animate(node, { left: [left, 0], right: [right, 0], y: [y, 0] }, transition)
}
