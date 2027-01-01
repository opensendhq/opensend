import {
  SITE_TOOL_EMAIL_DRAWN_MOST,
  SITE_TOOL_EMAIL_PICTURES_MOST,
  SITE_TOOL_EMAIL_PICTURE_MARK,
  SITE_TOOL_EMAIL_PICTURE_PLACE,
  SITE_TOOL_EMAIL_SCHEME_STYLES,
  SITE_TOOL_EMAIL_STYLE,
} from '@/constants/site-tool-email'
import { cssAddress, htmlEmailPictureKind } from '@/lib/html-email-scan'
import { lockedEmailDocument } from '@repo/ui/lib/email-body-frame'
import type { EmailPictures } from '@/types/types/site-tool-email'
import type { HtmlEmailScan } from '@/types/interfaces/html-email'
import type { EmailFrameScheme } from '@repo/ui/types/types/mail'
import { HTML_EMAIL_PICTURE_KINDS } from '@/constants/html-email'
import { EMAIL_FRAME_STYLE } from '@repo/ui/constants/mail'
import { emlPictureId } from '@/lib/eml-pictures'
import { EML_PICTURE_CID } from '@/constants/eml'

const lockedEmail = (html: string, scheme: EmailFrameScheme): string =>
  lockedEmailDocument(html, scheme).replace(
    EMAIL_FRAME_STYLE,
    SITE_TOOL_EMAIL_STYLE + SITE_TOOL_EMAIL_SCHEME_STYLES[scheme],
  )

export const emailFrameDocument = (
  html: string,
  scheme: EmailFrameScheme,
  pictures: EmailPictures | undefined,
): string => {
  const drawn = html.slice(0, SITE_TOOL_EMAIL_DRAWN_MOST)
  if (!pictures || pictures.size === 0) return lockedEmail(drawn, scheme)
  const places = new Map([...pictures.keys()].map((id, index) => [id, index]))
  const addresses = [...pictures.values()]
  const marked = drawn.replace(EML_PICTURE_CID, (whole, before: string, written: string) => {
    const place = places.get(emlPictureId(written))
    return place === undefined ? whole : `${before}${SITE_TOOL_EMAIL_PICTURE_MARK}${place}`
  })
  let left = SITE_TOOL_EMAIL_PICTURES_MOST
  return lockedEmail(marked, scheme).replace(
    SITE_TOOL_EMAIL_PICTURE_PLACE,
    (_whole, place: string) => {
      const address = addresses[Number(place)] ?? ''
      left -= address.length
      return left < 0 ? '' : address
    },
  )
}

export const emailPicturesBlocked = ({ pictures, grounds, styles }: HtmlEmailScan): number => {
  const written = styles.flatMap(({ sheet }) =>
    sheet.rules.flatMap(({ declarations }) =>
      declarations.flatMap(({ value }) => cssAddress(value) ?? []),
    ),
  )
  const kinds = [...pictures, ...grounds].map(({ kind }) => kind)
  return [...kinds, ...written.map(htmlEmailPictureKind)].filter(
    (kind) => kind === HTML_EMAIL_PICTURE_KINDS.OUTSIDE,
  ).length
}
