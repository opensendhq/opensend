import {
  DASHBOARD_WEBHOOK_HOST_DOT,
  DASHBOARD_WEBHOOK_PRIVATE_HOST,
  DASHBOARD_WEBHOOK_PROTOCOL,
} from '@repo/api/constants/dashboard-webhooks'
import {
  DASHBOARD_IMAGE_NO_SIZE,
  DASHBOARD_IMAGE_SMALLER_TITLE,
  DASHBOARD_IMAGE_SVG_TITLE,
  DASHBOARD_IMAGE_UPLOADED_DESCRIPTION,
  DASHBOARD_IMAGE_UPLOADED_TITLE,
  DASHBOARD_IMAGES_REST_UPLOADED,
  DASHBOARD_IMAGES_SMALLER_NOTE,
  DASHBOARD_IMAGES_SVG_NOTE,
  DASHBOARD_IMAGES_UPLOADED_DESCRIPTION,
  dashboardImageSmallerDescription,
  dashboardImageSvgDescription,
  dashboardImageUnsentLine,
  dashboardImagesNotUploadedTitle,
  dashboardImagesUploadedTitle,
} from '@/constants/dashboard-images'
import { API_PATHS } from '@repo/api/constants/api-paths'
import {
  DASHBOARD_IMAGE_KEY,
  DASHBOARD_IMAGE_KEY_SEPARATOR,
  DASHBOARD_IMAGE_MAX_BYTES,
  DASHBOARD_IMAGE_ORIGINS,
} from '@repo/api/constants/dashboard-images'
import { fillPath } from '@repo/api/constants/paths'
import type {
  DashboardImageHosting,
  DashboardImageItem,
  DashboardImageNotice,
} from '@/types/interfaces/dashboard-images'
import type { DashboardApiImage, DashboardApiWorkspace } from '@/types/types/dashboard-api'
import type { DashboardImageTaken } from '@/types/types/dashboard-images'
import {
  DASHBOARD_SERVICE_IDS,
  DASHBOARD_SERVICE_STATES,
} from '@repo/api/constants/dashboard-sets'
import { formatImageBytes } from '@repo/api/image-values'
import { IMAGE_FIT_CHANGES } from '@repo/ui/constants/image-fit'
import type { ImageFitNote } from '@repo/ui/types/interfaces/image-fit'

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

const changeNotice = (change: ImageFitNote): DashboardImageNotice =>
  change.kind === IMAGE_FIT_CHANGES.SVG
    ? {
        failed: false,
        title: DASHBOARD_IMAGE_SVG_TITLE(),
        description: dashboardImageSvgDescription(change.frame.width, change.frame.height),
      }
    : {
        failed: false,
        title: DASHBOARD_IMAGE_SMALLER_TITLE(),
        description: dashboardImageSmallerDescription(
          formatImageBytes(change.size),
          formatImageBytes(DASHBOARD_IMAGE_MAX_BYTES),
          change.frame.width,
          change.frame.height,
        ),
      }

export const imageUploadNotice = (
  taken: DashboardImageTaken[],
  announce: boolean,
): DashboardImageNotice | null => {
  const sent = taken.flatMap((each) => (each.ok ? [each] : []))
  const unsent = taken.flatMap((each) => (each.ok ? [] : [each]))
  const [first] = unsent
  if (first && taken.length === 1) {
    return { failed: true, title: first.message, description: first.description }
  }
  if (first) {
    return {
      failed: true,
      title: dashboardImagesNotUploadedTitle(unsent.length, taken.length),
      description: [
        dashboardImageUnsentLine(first.name, first.line),
        ...(sent.length > 0 ? [DASHBOARD_IMAGES_REST_UPLOADED()] : []),
      ].join(' '),
    }
  }
  const [only] = sent
  if (!only) return null
  if (sent.length === 1) {
    if (only.change) return changeNotice(only.change)
    return announce
      ? {
          failed: false,
          title: DASHBOARD_IMAGE_UPLOADED_TITLE(),
          description: DASHBOARD_IMAGE_UPLOADED_DESCRIPTION(),
        }
      : null
  }
  const kinds = new Set(sent.flatMap((each) => (each.change ? [each.change.kind] : [])))
  return {
    failed: false,
    title: dashboardImagesUploadedTitle(sent.length),
    description: [
      DASHBOARD_IMAGES_UPLOADED_DESCRIPTION(),
      ...(kinds.has(IMAGE_FIT_CHANGES.SMALLER) ? [DASHBOARD_IMAGES_SMALLER_NOTE()] : []),
      ...(kinds.has(IMAGE_FIT_CHANGES.SVG) ? [DASHBOARD_IMAGES_SVG_NOTE()] : []),
    ].join(' '),
  }
}
