import {
  CURRENT_PAGE_BASE,
  CURRENT_PAGE_ROOT,
  CURRENT_PAGE_TRAILING_SLASHES,
} from '#ui/constants/current-page'
import type { CurrentPagePlace } from '#ui/types/interfaces/current-page'

const pathOf = (pathname: string): string =>
  pathname.replace(CURRENT_PAGE_TRAILING_SLASHES, '') || CURRENT_PAGE_ROOT

export const isCurrentPage = (href: string, here: CurrentPagePlace): boolean => {
  const shown = new URL(`${here.pathname}${here.search}`, CURRENT_PAGE_BASE)
  const target = new URL(href, shown)

  return (
    target.origin === shown.origin &&
    target.hash === '' &&
    pathOf(target.pathname) === pathOf(shown.pathname) &&
    target.search === shown.search
  )
}
