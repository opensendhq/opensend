import { SITE_REFERENCE_AREA, SITE_REFERENCE_FACE_AREAS } from '@/constants/site-canonical'
import { canonicalPath } from '@repo/ui/lib/site-urls'

export const siteCanonicalOf = (pathname: string): string => {
  const path = canonicalPath(pathname)
  const face = SITE_REFERENCE_FACE_AREAS.find((area) => path.startsWith(area))
  return face ? `${SITE_REFERENCE_AREA}${path.slice(face.length)}` : path
}

export const siteIsOwnPage = (path: string): boolean => siteCanonicalOf(path) === path
