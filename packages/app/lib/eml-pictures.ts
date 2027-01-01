import { EML_PICTURE_CID, EML_PICTURE_TYPE } from '@/constants/eml'
import type { EmlFile } from '@/types/interfaces/eml'
import { base64Of } from '@/lib/site-tool-bytes'

export const emlPictureId = (written: string): string => {
  const plain = written.replaceAll('&amp;', '&')
  try {
    return decodeURIComponent(plain).toLowerCase()
  } catch {
    return plain.toLowerCase()
  }
}

export const emlPictureIds = (html: string): Set<string> =>
  new Set([...html.matchAll(EML_PICTURE_CID)].map(([, , written = '']) => emlPictureId(written)))

export const emlPictures = (files: EmlFile[]): Map<string, string> =>
  new Map(
    files
      .filter(({ type, isShown, isPasted }) => isShown && !isPasted && EML_PICTURE_TYPE.test(type))
      .map(({ contentId, type, bytes }) => [
        contentId.toLowerCase(),
        `data:${type};base64,${base64Of(bytes)}`,
      ]),
  )
