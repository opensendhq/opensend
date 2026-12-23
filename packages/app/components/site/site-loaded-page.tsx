import { sitePageLoading } from '@/lib/site-page-loading'
import type { SiteLoadedPageProps } from '@/types/interfaces/site'
import { useKeptPromise } from '@repo/ui/hooks/use-kept-promise'

export function SiteLoadedPage({ load }: SiteLoadedPageProps) {
  const { default: Page } = useKeptPromise(sitePageLoading(load))

  return <Page />
}
