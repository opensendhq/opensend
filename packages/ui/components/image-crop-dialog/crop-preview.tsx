import { IMAGE_CROP_IMAGE_CLASS } from '#ui/constants/image-crop'
import type { CropPreviewProps } from '#ui/types/interfaces/image-crop'
import { useLayoutEffect, useRef } from 'react'

export function CropPreview({ bitmap, style }: CropPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useLayoutEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || bitmap.width === 0 || bitmap.height === 0) return
    canvas.width = bitmap.width
    canvas.height = bitmap.height
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0)
  }, [bitmap])

  return <canvas ref={canvasRef} aria-hidden className={IMAGE_CROP_IMAGE_CLASS} style={style} />
}
