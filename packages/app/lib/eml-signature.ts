import { EML_BODY_STATES, EML_DIGEST, EML_RELAXED, EML_SHA256_ENDING } from '@/constants/eml'
import type { EmlMessage, EmlSignature } from '@/types/interfaces/eml'
import type { SiteToolBytes } from '@/types/types/site-tool-bytes'
import { lineEndAt, withoutReturn } from '@/lib/eml-bytes'
import type { EmlBodyState } from '@/types/types/eml'
import { base64Of } from '@/lib/site-tool-bytes'

const isBlank = (byte: number | undefined): boolean => byte === 32 || byte === 9

export const emlSignedBody = (
  bytes: Uint8Array,
  from: number,
  isRelaxed: boolean,
): SiteToolBytes => {
  const out = new Uint8Array((bytes.length - from) * 2 + 2)
  let size = 0
  let kept = 0
  let start = from
  while (start < bytes.length) {
    const end = lineEndAt(bytes, start, bytes.length)
    const last = withoutReturn(bytes, start, end)
    const lineAt = size
    let hasGap = false
    for (let at = start; at < last; at += 1) {
      const byte = bytes[at] ?? 0
      if (isRelaxed && isBlank(byte)) {
        hasGap = true
        continue
      }
      if (hasGap) {
        out[size] = 32
        size += 1
        hasGap = false
      }
      out[size] = byte
      size += 1
    }
    const isEmpty = size === lineAt
    out[size] = 13
    out[size + 1] = 10
    size += 2
    if (!isEmpty) kept = size
    start = end + 1
  }
  if (kept === 0 && !isRelaxed) {
    out[0] = 13
    out[1] = 10
    kept = 2
  }
  return out.subarray(0, kept)
}

export const emlBodyState = async (
  { bytes, body, isPasted }: EmlMessage,
  { algorithm, canon, hash, length }: EmlSignature,
): Promise<EmlBodyState> => {
  if (!hash || !algorithm.endsWith(EML_SHA256_ENDING) || !globalThis.crypto?.subtle) {
    return EML_BODY_STATES.UNREAD
  }
  const signed = emlSignedBody(bytes, body, canon.split('/')[1] === EML_RELAXED)
  const isShort = length !== null && length > signed.length
  const given = length === null ? signed : signed.subarray(0, length)
  const found = base64Of(new Uint8Array(await crypto.subtle.digest(EML_DIGEST, given)))
  if (found === hash && !isShort) return EML_BODY_STATES.SAME
  return isPasted ? EML_BODY_STATES.UNREAD : EML_BODY_STATES.CHANGED
}
