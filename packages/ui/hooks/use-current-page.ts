import { isCurrentPage } from '#ui/lib/current-page'
import { useLocation } from 'react-router'

export const useCurrentPage = (): ((href: string | undefined) => boolean) => {
  const here = useLocation()

  return (href) => href !== undefined && isCurrentPage(href, here)
}
