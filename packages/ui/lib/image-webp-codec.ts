import { IMAGE_MIME_TYPES } from '@repo/api/constants/images'
import { IMAGE_WEBP_PERCENT, IMAGE_WEBP_SIMD_FILE } from '#ui/constants/image-crop'
import { contextOf } from '#ui/lib/image-canvas'
import plainUrl from '@jsquash/webp/codec/enc/webp_enc.wasm?url'
import simdUrl from '@jsquash/webp/codec/enc/webp_enc_simd.wasm?url'
import encode, { init } from '@jsquash/webp/encode'

let ready: Promise<unknown> | null = null

const prepared = (): Promise<unknown> => {
  ready ??= init({
    locateFile: (file: string) => (file === IMAGE_WEBP_SIMD_FILE ? simdUrl : plainUrl),
  })
  return ready
}

export const codedWebp = async (canvas: HTMLCanvasElement, quality: number): Promise<Blob> => {
  await prepared()
  const pixels = contextOf(canvas).getImageData(0, 0, canvas.width, canvas.height)
  const bytes = await encode(pixels, { quality: Math.round(quality * IMAGE_WEBP_PERCENT) })
  return new Blob([bytes], { type: IMAGE_MIME_TYPES.WEBP })
}
