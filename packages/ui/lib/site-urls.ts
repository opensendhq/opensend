import { PATH_SUFFIX_BOUNDARY, TRAILING_SLASHES } from '#ui/constants/lib'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { STATUS_PAGE_URL } from '#ui/constants/urls'

export function canonicalPath(path: string): string {
  if (path === APP_PATHS.HOME) return path
  const [pathname = '', rest = ''] = path.split(PATH_SUFFIX_BOUNDARY, 2)
  const trimmed = pathname.replace(TRAILING_SLASHES, '')
  return `${trimmed === '' ? APP_PATHS.HOME : trimmed}${rest}`
}

export function statusPageHref(): string {
  return STATUS_PAGE_URL || APP_PATHS.STATUS
}

export function statusPageIsOutside(): boolean {
  return STATUS_PAGE_URL !== ''
}
