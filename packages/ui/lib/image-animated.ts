import {
  IMAGE_FIT_FRAME_DELAY_MS,
  IMAGE_FIT_FRAMES_MAX,
  IMAGE_FIT_GIF_COLORS,
  IMAGE_FIT_GIF_FORMAT,
  IMAGE_FIT_MICROSECONDS_PER_MS,
} from '#ui/constants/image-fit'
import { canvasOf, contextOf, releaseCanvas } from '#ui/lib/image-canvas'
import type { ImageAnimatedFrame } from '#ui/types/interfaces/image-fit'
import { IMAGE_MIME_TYPES } from '@repo/api/constants/images'
import type { ImageFrame } from '@repo/api/types/interfaces/media'
import { GIFEncoder, applyPalette, quantize } from 'gifenc'

export const encodedGif = (frames: Iterable<ImageAnimatedFrame>, frame: ImageFrame): Uint8Array => {
  const gif = GIFEncoder()
  for (const shot of frames) {
    const palette = quantize(shot.rgba, IMAGE_FIT_GIF_COLORS, {
      format: IMAGE_FIT_GIF_FORMAT,
      oneBitAlpha: true,
    })
    const index = applyPalette(shot.rgba, palette, IMAGE_FIT_GIF_FORMAT)
    const clear = palette.findIndex((color) => color[3] === 0)
    gif.writeFrame(index, frame.width, frame.height, {
      palette,
      delay: shot.delay,
      ...(clear < 0 ? {} : { transparent: true, transparentIndex: clear }),
    })
  }
  gif.finish()
  return gif.bytes()
}

const decoderFor = async (file: File, type: string): Promise<ImageDecoder | null> => {
  if (typeof ImageDecoder === 'undefined' || !(await ImageDecoder.isTypeSupported(type))) return null
  const decoder = new ImageDecoder({ data: await file.arrayBuffer(), type })
  await decoder.tracks.ready
  const count = decoder.tracks.selectedTrack?.frameCount ?? 0
  if (count > 0 && count <= IMAGE_FIT_FRAMES_MAX) return decoder
  decoder.close()
  return null
}

export const animatedGifOf = async (
  file: File,
  type: string,
  frame: ImageFrame,
): Promise<Blob | null> => {
  const decoder = await decoderFor(file, type)
  if (!decoder) return null
  const canvas = canvasOf(frame)
  try {
    const context = contextOf(canvas)
    const count = decoder.tracks.selectedTrack?.frameCount ?? 0
    const frames: ImageAnimatedFrame[] = []
    for (let frameIndex = 0; frameIndex < count; frameIndex += 1) {
      const { image } = await decoder.decode({ frameIndex })
      try {
        context.clearRect(0, 0, frame.width, frame.height)
        context.drawImage(image, 0, 0, frame.width, frame.height)
        const lasting = image.duration ? Math.round(image.duration / IMAGE_FIT_MICROSECONDS_PER_MS) : 0
        frames.push({
          rgba: context.getImageData(0, 0, frame.width, frame.height).data,
          delay: lasting > 0 ? lasting : IMAGE_FIT_FRAME_DELAY_MS,
        })
      } finally {
        image.close()
      }
    }
    return new Blob([new Uint8Array(encodedGif(frames, frame))], { type: IMAGE_MIME_TYPES.GIF })
  } finally {
    decoder.close()
    releaseCanvas(canvas)
  }
}
