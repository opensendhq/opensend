import {
  CLOUDFLARE_EMAIL_LINK_MARK,
  CLOUDFLARE_EMAIL_MARK_JOIN,
  CLOUDFLARE_EMAIL_MARK_NAMES,
  CLOUDFLARE_EMAIL_MARKS_BARE,
  CLOUDFLARE_EMAIL_NO_MARKS,
  CLOUDFLARE_EMAIL_PLACE_JOIN,
  CLOUDFLARE_EMAIL_RECEIVINGS,
} from '#api/constants/cloudflare-email'
import { valuesOf } from '#api/constants/sets'
import type {
  CloudflareEmailMarks,
  CloudflareEmailPlace,
} from '#api/types/interfaces/cloudflare-email'

export const cloudflarePlaceText = ({ accountId, zoneId, tag }: CloudflareEmailPlace): string =>
  [CLOUDFLARE_EMAIL_LINK_MARK, accountId, zoneId, tag].join(CLOUDFLARE_EMAIL_PLACE_JOIN)

export const cloudflarePlaceOf = (text: string | null): CloudflareEmailPlace | null => {
  const [mark, accountId, zoneId, tag] = (text ?? '').split(CLOUDFLARE_EMAIL_PLACE_JOIN)
  return mark === CLOUDFLARE_EMAIL_LINK_MARK && accountId && zoneId && tag
    ? { accountId, zoneId, tag }
    : null
}

export const cloudflareMarksText = ({
  made,
  heard,
  receiving,
  routed,
}: CloudflareEmailMarks): string =>
  [
    CLOUDFLARE_EMAIL_MARKS_BARE,
    ...(made ? [CLOUDFLARE_EMAIL_MARK_NAMES.MADE] : []),
    ...(heard ? [CLOUDFLARE_EMAIL_MARK_NAMES.HEARD] : []),
    ...(receiving ? [receiving] : []),
    ...(routed ? [CLOUDFLARE_EMAIL_MARK_NAMES.ROUTED] : []),
  ].join(CLOUDFLARE_EMAIL_MARK_JOIN)

export const cloudflareMarksOf = (text: string | null): CloudflareEmailMarks => {
  if (!text) return CLOUDFLARE_EMAIL_NO_MARKS
  const marks = text.split(CLOUDFLARE_EMAIL_MARK_JOIN)
  return {
    made: marks.includes(CLOUDFLARE_EMAIL_MARK_NAMES.MADE),
    heard: marks.includes(CLOUDFLARE_EMAIL_MARK_NAMES.HEARD),
    receiving: valuesOf(CLOUDFLARE_EMAIL_RECEIVINGS).find((mode) => marks.includes(mode)) ?? null,
    routed: marks.includes(CLOUDFLARE_EMAIL_MARK_NAMES.ROUTED),
  }
}
