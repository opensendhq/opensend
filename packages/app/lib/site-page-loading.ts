import type { SitePageLoader, SitePageModule } from '@/types/interfaces/site'
import { keptPromise } from '@repo/ui/lib/kept-promise'
import { unlessReloading } from '@repo/ui/lib/lazy-chunk'

const loading = new Map<SitePageLoader, Promise<SitePageModule>>()

export const sitePageLoading = (load: SitePageLoader): Promise<SitePageModule> =>
  keptPromise(loading, load, unlessReloading(load))
