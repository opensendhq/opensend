import { preflightImage } from '@repo/api/image-crop'
import { formatImageBytes, listImageTypeLabels } from '@repo/api/image-values'
import {
  IMAGE_HEADER_BYTES,
  IMAGE_INPUT_MAX_BYTES,
  IMAGE_PREFLIGHT_PROBLEMS,
  MAX_IMAGE_PIXELS,
} from '@repo/api/constants/images'
import {
  IMAGE_CROP_SPECS,
  IMAGE_PREFLIGHT_COPY,
  PIXELS_PER_MEGAPIXEL,
} from '#ui/constants/image-crop'
import type { ImagePreflightProblem } from '@repo/api/types/types/images'
import type { ImageCropKind, ImagePreflightResult } from '#ui/types/types/image-crop'

const headOf = async (file: File): Promise<Uint8Array | null> => {
  try {
    return new Uint8Array(await file.slice(0, IMAGE_HEADER_BYTES).arrayBuffer())
  } catch {
    return null
  }
}

const typed = (file: File, type: string): File =>
  file.type === type ? file : new File([file], file.name, { type, lastModified: file.lastModified })

const refused = (
  problem: ImagePreflightProblem,
  file: File,
  kind: ImageCropKind,
  limit: number,
): ImagePreflightResult => ({
  ok: false,
  ...IMAGE_PREFLIGHT_COPY[problem]({
    formats: listImageTypeLabels(IMAGE_CROP_SPECS[kind].accepts),
    limit: formatImageBytes(limit),
    size: formatImageBytes(file.size),
    megapixels: MAX_IMAGE_PIXELS / PIXELS_PER_MEGAPIXEL,
  }),
})

export const cropAcceptAttribute = (kind: ImageCropKind): string =>
  IMAGE_CROP_SPECS[kind].accepts.join(',')

export const preflightImageFile = async (
  file: File,
  kind: ImageCropKind,
  limit: number = IMAGE_INPUT_MAX_BYTES,
): Promise<ImagePreflightResult> => {
  const head = await headOf(file)
  if (!head) return refused(IMAGE_PREFLIGHT_PROBLEMS.UNREADABLE, file, kind, limit)
  const checked = preflightImage(head, {
    size: file.size,
    type: file.type,
    accepts: IMAGE_CROP_SPECS[kind].accepts,
  })
  if (!checked.ok) return refused(checked.problem, file, kind, limit)
  if (file.size > limit) return refused(IMAGE_PREFLIGHT_PROBLEMS.TOO_LARGE, file, kind, limit)
  const ready = typed(file, checked.type)
  return checked.header
    ? { ok: true, vector: false, file: ready, header: checked.header }
    : { ok: true, vector: true, file: ready, header: null }
}
