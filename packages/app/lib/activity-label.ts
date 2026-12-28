import {
  ACTIVITY_ELEMENT_NODE,
  ACTIVITY_PRIVATE,
  ACTIVITY_SPACE,
} from '@/constants/activity-tracker'

const isPrivate = (node: Node): boolean =>
  node.nodeType === ACTIVITY_ELEMENT_NODE && (node as Element).matches(ACTIVITY_PRIVATE)

export const isInPrivate = (element: Element): boolean => element.closest(ACTIVITY_PRIVATE) !== null

export const openTextOf = (node: Node): string => {
  if (isPrivate(node)) return ''
  const inside = [...node.childNodes]
  return inside.length > 0
    ? inside.map(openTextOf).join(ACTIVITY_SPACE)
    : (node.nodeValue ?? '')
}
