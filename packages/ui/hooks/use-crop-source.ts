import { IMAGE_CROP_SOURCE_FAILED, IMAGE_CROP_SOURCE_PENDING } from '#ui/constants/image-crop'
import { loadCropSource, releaseCropSource } from '#ui/lib/image-load'
import type { CropSource, CropSourceState, PickedImage } from '#ui/types/interfaces/image-crop'
import { useEffect, useState } from 'react'

export function useCropSource(picked: PickedImage | null): CropSourceState {
  const [state, setState] = useState<CropSourceState>(IMAGE_CROP_SOURCE_PENDING)
  const [held, setHeld] = useState<PickedImage | null>(picked)

  if (held !== picked) {
    setHeld(picked)
    if (picked) setState(IMAGE_CROP_SOURCE_PENDING)
  }

  useEffect(() => {
    if (!picked) return
    let live = true
    let loaded: CropSource | null = null
    loadCropSource(picked).then(
      (next) => {
        if (!live) {
          releaseCropSource(next)
          return
        }
        loaded = next
        setState({ source: next, failed: false })
      },
      () => {
        if (live) setState(IMAGE_CROP_SOURCE_FAILED)
      },
    )
    return () => {
      live = false
      releaseCropSource(loaded)
    }
  }, [picked])

  return state
}
