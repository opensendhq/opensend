import {
  SCROLL_TRAP_OVERFLOWS,
  SCROLL_TRAP_POSITIONS,
  SCROLL_TRAP_SLACK_PX,
} from '#ui/constants/ui'

const scrolls = (node: Element): boolean =>
  SCROLL_TRAP_OVERFLOWS.includes(getComputedStyle(node).overflowY) &&
  node.scrollHeight > node.clientHeight

const movesTowards = (node: Element, deltaY: number): boolean =>
  deltaY > 0
    ? node.scrollHeight - node.clientHeight - node.scrollTop > SCROLL_TRAP_SLACK_PX
    : node.scrollTop > 0

export const holdsInPlace = (node: Element): boolean =>
  SCROLL_TRAP_POSITIONS.includes(getComputedStyle(node).position)

export const scrollsWithin = (target: EventTarget | null, pane: Element, deltaY: number): boolean => {
  for (let node = target instanceof Element ? target : null; node; node = node.parentElement) {
    if (scrolls(node) && movesTowards(node, deltaY)) return true
    if (node === pane) return false
  }
  return false
}
