import { CANONICAL_IMAGE_MIME_TYPES, IMAGE_MIME_TYPE_ALIASES, IMAGE_MIME_TYPE_LABELS, KIB, MIB } from '#api/constants/images'
import type { ImageMimeType, ImageMimeTypeAlias } from '#api/types/types/images'
import { valuesOf } from '#api/constants/sets'

export const formatImageBytes = (bytes: number): string =>
  bytes >= MIB
    ? `${Math.round((bytes / MIB) * 10) / 10}MB`
    : `${Math.max(1, Math.round(bytes / KIB))}KB`

const isImageMimeTypeAlias = (value: string): value is ImageMimeTypeAlias =>
  valuesOf(IMAGE_MIME_TYPE_ALIASES).some((alias) => alias === value)

export const normalizeImageMimeType = (declared: string): string => {
  const bare = declared.split(';')[0]?.trim().toLowerCase() ?? ''
  return isImageMimeTypeAlias(bare) ? CANONICAL_IMAGE_MIME_TYPES[bare] : bare
}

export const listImageTypeLabels = (types: readonly ImageMimeType[]): string => {
  const labels = types.map((type) => IMAGE_MIME_TYPE_LABELS[type])
  if (labels.length < 2) return labels.join('')
  return `${labels.slice(0, -1).join(', ')} or ${labels[labels.length - 1]}`
}
