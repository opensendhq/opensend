import type {
  CropPinch,
  ImageCropPoint,
  UseCropPointersOptions,
} from '#ui/types/interfaces/image-crop'
import type { CropPointerEvent } from '#ui/types/types/image-crop'
import { useRef } from 'react'

export function useCropPointers({ viewRef, pan, pinch, focusOf }: UseCropPointersOptions) {
  const pointsRef = useRef(new Map<number, ImageCropPoint>())
  const pinchRef = useRef<CropPinch | null>(null)

  const spread = (): CropPinch | null => {
    const [first, second] = [...pointsRef.current.values()]
    if (!first || !second) return null
    return {
      distance: Math.max(1, Math.hypot(first.x - second.x, first.y - second.y)),
      middle: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
      view: viewRef.current,
    }
  }

  const onPointerDown = (event: CropPointerEvent) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    pointsRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    pinchRef.current = pointsRef.current.size === 2 ? spread() : null
  }

  const onPointerMove = (event: CropPointerEvent) => {
    const last = pointsRef.current.get(event.pointerId)
    if (!last) return
    pointsRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const start = pinchRef.current
    const now = start ? spread() : null
    if (start && now) {
      const shift = { x: now.middle.x - start.middle.x, y: now.middle.y - start.middle.y }
      pinch(now.distance / start.distance, focusOf(start.middle.x, start.middle.y), start.view, shift)
      return
    }
    if (pointsRef.current.size === 1) pan({ x: event.clientX - last.x, y: event.clientY - last.y })
  }

  const onPointerEnd = (event: CropPointerEvent) => {
    pointsRef.current.delete(event.pointerId)
    if (pointsRef.current.size < 2) pinchRef.current = null
  }

  return { onPointerDown, onPointerMove, onPointerUp: onPointerEnd, onPointerCancel: onPointerEnd }
}
