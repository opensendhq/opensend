import { IMAGE_CROP_WHEEL_OPTIONS } from '#ui/constants/image-crop'
import type { ImageCropWheel } from '#ui/types/types/image-crop'
import { useEffect } from 'react'
import type { RefObject } from 'react'

export function useCropWheel(areaRef: RefObject<HTMLDivElement | null>, onWheel: ImageCropWheel) {
  useEffect(() => {
    const node = areaRef.current
    if (!node) return
    const listener = (event: WheelEvent) => {
      event.preventDefault()
      onWheel(event)
    }
    node.addEventListener('wheel', listener, IMAGE_CROP_WHEEL_OPTIONS)
    return () => node.removeEventListener('wheel', listener, IMAGE_CROP_WHEEL_OPTIONS)
  }, [areaRef, onWheel])
}
