import { SITE_SHARE_PATHS } from '@/constants/site-share-paths.generated'
import {
  SHARE_CARD_HOME_ID,
  SHARE_CARD_ID_ENDS,
  SHARE_CARD_ID_GAPS,
  SHARE_CARD_ID_JOIN,
} from '@/constants/site-share-ids'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'

export const shareCardId = (path: string): string =>
  path.toLowerCase().replace(SHARE_CARD_ID_GAPS, SHARE_CARD_ID_JOIN).replace(SHARE_CARD_ID_ENDS, '') ||
  SHARE_CARD_HOME_ID

const picturedAt = (path: string): string => {
  if (path === '' || SITE_SHARE_PATHS.includes(path)) return path || APP_PATHS.HOME
  return picturedAt(path.slice(0, path.lastIndexOf('/')))
}

export const sharePicturePath = (pathname: string): string =>
  fillPath(APP_PATHS.SHARE_PICTURE, { card: shareCardId(picturedAt(pathname)) })
