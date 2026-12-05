import type { MenuPoint } from '#ui/types/interfaces/ui'

export const pointInside = (rect: DOMRect, point: MenuPoint) =>
  point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom

export const pinAnchorTo = (element: HTMLElement, point: MenuPoint) => {
  const rect = new DOMRect(point.x, point.y, 0, 0)
  Object.defineProperty(element, 'getBoundingClientRect', {
    configurable: true,
    value: () => rect,
  })
  return () => {
    Reflect.deleteProperty(element, 'getBoundingClientRect')
  }
}
