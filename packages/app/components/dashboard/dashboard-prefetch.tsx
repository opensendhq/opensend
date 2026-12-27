import { prefetchableAddress, watchNavLinks } from '@repo/ui/lib/link-prefetch'
import { parsePath, useLocation, useNavigation } from 'react-router'
import { preloadDashboardPage } from '@/lib/dashboard-page-files'
import { prefetchDashboardPage } from '@/lib/dashboard-opening'
import { useLinkIntent } from '@repo/ui/hooks/use-link-intent'
import { useEffect } from 'react'

export function DashboardPrefetch() {
  const { pathname } = useLocation()
  const heading = useNavigation().location

  useLinkIntent((address) => {
    const { pathname: page = '', search = '' } = parsePath(address)
    prefetchDashboardPage({ pathname: page, search })
  }, prefetchableAddress)

  useEffect(() => watchNavLinks((page) => preloadDashboardPage({ pathname: page })), [pathname])

  useEffect(() => {
    if (heading) prefetchDashboardPage(heading)
  }, [heading])

  return null
}
