import {
  DASHBOARD_WEBHOOK_HOST_DOT,
  DASHBOARD_WEBHOOK_PRIVATE_HOST,
  DASHBOARD_WEBHOOK_PROTOCOL,
} from '@repo/api/constants/dashboard-webhooks'
import { DASHBOARD_IMAGE_NO_SIZE } from '@/constants/dashboard-images'
import { API_PATHS } from '@repo/api/constants/api-paths'
import {
  DASHBOARD_IMAGE_KEY,
  DASHBOARD_IMAGE_KEY_SEPARATOR,
  DASHBOARD_IMAGE_ORIGINS,
} from '@repo/api/constants/dashboard-images'
import { fillPath } from '@repo/api/constants/paths'
import type {
  DashboardImageHosting,
  DashboardImageItem,
} from '@/types/interfaces/dashboard-images'
import type { DashboardApiImage, DashboardApiWorkspace } from '@/types/types/dashboard-api'
import {
  DASHBOARD_SERVICE_IDS,
  DASHBOARD_SERVICE_STATES,
} from '@repo/api/constants/dashboard-sets'
import { formatImageBytes } from '@repo/api/image-values'

export const imageHostingOf = (
  workspace: DashboardApiWorkspace | undefined,
): DashboardImageHosting => ({
  connected:
    workspace?.services.some(
      (service) =>
        service.id === DASHBOARD_SERVICE_IDS.IMAGES &&
        service.state === DASHBOARD_SERVICE_STATES.OK,
    ) === true,
  on: workspace?.hostImages !== false,
})

const placeOf = (source: string): URL | null => {
  try {
    return new URL(source)
  } catch {
    return null
  }
}

export const imageCopyReaches = (url: string | null | undefined): boolean => {
  if (!url) return true
  const place = placeOf(url)
  if (!place) return false
  const host = place.hostname.toLowerCase()
  return (
    place.protocol === DASHBOARD_WEBHOOK_PROTOCOL &&
    host.includes(DASHBOARD_WEBHOOK_HOST_DOT) &&
    !DASHBOARD_WEBHOOK_PRIVATE_HOST.test(host)
  )
}

export const imageAddressOf = (image: DashboardApiImage): string =>
  image.origin === DASHBOARD_IMAGE_ORIGINS.UPLOAD ? (image.url ?? '') : image.source

export const hostedImageIdOf = (address: string): string | null => {
  const path = placeOf(address)?.pathname ?? ''
  const prefix = fillPath(API_PATHS.DASHBOARD_FILE, { key: '' })
  const at = path.lastIndexOf(prefix)
  const key = at < 0 ? '' : path.slice(at + prefix.length)
  return DASHBOARD_IMAGE_KEY.test(key)
    ? key.slice(0, key.indexOf(DASHBOARD_IMAGE_KEY_SEPARATOR))
    : null
}

export const imageItemOf = (image: DashboardApiImage): DashboardImageItem => {
  const place = placeOf(image.source)
  return {
    id: image.id,
    source: image.source,
    origin: image.origin,
    address: imageAddressOf(image),
    host: place?.hostname ?? image.source,
    path: place ? `${place.pathname}${place.search}` : '',
    status: image.status,
    url: image.url,
    size: image.size === null ? DASHBOARD_IMAGE_NO_SIZE : formatImageBytes(image.size),
    reason: image.reason ?? '',
  }
}
