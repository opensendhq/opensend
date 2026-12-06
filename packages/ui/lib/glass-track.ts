import {
  GLASS_ARMED_ATTRIBUTE,
  GLASS_COLLAPSED,
  GLASS_DIMMED,
  GLASS_DISABLED_SELECTOR,
  GLASS_FOCUS_VISIBLE_SELECTOR,
  GLASS_H_PROPERTY,
  GLASS_HIDDEN,
  GLASS_HIGHLIGHTED_ATTRIBUTE,
  GLASS_HIGHLIGHTED_SELECTOR,
  GLASS_ITEM_SELECTOR,
  GLASS_MUTATION_OPTIONS,
  GLASS_ON_PROPERTY,
  GLASS_OPEN_SELECTOR,
  GLASS_PSEUDO,
  GLASS_RADIUS_PROPERTY,
  GLASS_SCALE_SNAP,
  GLASS_SHOWN,
  GLASS_SKIP_SELECTOR,
  GLASS_SOURCES,
  GLASS_TRACK_ATTRIBUTE,
  GLASS_TRACK_KINDS,
  GLASS_TRACK_LEAVE_GRACE_MS,
  GLASS_TRACK_SELECTOR,
  GLASS_VISIBLE_OPACITY,
  GLASS_W_PROPERTY,
  GLASS_X_PROPERTY,
  GLASS_Y_PROPERTY,
} from '#ui/constants/lib'
import { KEYBOARD_MODALITY_KEYS, POINTER_KINDS } from '#ui/constants/ui'
import type { GlassTrackState, TrackBox } from '#ui/types/interfaces/lib'

const states = new WeakMap<HTMLElement, GlassTrackState>()
const shown = new Set<HTMLElement>()
const dirty = new Set<HTMLElement>()
let frame = 0
let installed = false
let pointer = ''
let resizes: ResizeObserver | null = null

const scaleOf = (drawn: number, laid: number): number => {
  const raw = laid > 0 ? drawn / laid : 1
  return Math.abs(raw - 1) < GLASS_SCALE_SNAP ? 1 : raw
}

export const boxInTrack = (track: HTMLElement, node: HTMLElement): TrackBox => {
  const trackBox = track.getBoundingClientRect()
  const nodeBox = node.getBoundingClientRect()
  const scaleX = scaleOf(trackBox.width, track.offsetWidth)
  const scaleY = scaleOf(trackBox.height, track.offsetHeight)

  return {
    left: (nodeBox.left - trackBox.left) / scaleX - track.clientLeft + track.scrollLeft,
    top: (nodeBox.top - trackBox.top) / scaleY - track.clientTop + track.scrollTop,
    width: nodeBox.width / scaleX,
    height: nodeBox.height / scaleY,
  }
}

const restingBoxInTrack = (track: HTMLElement, node: HTMLElement): TrackBox | null => {
  let left = 0
  let top = 0
  let current: HTMLElement = node

  while (current !== track) {
    left += current.offsetLeft
    top += current.offsetTop
    const parent = current.offsetParent
    if (!(parent instanceof HTMLElement)) return null
    if (parent !== track) {
      left += parent.clientLeft - parent.scrollLeft
      top += parent.clientTop - parent.scrollTop
    }
    current = parent
  }

  return { left, top, width: node.offsetWidth, height: node.offsetHeight }
}

const stateFor = (track: HTMLElement): GlassTrackState => {
  const known = states.get(track)
  if (known) return known
  const fresh: GlassTrackState = {
    item: null,
    last: null,
    hover: null,
    watched: null,
    box: null,
    lead: GLASS_SOURCES.FOCUS,
    leaving: 0,
  }
  states.set(track, fresh)
  return fresh
}

const isHighlightTrack = (track: HTMLElement): boolean =>
  track.getAttribute(GLASS_TRACK_ATTRIBUTE) === GLASS_TRACK_KINDS.HIGHLIGHT

const ownedBy = (track: HTMLElement, item: Element | null): item is HTMLElement =>
  item instanceof HTMLElement && item.isConnected && item.closest(GLASS_TRACK_SELECTOR) === track

const reachable = (track: HTMLElement, item: Element | null): item is HTMLElement =>
  ownedBy(track, item) && !item.matches(GLASS_SKIP_SELECTOR) && !item.matches(GLASS_DISABLED_SELECTOR)

const firstOwned = (track: HTMLElement, selector: string): HTMLElement | null =>
  Array.from(track.querySelectorAll<HTMLElement>(selector)).find(
    (item) => ownedBy(track, item) && !item.matches(GLASS_SKIP_SELECTOR),
  ) ?? null

const focusedIn = (track: HTMLElement): HTMLElement | null => {
  const active = document.activeElement
  if (!(active instanceof HTMLElement) || !active.matches(GLASS_FOCUS_VISIBLE_SELECTOR)) return null
  const item = active.closest(GLASS_ITEM_SELECTOR)
  return reachable(track, item) ? item : null
}

const targetOf = (track: HTMLElement): HTMLElement | null => {
  const state = states.get(track)
  const touching = pointer === POINTER_KINDS.TOUCH
  const keyed = touching
    ? null
    : isHighlightTrack(track)
      ? firstOwned(track, GLASS_HIGHLIGHTED_SELECTOR)
      : focusedIn(track)
  const pointed = state && reachable(track, state.hover) ? state.hover : null
  const chosen = state?.lead === GLASS_SOURCES.POINTER ? (pointed ?? keyed) : (keyed ?? pointed)
  return chosen ?? (touching ? null : firstOwned(track, GLASS_OPEN_SELECTOR))
}

const fillVisible = (track: HTMLElement): boolean =>
  Number.parseFloat(getComputedStyle(track, GLASS_PSEUDO).opacity) > GLASS_VISIBLE_OPACITY

const sameBox = (box: TrackBox | null, next: TrackBox): boolean =>
  box !== null &&
  box.left === next.left &&
  box.top === next.top &&
  box.width === next.width &&
  box.height === next.height

const watch = (track: HTMLElement, state: GlassTrackState, item: HTMLElement): void => {
  if (!resizes || state.watched === item) return
  if (state.watched) resizes.unobserve(state.watched)
  resizes.observe(track)
  resizes.observe(item)
  state.watched = item
}

const unwatch = (track: HTMLElement, state: GlassTrackState): void => {
  if (!resizes) return
  if (state.watched) resizes.unobserve(state.watched)
  resizes.unobserve(track)
  state.watched = null
}

const collapse = (track: HTMLElement, state: GlassTrackState): void => {
  track.removeAttribute(GLASS_ARMED_ATTRIBUTE)
  track.style.setProperty(GLASS_W_PROPERTY, GLASS_COLLAPSED)
  track.style.setProperty(GLASS_H_PROPERTY, GLASS_COLLAPSED)
  state.last = null
}

const leave = (track: HTMLElement): void => {
  const state = stateFor(track)
  window.clearTimeout(state.leaving)
  state.leaving = 0
  track.style.setProperty(GLASS_ON_PROPERTY, GLASS_HIDDEN)
  if (state.last && !state.last.isConnected) collapse(track, state)
  state.item = null
  state.box = null
  shown.delete(track)
  unwatch(track, state)
}

const forget = (track: HTMLElement): void => {
  const state = states.get(track)
  if (state) {
    window.clearTimeout(state.leaving)
    unwatch(track, state)
  }
  states.delete(track)
  shown.delete(track)
  dirty.delete(track)
}

const paint = (track: HTMLElement, item: HTMLElement): void => {
  const box = restingBoxInTrack(track, item) ?? boxInTrack(track, item)
  if (!box.width || !box.height) return leave(track)
  const state = stateFor(track)
  const on = item.matches(GLASS_DISABLED_SELECTOR) ? GLASS_DIMMED : GLASS_SHOWN

  if (state.item === item && sameBox(state.box, box)) {
    track.style.setProperty(GLASS_ON_PROPERTY, on)
    return
  }

  const glide = state.last !== null && state.last.isConnected && fillVisible(track)
  if (!glide) track.removeAttribute(GLASS_ARMED_ATTRIBUTE)
  track.style.setProperty(GLASS_X_PROPERTY, `${box.left}px`)
  track.style.setProperty(GLASS_Y_PROPERTY, `${box.top}px`)
  track.style.setProperty(GLASS_W_PROPERTY, `${box.width}px`)
  track.style.setProperty(GLASS_H_PROPERTY, `${box.height}px`)
  track.style.setProperty(GLASS_RADIUS_PROPERTY, getComputedStyle(item).borderRadius)
  track.style.setProperty(GLASS_ON_PROPERTY, on)
  if (!glide) {
    fillVisible(track)
    track.setAttribute(GLASS_ARMED_ATTRIBUTE, '')
  }

  state.item = item
  state.last = item
  state.box = box
  shown.add(track)
  watch(track, state, item)
}

const leaveSoon = (track: HTMLElement): void => {
  const state = states.get(track)
  if (!state || !state.item || state.leaving) return
  state.leaving = window.setTimeout(() => {
    state.leaving = 0
    if (!track.isConnected) return forget(track)
    const next = targetOf(track)
    if (next) paint(track, next)
    else leave(track)
  }, GLASS_TRACK_LEAVE_GRACE_MS)
}

const settle = (track: HTMLElement): void => {
  if (!track.isConnected) return forget(track)
  const state = states.get(track)
  const next = targetOf(track)

  if (next) {
    if (state) {
      window.clearTimeout(state.leaving)
      state.leaving = 0
    }
    return paint(track, next)
  }

  if (!state) return
  if (state.item && !state.item.isConnected) return leave(track)
  if (!state.item && state.last && !state.last.isConnected) return collapse(track, state)
  leaveSoon(track)
}

const flush = (): void => {
  frame = 0
  const batch = Array.from(dirty)
  dirty.clear()
  for (const track of batch) settle(track)
}

const touch = (track: HTMLElement): void => {
  dirty.add(track)
  if (!frame) frame = window.requestAnimationFrame(flush)
}

const onResize = (entries: ResizeObserverEntry[]): void => {
  for (const entry of entries) {
    const target = entry.target
    const track =
      target instanceof HTMLElement && shown.has(target)
        ? target
        : target.closest<HTMLElement>(GLASS_TRACK_SELECTOR)
    if (track && shown.has(track)) touch(track)
  }
}

const onMutations = (records: MutationRecord[]): void => {
  for (const record of records) {
    const target = record.target
    if (!(target instanceof Element)) continue
    const host = target.closest<HTMLElement>(GLASS_TRACK_SELECTOR)

    if (record.attributeName) {
      if (!host) continue
      if (
        record.attributeName === GLASS_HIGHLIGHTED_ATTRIBUTE &&
        target.hasAttribute(GLASS_HIGHLIGHTED_ATTRIBUTE)
      ) {
        stateFor(host).lead = GLASS_SOURCES.FOCUS
      }
      touch(host)
      continue
    }

    if (host && states.has(host)) touch(host)
    for (const node of Array.from(record.addedNodes)) {
      if (!(node instanceof HTMLElement)) continue
      if (node.matches(GLASS_TRACK_SELECTOR)) touch(node)
      for (const inner of Array.from(node.querySelectorAll<HTMLElement>(GLASS_TRACK_SELECTOR))) {
        touch(inner)
      }
    }
  }

  for (const track of Array.from(shown)) if (!track.isConnected) forget(track)
}

const onPointerOver = (event: PointerEvent): void => {
  pointer = event.pointerType
  if (event.pointerType === POINTER_KINDS.TOUCH || !(event.target instanceof Element)) return
  const track = event.target.closest<HTMLElement>(GLASS_TRACK_SELECTOR)
  if (!track) return
  if (event.pointerType === POINTER_KINDS.MOUSE && isHighlightTrack(track)) return
  const state = stateFor(track)
  const item = event.target.closest(GLASS_ITEM_SELECTOR)
  if (ownedBy(track, item)) state.hover = reachable(track, item) ? item : null
  state.lead = GLASS_SOURCES.POINTER
  touch(track)
}

const onPointerOut = (event: PointerEvent): void => {
  if (event.pointerType === POINTER_KINDS.TOUCH || !(event.target instanceof Element)) return
  const track = event.target.closest<HTMLElement>(GLASS_TRACK_SELECTOR)
  const state = track ? states.get(track) : undefined
  if (!track || !state) return
  const next = event.relatedTarget
  if (next instanceof Node && track.contains(next)) return
  state.hover = null
  touch(track)
}

const onPointerDown = (event: PointerEvent): void => {
  pointer = event.pointerType
}

const onFocusIn = (event: FocusEvent): void => {
  if (!(event.target instanceof Element)) return
  const track = event.target.closest<HTMLElement>(GLASS_TRACK_SELECTOR)
  if (!track) return
  stateFor(track).lead = GLASS_SOURCES.FOCUS
  touch(track)
}

const onFocusOut = (event: FocusEvent): void => {
  if (!(event.target instanceof Element)) return
  const track = event.target.closest<HTMLElement>(GLASS_TRACK_SELECTOR)
  if (track) touch(track)
}

const onKeyDown = (event: KeyboardEvent): void => {
  if (KEYBOARD_MODALITY_KEYS.has(event.key)) pointer = ''
}

export const installGlassTracks = (): (() => void) => {
  if (installed || typeof document === 'undefined') return () => {}
  installed = true
  resizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(onResize)
  const mutations = new MutationObserver(onMutations)
  mutations.observe(document.documentElement, GLASS_MUTATION_OPTIONS)
  document.addEventListener('pointerover', onPointerOver, true)
  document.addEventListener('pointerout', onPointerOut, true)
  document.addEventListener('pointerdown', onPointerDown, true)
  document.addEventListener('focusin', onFocusIn, true)
  document.addEventListener('focusout', onFocusOut, true)
  document.addEventListener('keydown', onKeyDown, true)

  return () => {
    mutations.disconnect()
    resizes?.disconnect()
    resizes = null
    if (frame) window.cancelAnimationFrame(frame)
    frame = 0
    for (const track of Array.from(shown)) {
      track.style.setProperty(GLASS_ON_PROPERTY, GLASS_HIDDEN)
      forget(track)
    }
    dirty.clear()
    pointer = ''
    document.removeEventListener('pointerover', onPointerOver, true)
    document.removeEventListener('pointerout', onPointerOut, true)
    document.removeEventListener('pointerdown', onPointerDown, true)
    document.removeEventListener('focusin', onFocusIn, true)
    document.removeEventListener('focusout', onFocusOut, true)
    document.removeEventListener('keydown', onKeyDown, true)
    installed = false
  }
}
