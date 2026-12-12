import { DASHBOARD_INBOUND_CID } from '#api/constants/dashboard-inbound'
import { DASHBOARD_MIME_ANGLES } from '#api/constants/dashboard-mime'
import { INBOUND_CID_AT, INBOUND_CID_PREFIX } from '#api/constants/inbound-images'
import type { InboundImageFile } from '#api/types/interfaces/inbound-images'
import type { InboundImageResolver } from '#api/types/types/inbound-images'

const decoded = (text: string): string => {
  try {
    return decodeURIComponent(text)
  } catch {
    return text
  }
}

export const inboundCidOf = (source: string): string | null => {
  const found = INBOUND_CID_PREFIX.exec(source.trim())
  if (!found) return null
  const id = decoded(source.trim().slice(found[0].length)).replace(DASHBOARD_MIME_ANGLES, '').trim()
  return id || null
}

const byContentId = (files: InboundImageFile[], cid: string): InboundImageFile | undefined =>
  files.find((file) => file.contentId === cid) ??
  files.find((file) => file.contentId?.toLowerCase() === cid.toLowerCase())

const byName = (files: InboundImageFile[], cid: string): InboundImageFile | undefined => {
  const whole = cid.toLowerCase()
  const [stem = whole] = whole.split(INBOUND_CID_AT)
  const named = files.filter((file) => {
    const name = file.filename.toLowerCase()
    return file.contentId === null && name !== '' && (name === whole || name === stem)
  })
  return named.length === 1 ? named[0] : undefined
}

export const inboundImageResolver = (files: InboundImageFile[]): InboundImageResolver => {
  const shown = files.filter((file) => file.inlineUrl)
  return (source) => {
    const cid = inboundCidOf(source)
    if (!cid) return null
    return (byContentId(shown, cid) ?? byName(shown, cid))?.inlineUrl ?? null
  }
}

export const inboundNamesImages = (html: string | null | undefined): boolean =>
  DASHBOARD_INBOUND_CID.test(html ?? '')
