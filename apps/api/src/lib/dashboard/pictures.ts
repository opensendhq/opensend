import {
  DASHBOARD_IMAGE_KEY,
  DASHBOARD_IMAGE_TYPES,
  DASHBOARD_PICTURE_CONTENT_MAX,
  DASHBOARD_PICTURE_EDGE_MAX,
  DASHBOARD_PICTURE_MARK,
  DASHBOARD_PICTURE_MAX_BYTES,
  DASHBOARD_PICTURE_MESSAGE,
} from '#api/constants/dashboard-images'
import { DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { IMAGE_CONTAINERS } from '#api/constants/images'
import { invalidBecause, refused } from '#api/lib/dashboard/errors'
import {
  hostedAddress,
  hostedPrefix,
  imageHostOf,
  imageIdOf,
  storedImage,
} from '#api/lib/dashboard/image-rows'
import { binaryOf, bytesOf } from '#api/lib/dashboard/image-upload'
import { readImageHeader } from '#api/lib/image-crop'
import type { DashboardPorts } from '#api/types/interfaces/dashboard'
import type { DashboardUploadedImage } from '#api/types/interfaces/dashboard-images'

export const pictureOf = (content: string): DashboardUploadedImage => {
  if (content.length > DASHBOARD_PICTURE_CONTENT_MAX) {
    throw invalidBecause(DASHBOARD_PICTURE_MESSAGE)
  }
  const binary = binaryOf(content)
  if (binary === null || binary.length === 0 || binary.length > DASHBOARD_PICTURE_MAX_BYTES) {
    throw invalidBecause(DASHBOARD_PICTURE_MESSAGE)
  }
  const bytes = bytesOf(binary)
  const header = readImageHeader(bytes)
  const fits =
    header !== null &&
    header.format === IMAGE_CONTAINERS.WEBP &&
    !header.animated &&
    header.width === header.height &&
    header.width <= DASHBOARD_PICTURE_EDGE_MAX
  if (!fits) throw invalidBecause(DASHBOARD_PICTURE_MESSAGE)
  return { type: DASHBOARD_IMAGE_TYPES.WEBP, bytes, binary }
}

export const keptPicture = async (
  ports: DashboardPorts,
  ownerId: string,
  content: string,
): Promise<string> => {
  const picture = pictureOf(content)
  const host = imageHostOf(ports)
  if (!host) throw refused(DASHBOARD_REFUSALS.IMAGES_OFF)
  const id = await imageIdOf(ports, ownerId, `${DASHBOARD_PICTURE_MARK}${picture.binary}`)
  return (await storedImage(host, id, picture.type, picture.bytes)).key
}

export const pictureAddressOf = (ports: DashboardPorts, key: string | null): string | null =>
  key && ports.apiUrl ? hostedAddress(ports.apiUrl, key) : null

export const pictureKeyOf = (ports: DashboardPorts, address: string | null): string | null => {
  if (!address || !ports.apiUrl) return null
  const prefix = hostedPrefix(ports.apiUrl)
  if (!address.startsWith(prefix)) return null
  const key = address.slice(prefix.length)
  return DASHBOARD_IMAGE_KEY.test(key) ? key : null
}

export const droppedPicture = async (
  ports: DashboardPorts,
  key: string | null,
  kept: string | null,
): Promise<void> => {
  if (!key || key === kept) return
  await ports.files?.remove([key])
}
