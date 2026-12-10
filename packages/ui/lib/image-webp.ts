import { IMAGE_MIME_TYPES } from '@repo/api/constants/images'
import { IMAGE_CROP_WEBP_QUALITIES } from '#ui/constants/image-crop'
import { encodedCanvas } from '#ui/lib/image-canvas'

const webpAt = async (canvas: HTMLCanvasElement, quality: number): Promise<Blob> => {
  const drawn = await encodedCanvas(canvas, IMAGE_MIME_TYPES.WEBP, quality)
  if (drawn.type === IMAGE_MIME_TYPES.WEBP) return drawn
  const { codedWebp } = await import('#ui/lib/image-webp-codec')
  return codedWebp(canvas, quality)
}

export const webpOf = async (canvas: HTMLCanvasElement, maxBytes?: number): Promise<Blob> => {
  let smallest: Blob | null = null
  for (const quality of IMAGE_CROP_WEBP_QUALITIES) {
    const blob = await webpAt(canvas, quality)
    if (maxBytes === undefined || blob.size <= maxBytes) return blob
    if (!smallest || blob.size < smallest.size) smallest = blob
  }
  if (!smallest) throw new Error(IMAGE_MIME_TYPES.WEBP)
  return smallest
}
