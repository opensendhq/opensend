import {
  IMAGE_CROP_ARROWS,
  IMAGE_CROP_CENTER,
  IMAGE_CROP_FRAME_INSET,
  IMAGE_CROP_NUDGE_FAST_PX,
  IMAGE_CROP_NUDGE_PX,
  IMAGE_CROP_START_VIEW,
  IMAGE_CROP_WHEEL_RATE,
  IMAGE_CROP_ZOOM_KEYS,
  IMAGE_CROP_ZOOM_MAX,
  IMAGE_CROP_ZOOM_STEP,
} from '#ui/constants/image-crop'
import { useCropPointers } from '#ui/hooks/use-crop-pointers'
import { useCropWheel } from '#ui/hooks/use-crop-wheel'
import { useElementSize } from '#ui/hooks/use-element-size'
import {
  cropFrameIn,
  deepestZoom,
  frameLens,
  pannedView,
  viewCrop,
  viewPlacement,
  zoomedView,
} from '#ui/lib/image-crop-view'
import type {
  ImageCropPoint,
  ImageCropView,
  UseFrameCropOptions,
} from '#ui/types/interfaces/image-crop'
import { useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'

export function useFrameCrop({ source, aspect, onCrop }: UseFrameCropOptions) {
  const areaRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<ImageCropView>(IMAGE_CROP_START_VIEW)
  const [view, setView] = useState<ImageCropView>(IMAGE_CROP_START_VIEW)
  const area = useElementSize(areaRef)
  const frame = cropFrameIn(area, aspect, IMAGE_CROP_FRAME_INSET)
  const hintId = useId()
  const { natural } = source
  const maxZoom = deepestZoom(frameLens(natural, frame), IMAGE_CROP_ZOOM_MAX)

  const apply = (next: ImageCropView) => {
    viewRef.current = next
    setView(next)
    onCrop(viewCrop(next, natural, frame))
  }
  const panFrom = (base: ImageCropView, delta: ImageCropPoint) =>
    pannedView(base, delta, natural, frame, maxZoom)
  const zoomFrom = (base: ImageCropView, zoom: number, focus: ImageCropPoint) =>
    zoomedView(base, zoom, focus, natural, frame, maxZoom)
  const zoomTo = (zoom: number, focus: ImageCropPoint) =>
    apply(zoomFrom(viewRef.current, zoom, focus))
  const focusOf = (clientX: number, clientY: number): ImageCropPoint => {
    const rect = areaRef.current?.getBoundingClientRect()
    if (!rect) return IMAGE_CROP_CENTER
    return { x: clientX - rect.left - rect.width / 2, y: clientY - rect.top - rect.height / 2 }
  }

  const handlers = useCropPointers({
    viewRef,
    focusOf,
    pan: (delta) => apply(panFrom(viewRef.current, delta)),
    pinch: (ratio, focus, base, shift) =>
      apply(panFrom(zoomFrom(base, base.zoom * ratio, focus), shift)),
  })

  useCropWheel(areaRef, (event) =>
    zoomTo(
      viewRef.current.zoom * Math.exp(-event.deltaY * IMAGE_CROP_WHEEL_RATE),
      focusOf(event.clientX, event.clientY),
    ),
  )

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const arrow = IMAGE_CROP_ARROWS[event.key]
    const step = IMAGE_CROP_ZOOM_KEYS[event.key]
    if (!arrow && !step) return
    event.preventDefault()
    if (step) {
      zoomTo(viewRef.current.zoom + step * IMAGE_CROP_ZOOM_STEP, IMAGE_CROP_CENTER)
      return
    }
    if (!arrow) return
    const distance = event.shiftKey ? IMAGE_CROP_NUDGE_FAST_PX : IMAGE_CROP_NUDGE_PX
    apply(panFrom(viewRef.current, { x: arrow.x * distance, y: arrow.y * distance }))
  }

  const placed = viewPlacement(view, natural, frame)
  const left = (area.width - frame.width) / 2
  const top = (area.height - frame.height) / 2

  return {
    areaRef,
    hintId,
    handlers,
    onKeyDown,
    zoom: view.zoom,
    maxZoom,
    measured: area.width > 0 && area.height > 0,
    setZoom: (zoom: number) => zoomTo(zoom, IMAGE_CROP_CENTER),
    imageStyle: {
      left: left + placed.left,
      top: top + placed.top,
      width: placed.width,
      height: placed.height,
    },
    maskStyle: { left, top, width: frame.width, height: frame.height },
  }
}
