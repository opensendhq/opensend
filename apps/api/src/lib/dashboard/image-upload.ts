import { DASHBOARD_BASE64 } from '#api/constants/dashboard-emails'
import {
  DASHBOARD_IMAGE_CONTENT_MAX,
  DASHBOARD_IMAGE_CONTENT_MESSAGE,
  DASHBOARD_IMAGE_MAX_BYTES,
} from '#api/constants/dashboard-images'
import { DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { invalidBecause, refused } from '#api/lib/dashboard/errors'
import { hostedKindOf } from '#api/lib/dashboard/image-download'
import { looksLikeSvg } from '#api/lib/image-headers'
import type { DashboardUploadedImage } from '#api/types/interfaces/dashboard-images'
import type { DashboardBytes } from '#api/types/types/dashboard-images'

export const binaryOf = (content: string): string | null => {
  if (!DASHBOARD_BASE64.test(content)) return null
  try {
    return atob(content)
  } catch {
    return null
  }
}

export const bytesOf = (binary: string): DashboardBytes => {
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index)
  return bytes
}

export const uploadedImageOf = (content: string): DashboardUploadedImage => {
  if (content.length > DASHBOARD_IMAGE_CONTENT_MAX) throw refused(DASHBOARD_REFUSALS.IMAGE_LARGE)
  const binary = binaryOf(content)
  if (binary === null) throw invalidBecause(DASHBOARD_IMAGE_CONTENT_MESSAGE)
  if (binary.length > DASHBOARD_IMAGE_MAX_BYTES) throw refused(DASHBOARD_REFUSALS.IMAGE_LARGE)
  const bytes = bytesOf(binary)
  const type = hostedKindOf(bytes)
  if (!type) {
    throw refused(
      looksLikeSvg(bytes) ? DASHBOARD_REFUSALS.IMAGE_SVG : DASHBOARD_REFUSALS.IMAGE_KIND,
    )
  }
  return { type, bytes, binary }
}
