import {
  DASHBOARD_HOSTED_KIND_OF,
  DASHBOARD_HOSTED_KINDS,
  DASHBOARD_IMAGE_KEY,
  DASHBOARD_IMAGE_TYPES,
  DASHBOARD_PICTURE_BINARY_CHUNK,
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
  hostedFilesDropped,
  hostedPrefix,
  imageHostOf,
  imageIdOf,
  storedImage,
} from '#api/lib/dashboard/image-rows'
import { binaryOf, bytesOf } from '#api/lib/dashboard/image-upload'
import { readImageHeader } from '#api/lib/image-crop'
import type { DashboardStorageEntry } from '#api/types/interfaces/dashboard-storage'
import type { DashboardPorts } from '#api/types/interfaces/dashboard'
import type { DashboardUploadedImage } from '#api/types/interfaces/dashboard-images'
import type { DashboardBytes } from '#api/types/types/dashboard-images'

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

export const keptPictureFile = async (
  ports: DashboardPorts,
  ownerId: string,
  content: string,
): Promise<Omit<DashboardStorageEntry, 'id'>> => {
  const picture = pictureOf(content)
  const host = imageHostOf(ports)
  if (!host) throw refused(DASHBOARD_REFUSALS.IMAGES_OFF)
  const id = await imageIdOf(ports, ownerId, `${DASHBOARD_PICTURE_MARK}${picture.binary}`)
  const stored = await storedImage(host, id, picture.type, picture.bytes)
  return { key: stored.key, size: picture.bytes.length }
}

export const keptPicture = async (
  ports: DashboardPorts,
  ownerId: string,
  content: string,
): Promise<string> => (await keptPictureFile(ports, ownerId, content)).key

export const pictureAddressOf = (ports: DashboardPorts, key: string | null): string | null =>
  key && ports.apiUrl ? hostedAddress(ports.apiUrl, key) : null

const pathOf = (address: string): string | null => {
  try {
    return new URL(address).pathname
  } catch {
    return null
  }
}

export const pictureKeyOf = (ports: DashboardPorts, address: string | null): string | null => {
  if (!address || !ports.apiUrl) return null
  const path = pathOf(address)
  const prefix = hostedPrefix('')
  if (!path?.startsWith(prefix)) return null
  const key = path.slice(prefix.length)
  return DASHBOARD_IMAGE_KEY.test(key) ? key : null
}

export const ownPictureOf = (ports: DashboardPorts, address: string | null): string | null =>
  pictureAddressOf(ports, pictureKeyOf(ports, address))

const binaryOfBytes = (bytes: DashboardBytes): string => {
  let binary = ''
  for (let start = 0; start < bytes.length; start += DASHBOARD_PICTURE_BINARY_CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(start, start + DASHBOARD_PICTURE_BINARY_CHUNK))
  }
  return binary
}

export const copiedPicture = async (
  ports: DashboardPorts,
  ownerId: string,
  address: string,
): Promise<string | null> => {
  const own = ownPictureOf(ports, address)
  if (own) return own
  const host = imageHostOf(ports)
  if (!host) return null
  try {
    const fetched = await ports.download(address)
    if (!fetched.ok || DASHBOARD_HOSTED_KIND_OF[fetched.type] !== DASHBOARD_HOSTED_KINDS.IMAGE) {
      return null
    }
    const id = await imageIdOf(
      ports,
      ownerId,
      `${DASHBOARD_PICTURE_MARK}${binaryOfBytes(fetched.bytes)}`,
    )
    return pictureAddressOf(ports, (await storedImage(host, id, fetched.type, fetched.bytes)).key)
  } catch {
    return null
  }
}

export const droppedPicture = async (
  ports: DashboardPorts,
  key: string | null,
  kept: string | null,
): Promise<void> => {
  if (!key || key === kept) return
  await hostedFilesDropped(ports, [key])
}
