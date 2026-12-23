import {
  DASHBOARD_CONTENT_LENGTH_HEADER,
  DASHBOARD_CONTENT_TYPE_HEADER,
} from '#api/constants/dashboard'
import { DASHBOARD_LOCATION_HEADER } from '#api/constants/dashboard-auth'
import { DASHBOARD_PRIVATE_ADDRESS } from '#api/constants/dashboard-host'
import {
  DASHBOARD_FONT_SIGNATURE_LENGTH,
  DASHBOARD_FONT_SIGNATURES,
  DASHBOARD_IMAGE_FAULTS,
  DASHBOARD_IMAGE_MAX_BYTES,
  DASHBOARD_IMAGE_REASONS,
  DASHBOARD_IMAGE_REDIRECT_STATUSES,
  DASHBOARD_IMAGE_REDIRECTS_MAX,
  DASHBOARD_IMAGE_REQUEST_HEADERS,
  DASHBOARD_IMAGE_TIMEOUT_MS,
  DASHBOARD_IMAGE_TYPES,
  dashboardImageRefused,
} from '#api/constants/dashboard-images'
import { IMAGE_CONTAINER_MIME_TYPES, IMAGE_MIME_TYPES } from '#api/constants/images'
import { valuesOf } from '#api/constants/sets'
import { plainFetch } from '#api/lib/dashboard/outbound'
import { publicAddressOf } from '#api/lib/dashboard/public-address'
import { looksLikeSvg, rasterContainer } from '#api/lib/image-headers'
import { normalizeImageMimeType } from '#api/lib/image-values'
import type { DashboardDownloadFailure } from '#api/types/interfaces/dashboard-images'
import type {
  DashboardBytes,
  DashboardDownload,
  DashboardFontType,
  DashboardHostedType,
  DashboardImageFault,
  DashboardImageFetch,
  DashboardImageType,
} from '#api/types/types/dashboard-images'

const failed = (fault: DashboardImageFault): DashboardDownloadFailure => ({
  ok: false,
  reason: DASHBOARD_IMAGE_REASONS[fault],
})

const dropped = async (answer: Response): Promise<void> => {
  await answer.body?.cancel().catch(() => undefined)
}

const bytesOf = async (answer: Response): Promise<DashboardBytes | null> => {
  const reader = answer.body?.getReader()
  if (!reader) return new Uint8Array()
  const chunks: Uint8Array[] = []
  let size = 0
  let part = await reader.read()
  while (!part.done) {
    size += part.value.byteLength
    if (size > DASHBOARD_IMAGE_MAX_BYTES) {
      await reader.cancel().catch(() => undefined)
      return null
    }
    chunks.push(part.value)
    part = await reader.read()
  }
  const bytes = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }
  return bytes
}

export const imageKindOf = (bytes: Uint8Array): DashboardImageType | null => {
  const container = rasterContainer(bytes)
  const named = container ? IMAGE_CONTAINER_MIME_TYPES[container] : null
  return valuesOf(DASHBOARD_IMAGE_TYPES).find((known) => known === named) ?? null
}

export const fontKindOf = (bytes: Uint8Array): DashboardFontType | null => {
  if (bytes.byteLength < DASHBOARD_FONT_SIGNATURE_LENGTH) return null
  const signature = String.fromCharCode(...bytes.subarray(0, DASHBOARD_FONT_SIGNATURE_LENGTH))
  return DASHBOARD_FONT_SIGNATURES[signature] ?? null
}

export const hostedKindOf = (bytes: Uint8Array): DashboardHostedType | null =>
  imageKindOf(bytes) ?? fontKindOf(bytes)

const isImageType = (named: string): named is DashboardImageType =>
  valuesOf(DASHBOARD_IMAGE_TYPES).some((known) => known === named)

const imageOf = async (answer: Response): Promise<DashboardDownload> => {
  const named = normalizeImageMimeType(answer.headers.get(DASHBOARD_CONTENT_TYPE_HEADER) ?? '')
  if (named === IMAGE_MIME_TYPES.SVG) {
    await dropped(answer)
    return failed(DASHBOARD_IMAGE_FAULTS.SVG)
  }
  const declared = Number(answer.headers.get(DASHBOARD_CONTENT_LENGTH_HEADER) ?? 0)
  if (declared > DASHBOARD_IMAGE_MAX_BYTES) {
    await dropped(answer)
    return failed(DASHBOARD_IMAGE_FAULTS.LARGE)
  }
  const bytes = await bytesOf(answer)
  if (!bytes) return failed(DASHBOARD_IMAGE_FAULTS.LARGE)
  if (bytes.byteLength === 0) return failed(DASHBOARD_IMAGE_FAULTS.EMPTY)
  const font = fontKindOf(bytes)
  if (font) return { ok: true, type: font, bytes }
  if (!isImageType(named)) {
    return failed(looksLikeSvg(bytes) ? DASHBOARD_IMAGE_FAULTS.SVG : DASHBOARD_IMAGE_FAULTS.TYPE)
  }
  if (imageKindOf(bytes) !== named) {
    return failed(looksLikeSvg(bytes) ? DASHBOARD_IMAGE_FAULTS.SVG : DASHBOARD_IMAGE_FAULTS.MISMATCH)
  }
  return { ok: true, type: named, bytes }
}

export const imageDownload =
  (send: DashboardImageFetch = plainFetch, timeoutMs: number = DASHBOARD_IMAGE_TIMEOUT_MS) =>
  async (url: string): Promise<DashboardDownload> => {
    const signal = AbortSignal.timeout(timeoutMs)
    let address = url
    try {
      for (let hop = 0; hop <= DASHBOARD_IMAGE_REDIRECTS_MAX; hop += 1) {
        if (!publicAddressOf(address)) {
          return failed(hop === 0 ? DASHBOARD_IMAGE_FAULTS.ADDRESS : DASHBOARD_IMAGE_FAULTS.REDIRECT)
        }
        const answer = await send(address, {
          redirect: 'manual',
          signal,
          headers: DASHBOARD_IMAGE_REQUEST_HEADERS,
        })
        if (!DASHBOARD_IMAGE_REDIRECT_STATUSES.includes(answer.status)) {
          if (answer.ok) return await imageOf(answer)
          await dropped(answer)
          return { ok: false, reason: dashboardImageRefused(answer.status) }
        }
        const next = answer.headers.get(DASHBOARD_LOCATION_HEADER)
        await dropped(answer)
        if (!next) return failed(DASHBOARD_IMAGE_FAULTS.UNREACHABLE)
        address = new URL(next, address).toString()
      }
      return failed(DASHBOARD_IMAGE_FAULTS.REDIRECTS)
    } catch (error) {
      if (error instanceof Error && error.message === DASHBOARD_PRIVATE_ADDRESS) {
        return { ok: false, reason: DASHBOARD_PRIVATE_ADDRESS }
      }
      return failed(signal.aborted ? DASHBOARD_IMAGE_FAULTS.SLOW : DASHBOARD_IMAGE_FAULTS.UNREACHABLE)
    }
  }
