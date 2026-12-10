import { IMAGE_CROP_EMPTY_FRAME } from '#ui/constants/image-crop'
import type { ImageFrame } from '@repo/api/types/interfaces/media'
import { useLayoutEffect, useState } from 'react'
import type { RefObject } from 'react'

export function useElementSize(ref: RefObject<HTMLElement | null>): ImageFrame {
  const [size, setSize] = useState<ImageFrame>(IMAGE_CROP_EMPTY_FRAME)

  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return

    const measure = () => setSize({ width: node.clientWidth, height: node.clientHeight })

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref])

  return size
}
